import {
  AlertTriangle,
  Bell,
  Check,
  CheckCheck,
  Info,
  Loader2,
  Trash2,
  X,
} from 'lucide-react';
import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { formatDistanceToNow, format } from 'date-fns';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { Skeleton } from '../../components/ui/skeleton';
import { cn } from '@/lib/utils';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  clearAllNotificationsThunk,
  deleteNotificationThunk,
  fetchNotificationsThunk,
  markAllAsReadThunk,
  markAsReadThunk,
} from '@/store/notificationsSlice';
import type { Notification, NotificationType } from '../../../sdk/notification/types.gen';

const getNotificationIcon = (type: NotificationType) => {
  switch (type) {
    case 'SUCCESS':
      return <Check className="w-5 h-5 text-green-500" />;
    case 'ERROR':
      return <X className="w-5 h-5 text-red-500" />;
    case 'WARNING':
      return <AlertTriangle className="w-5 h-5 text-yellow-500" />;
    default:
      return <Info className="w-5 h-5 text-blue-500" />;
  }
};

const getNotificationTypeBadge = (type: NotificationType) => {
  const variants: Record<NotificationType, 'default' | 'destructive' | 'outline' | 'success' | 'warning'> = {
    SUCCESS: 'success',
    ERROR: 'destructive',
    WARNING: 'warning',
    INFO: 'outline',
  };
  return (
    <Badge variant={variants[type]} className="text-xs">
      {type}
    </Badge>
  );
};

const NotificationCard: React.FC<{
  notification: Notification;
  onMarkAsRead: (id: string) => void;
  onDelete: (id: string) => void;
  onClick: (notification: Notification) => void;
}> = ({ notification, onMarkAsRead, onDelete, onClick }) => {
  return (
    <Card
      className={cn(
        'cursor-pointer transition-all hover:shadow-md',
        !notification.isRead && 'border-l-4 border-l-blue-500 bg-blue-50/30'
      )}
      onClick={() => onClick(notification)}
    >
      <CardContent className="p-4">
        <div className="flex items-start gap-4">
          <div className="flex-shrink-0 mt-1">
            {getNotificationIcon(notification.type)}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h3
                className={cn(
                  'text-sm font-medium truncate',
                  !notification.isRead && 'font-semibold'
                )}
              >
                {notification.title}
              </h3>
              {getNotificationTypeBadge(notification.type)}
              {!notification.isRead && (
                <Badge variant="default" className="text-xs">
                  New
                </Badge>
              )}
            </div>
            {notification.message && (
              <p className="text-sm text-muted-foreground line-clamp-2 mb-2">
                {notification.message}
              </p>
            )}
            <div className="flex items-center justify-between">
              <p className="text-xs text-muted-foreground">
                {format(new Date(notification.createdAt), 'MMM d, yyyy h:mm a')} •{' '}
                {formatDistanceToNow(new Date(notification.createdAt), {
                  addSuffix: true,
                })}
              </p>
              <div className="flex gap-1">
                {!notification.isRead && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 px-2"
                    onClick={e => {
                      e.stopPropagation();
                      onMarkAsRead(notification.id);
                    }}
                  >
                    <Check className="h-4 w-4 mr-1" />
                    Mark read
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 px-2 text-destructive hover:text-destructive"
                  onClick={e => {
                    e.stopPropagation();
                    onDelete(notification.id);
                  }}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export const NotificationsPage: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { notifications, unreadCount, loading, pagination, wsConnected } = useAppSelector(
    state => state.notifications
  );

  useEffect(() => {
    dispatch(fetchNotificationsThunk({ limit: 50 }));
  }, [dispatch]);

  const handleMarkAsRead = (id: string) => {
    dispatch(markAsReadThunk(id));
  };

  const handleMarkAllAsRead = () => {
    dispatch(markAllAsReadThunk());
  };

  const handleDelete = (id: string) => {
    dispatch(deleteNotificationThunk(id));
  };

  const handleClearAll = () => {
    if (window.confirm('Are you sure you want to clear all notifications?')) {
      dispatch(clearAllNotificationsThunk());
    }
  };

  const handleNotificationClick = (notification: Notification) => {
    if (!notification.isRead) {
      dispatch(markAsReadThunk(notification.id));
    }
    if (notification.reportId) {
      navigate(`/citizen/reports/${notification.reportId}`);
    }
  };

  const handleLoadMore = () => {
    if (pagination && pagination.hasNextPage) {
      dispatch(fetchNotificationsThunk({ page: pagination.page + 1, limit: 50 }));
    }
  };

  return (
    <div className="container max-w-4xl py-8">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <div className="flex items-center gap-3">
            <Bell className="w-6 h-6" />
            <div>
              <CardTitle>Notifications</CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                {unreadCount > 0
                  ? `${unreadCount} unread notification${unreadCount > 1 ? 's' : ''}`
                  : 'All caught up!'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {wsConnected && (
              <Badge variant="outline" className="gap-1">
                <span className="h-2 w-2 rounded-full bg-green-500" />
                Live
              </Badge>
            )}
            {unreadCount > 0 && (
              <Button variant="outline" size="sm" onClick={handleMarkAllAsRead}>
                <CheckCheck className="w-4 h-4 mr-1" />
                Mark all read
              </Button>
            )}
            {notifications.length > 0 && (
              <Button
                variant="outline"
                size="sm"
                className="text-destructive hover:text-destructive"
                onClick={handleClearAll}
              >
                <Trash2 className="w-4 h-4 mr-1" />
                Clear all
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {loading && notifications.length === 0 ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="flex items-start gap-4 p-4">
                  <Skeleton className="w-10 h-10 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-1/3" />
                    <Skeleton className="h-3 w-full" />
                    <Skeleton className="h-3 w-1/4" />
                  </div>
                </div>
              ))}
            </div>
          ) : notifications.length === 0 ? (
            <div className="py-16 text-center">
              <Bell className="w-12 h-12 mx-auto mb-4 text-muted-foreground/50" />
              <h3 className="text-lg font-medium mb-2">No notifications</h3>
              <p className="text-muted-foreground">
                You're all caught up! Check back later for updates.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {notifications.map(notification => (
                <NotificationCard
                  key={notification.id}
                  notification={notification}
                  onMarkAsRead={handleMarkAsRead}
                  onDelete={handleDelete}
                  onClick={handleNotificationClick}
                />
              ))}
              {pagination && pagination.hasNextPage && (
                <div className="pt-4 text-center">
                  <Button
                    variant="outline"
                    onClick={handleLoadMore}
                    disabled={loading}
                  >
                    {loading ? (
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    ) : null}
                    Load more
                  </Button>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default NotificationsPage;
