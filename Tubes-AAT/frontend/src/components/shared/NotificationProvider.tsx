import React, { useEffect } from 'react';
import { useNotificationWebSocket } from '../../hooks/useNotificationWebSocket';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { fetchNotificationsThunk, fetchUnreadCountThunk } from '../../store/notificationsSlice';

interface NotificationProviderProps {
  children: React.ReactNode;
}

export const NotificationProvider: React.FC<NotificationProviderProps> = ({
  children,
}) => {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector(state => state.auth);
  
  // Initialize WebSocket connection
  useNotificationWebSocket();

  // Fetch notifications on user login
  useEffect(() => {
    if (user) {
      dispatch(fetchNotificationsThunk({ limit: 20 }));
      dispatch(fetchUnreadCountThunk());
    }
  }, [user, dispatch]);

  return <>{children}</>;
};

export default NotificationProvider;
