import { useCallback, useEffect, useRef } from 'react';
import Cookies from 'js-cookie';
import { toast } from 'sonner';
import { AUTH_TOKEN_KEY, WS_BASE_URL } from '../lib/constants';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import {
  addNotification,
  fetchNotificationsThunk,
  fetchUnreadCountThunk,
  setWsConnected,
} from '../store/notificationsSlice';
import type { Notification } from '../../sdk/notification/types.gen';

export function useNotificationWebSocket() {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector(state => state.auth);
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const reconnectAttemptsRef = useRef(0);
  const maxReconnectAttempts = 5;

  const connect = useCallback(() => {
    if (!user) {
      return;
    }

    const token = Cookies.get(AUTH_TOKEN_KEY);
    if (!token) {
      return;
    }

    // Close existing connection
    if (wsRef.current) {
      wsRef.current.close();
    }

    const wsUrl = `${WS_BASE_URL}/api/notifications/ws?token=${token}`;

    try {
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        console.log('[WS] Connected to notification service');
        dispatch(setWsConnected(true));
        reconnectAttemptsRef.current = 0;

        // Fetch initial data
        dispatch(fetchNotificationsThunk({ limit: 20 }));
        dispatch(fetchUnreadCountThunk());
      };

      ws.onmessage = event => {
        try {
          const data = JSON.parse(event.data);
          console.log('[WS] Received message:', data);

          if (data.type === 'NOTIFICATION_NEW') {
            // Transform to Notification type
            const notification: Notification = {
              id: data.id,
              userId: data.userId,
              title: data.title,
              message: data.message,
              reportId: data.reportId,
              type: data.notificationType || 'INFO',
              isRead: data.isRead ?? false,
              createdAt: data.createdAt || new Date().toISOString(),
            };

            dispatch(addNotification(notification));

            // Show toast notification
            toast.info(notification.title, {
              description: notification.message || undefined,
              action: notification.reportId
                ? {
                    label: 'View',
                    onClick: () => {
                      window.location.href = `/citizen/reports/${notification.reportId}`;
                    },
                  }
                : undefined,
            });
          }
        } catch (error) {
          console.error('[WS] Failed to parse message:', error);
        }
      };

      ws.onerror = error => {
        console.error('[WS] WebSocket error:', error);
      };

      ws.onclose = event => {
        console.log('[WS] Disconnected:', event.code, event.reason);
        dispatch(setWsConnected(false));
        wsRef.current = null;

        // Attempt to reconnect
        if (
          user &&
          reconnectAttemptsRef.current < maxReconnectAttempts &&
          event.code !== 1000 // Normal closure
        ) {
          const delay = Math.min(
            1000 * Math.pow(2, reconnectAttemptsRef.current),
            30000
          );
          reconnectAttemptsRef.current += 1;

          console.log(
            `[WS] Reconnecting in ${delay}ms (attempt ${reconnectAttemptsRef.current})`
          );

          reconnectTimeoutRef.current = setTimeout(() => {
            connect();
          }, delay);
        }
      };
    } catch (error) {
      console.error('[WS] Failed to connect:', error);
    }
  }, [user, dispatch]);

  const disconnect = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }

    if (wsRef.current) {
      wsRef.current.close(1000, 'User logout');
      wsRef.current = null;
    }

    dispatch(setWsConnected(false));
  }, [dispatch]);

  // Connect when user logs in
  useEffect(() => {
    if (user) {
      connect();
    } else {
      disconnect();
    }

    return () => {
      disconnect();
    };
  }, [user, connect, disconnect]);

  return {
    connect,
    disconnect,
    isConnected: wsRef.current?.readyState === WebSocket.OPEN,
  };
}
