import * as amqp from 'amqplib';
import { env } from './env';

let connection: amqp.ChannelModel | null = null;
let channel: amqp.Channel | null = null;

const EXCHANGE_NAME = 'report.events';
const EXCHANGE_TYPE = 'topic';

export async function connectRabbitMQ(): Promise<void> {
  try {
    connection = await amqp.connect(env.RABBITMQ_URL);
    channel = await connection.createChannel();

    await channel.assertExchange(EXCHANGE_NAME, EXCHANGE_TYPE, {
      durable: true,
    });

    console.log('RabbitMQ connected');

    connection.on('error', (err: Error) => {
      console.error('RabbitMQ connection error:', err);
    });

    connection.on('close', () => {
      console.log('RabbitMQ connection closed');
      channel = null;
      connection = null;
    });
  } catch (error) {
    console.error('Failed to connect to RabbitMQ:', error);
  }
}

export async function closeRabbitMQ(): Promise<void> {
  try {
    if (channel) await channel.close();
    if (connection) await connection.close();
  } catch (error) {
    console.error('Error closing RabbitMQ:', error);
  }
}

export function checkRabbitMQConnection(): boolean {
  return !!channel;
}

export interface ReportEvent {
  eventType: string;
  reportId: string;
  reporterId: string;
  timestamp: string;
  data: Record<string, unknown>;
}

export function publishEvent(routingKey: string, event: ReportEvent): boolean {
  if (!channel) {
    console.error('RabbitMQ channel not available');
    return false;
  }

  try {
    const message = Buffer.from(JSON.stringify(event));
    channel.publish(EXCHANGE_NAME, routingKey, message, {
      persistent: true,
      contentType: 'application/json',
      timestamp: Date.now(),
    });
    return true;
  } catch (error) {
    console.error('Failed to publish event:', error);
    return false;
  }
}

export const EventTypes = {
  REPORT_CREATED: 'report.created',
  REPORT_UPDATED: 'report.updated',
  REPORT_STATUS_CHANGED: 'report.status_changed',
  REPORT_ESCALATED: 'report.escalated',
  REPORT_UPVOTED: 'report.upvoted',
  REPORT_DELETED: 'report.deleted',
} as const;
