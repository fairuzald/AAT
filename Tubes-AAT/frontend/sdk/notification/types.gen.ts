// Notification SDK Types

export type NotificationType = 'INFO' | 'WARNING' | 'SUCCESS' | 'ERROR';

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message?: string | null;
  reportId?: string | null;
  type: NotificationType;
  isRead: boolean;
  createdAt: string;
}

export interface NotificationQueryParams {
  page?: number;
  limit?: number;
  isRead?: 'true' | 'false';
}

export interface PaginationMeta {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface GetNotificationsResponse {
  success: boolean;
  message: string;
  data: Notification[];
  meta: PaginationMeta;
}

export interface GetUnreadCountResponse {
  success: boolean;
  message: string;
  data: {
    unread_count: number;
  };
}

export interface NotificationResponse {
  success: boolean;
  message: string;
  data: Notification;
}

export interface SuccessResponse {
  success: boolean;
  message: string;
  data: {
    success: boolean;
  };
}

// WebSocket message types
export interface WebSocketMessage {
  type: 'NOTIFICATION_NEW' | 'NOTIFICATION_READ' | 'NOTIFICATION_DELETED';
  id?: string;
  userId?: string;
  title?: string;
  message?: string;
  reportId?: string;
  isRead?: boolean;
  createdAt?: string;
}

export interface ClientOptions {
  baseURL?: string;
}
