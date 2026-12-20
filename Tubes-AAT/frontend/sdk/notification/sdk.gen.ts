// Notification SDK Functions

import { client } from './client.gen';
import type {
  GetNotificationsResponse,
  GetUnreadCountResponse,
  NotificationQueryParams,
  NotificationResponse,
  SuccessResponse,
} from './types.gen';

/**
 * Get user notifications
 */
export const getApiNotifications = async (options?: {
  query?: NotificationQueryParams;
}) => {
  return client.get<GetNotificationsResponse>({
    url: '/api/notifications',
    params: options?.query,
  });
};

/**
 * Get unread notifications count
 */
export const getApiNotificationsUnreadCount = async () => {
  return client.get<GetUnreadCountResponse>({
    url: '/api/notifications/unread-count',
  });
};

/**
 * Mark notification as read
 */
export const putApiNotificationsByIdRead = async (options: {
  path: { id: string };
}) => {
  return client.put<NotificationResponse>({
    url: `/api/notifications/${options.path.id}/read`,
  });
};

/**
 * Mark all notifications as read
 */
export const putApiNotificationsReadAll = async () => {
  return client.put<SuccessResponse>({
    url: '/api/notifications/read-all',
  });
};

/**
 * Delete a notification
 */
export const deleteApiNotificationsById = async (options: {
  path: { id: string };
}) => {
  return client.delete<NotificationResponse>({
    url: `/api/notifications/${options.path.id}`,
  });
};

/**
 * Clear all notifications
 */
export const deleteApiNotificationsClearAll = async () => {
  return client.delete<SuccessResponse>({
    url: '/api/notifications/clear-all',
  });
};
