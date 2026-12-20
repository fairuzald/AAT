import amqp, { Connection, Channel } from 'amqplib';
import { env } from '../config';
import { notificationService } from '../modules/notifications/notifications.service';

// Event structure from report-service
interface ReportEvent {
  eventType: string;
  reportId: string;
  reporterId: string;
  timestamp: string;
  data: {
    title?: string;
    oldStatus?: string;
    newStatus?: string;
    updatedBy?: string;
    comment?: string;
    escalatedBy?: string;
    reason?: string;
    newPriority?: string;
    categoryId?: string;
    visibility?: string;
    attachmentIds?: string[];
    changes?: Record<string, unknown>;
  };
}

export class ReportConsumer {
  private connection: Connection | null = null;
  private channel: Channel | null = null;
  private readonly QUEUE = 'report_notifications';
  private readonly EXCHANGE = 'report.events'; // Match report-service exchange name

  async connect() {
    try {
      this.connection = await amqp.connect(env.RABBITMQ_URL);
      this.channel = await this.connection.createChannel();

      await this.channel.assertExchange(this.EXCHANGE, 'topic', { durable: true });
      const q = await this.channel.assertQueue(this.QUEUE, { durable: true });

      // Bind to all relevant routing keys from report-service
      await this.channel.bindQueue(q.queue, this.EXCHANGE, 'report.created');
      await this.channel.bindQueue(q.queue, this.EXCHANGE, 'report.updated');
      await this.channel.bindQueue(q.queue, this.EXCHANGE, 'report.status_changed');
      await this.channel.bindQueue(q.queue, this.EXCHANGE, 'report.escalated');
      await this.channel.bindQueue(q.queue, this.EXCHANGE, 'report.upvoted');
      await this.channel.bindQueue(q.queue, this.EXCHANGE, 'report.deleted');

      console.log(`[RabbitMQ] Listening for events on ${this.QUEUE}`);

      this.channel.consume(q.queue, async (msg) => {
        if (msg) {
          try {
            const content: ReportEvent = JSON.parse(msg.content.toString());
            await this.handleMessage(content);
            this.channel?.ack(msg);
          } catch (error) {
            console.error('Error processing message:', error);
            this.channel?.ack(msg);
          }
        }
      });
    } catch (error) {
      console.error('Failed to connect to RabbitMQ:', error);
      setTimeout(() => this.connect(), 5000);
    }
  }

  private async handleMessage(event: ReportEvent) {
    console.log(`[RabbitMQ] Received ${event.eventType}:`, event);

    let title = 'Report Update';
    let message = '';
    let type: 'INFO' | 'SUCCESS' | 'WARNING' | 'ERROR' = 'INFO';

    switch (event.eventType) {
      case 'report.created':
        title = 'Report Submitted';
        message = `Your report "${event.data.title || 'New Report'}" has been submitted successfully.`;
        type = 'SUCCESS';
        break;

      case 'report.status_changed':
        title = 'Status Update';
        const statusDisplay = this.formatStatus(event.data.newStatus);
        message = `Your report status has changed to "${statusDisplay}".`;
        if (event.data.comment) {
          message += ` Comment: ${event.data.comment}`;
        }
        if (event.data.newStatus === 'resolved') type = 'SUCCESS';
        else if (event.data.newStatus === 'rejected') type = 'ERROR';
        else type = 'INFO';
        break;

      case 'report.escalated':
        title = 'Report Escalated';
        message = `Your report has been escalated to ${event.data.newPriority} priority.`;
        if (event.data.reason) {
          message += ` Reason: ${event.data.reason}`;
        }
        type = 'WARNING';
        break;

      case 'report.updated':
        title = 'Report Updated';
        message = 'Your report has been updated.';
        type = 'INFO';
        break;

      case 'report.deleted':
        title = 'Report Deleted';
        message = 'Your report has been deleted.';
        type = 'INFO';
        break;

      default:
        return; // Unknown event type, skip
    }

    if (event.reporterId) {
      await notificationService.createNotification({
        userId: event.reporterId,
        title,
        message,
        reportId: event.reportId,
        type
      });
    }
  }

  private formatStatus(status?: string): string {
    if (!status) return 'Unknown';
    return status.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  }
}

export const reportConsumer = new ReportConsumer();
