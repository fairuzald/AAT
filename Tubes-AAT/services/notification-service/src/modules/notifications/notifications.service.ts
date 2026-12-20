import { emailService } from '../../services/email.service';
import { websocketService } from '../../services/websocket.service';
import { notificationRepository } from './notifications.repository';
import type { CreateNotificationDTO, NotificationQueryDTO } from './notifications.dto';
import { NotFoundError } from '../../core/errors';
import { calculatePagination } from '../../core/response';

export class NotificationService {
  async createNotification(data: CreateNotificationDTO) {
    const notification = await notificationRepository.create(data);

    // Send Real-time Notification
    websocketService.sendToUser(data.userId, 'NOTIFICATION_NEW', notification);

    // Send Email (mock logic for now, or based on preference)
    // In real app, we might check user preferences here.
    if (data.userId) {
        // We need user email.
        // Since we only have userId, we might need to fetch user details from auth-service or cache.
        // For strict MVC/microservices, we usually rely on the event payload containing email
        // OR we make an inter-service call.
        // However, the `CreateNotificationDTO` doesn't strictly have email.
        // If this is triggered by RabbitMQ report-consumer, the event might have email.
        // If triggered via API, maybe we fetch it?
        // For MVP, we'll skip email if email is not provided (need to update DTO?)
        // Or assume we have a way to get it.
        // For now, I'll log a TODO or try to send if we had email.
    }

    return notification;
  }

  async getUserNotifications(userId: string, query: NotificationQueryDTO) {
    const { data, total } = await notificationRepository.findAll(userId, query);
    const meta = calculatePagination(query.page, query.limit, total);
    return { data, meta };
  }

  async getNotificationById(id: string, userId: string) {
    const notification = await notificationRepository.findById(id);
    if (!notification || notification.userId !== userId) {
        throw new NotFoundError('Notification');
    }
    return notification;
  }

  async markAsRead(id: string, userId: string) {
    const notification = await this.getNotificationById(id, userId);
    return await notificationRepository.markAsRead(notification.id);
  }

  async markAllAsRead(userId: string) {
    await notificationRepository.markAllAsRead(userId);
  }

  async deleteNotification(id: string, userId: string) {
    const notification = await this.getNotificationById(id, userId);
    return await notificationRepository.delete(notification.id);
  }

  async clearAllNotifications(userId: string) {
    await notificationRepository.clearAll(userId);
  }

  async getUnreadCount(userId: string) {
    return await notificationRepository.countUnread(userId);
  }
}

export const notificationService = new NotificationService();
