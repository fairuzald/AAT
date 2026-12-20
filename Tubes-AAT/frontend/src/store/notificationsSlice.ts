import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import {
  deleteApiNotificationsById,
  deleteApiNotificationsClearAll,
  getApiNotifications,
  getApiNotificationsUnreadCount,
  putApiNotificationsByIdRead,
  putApiNotificationsReadAll,
} from '../../sdk/notification/sdk.gen';
import type {
  GetNotificationsResponse,
  GetUnreadCountResponse,
  Notification,
  NotificationResponse,
  PaginationMeta,
} from '../../sdk/notification/types.gen';
import { safeApiCall } from '../lib/api';

interface NotificationsState {
  notifications: Notification[];
  unreadCount: number;
  pagination: PaginationMeta | null;
  loading: boolean;
  error: string | null;
  wsConnected: boolean;
}

const initialState: NotificationsState = {
  notifications: [],
  unreadCount: 0,
  pagination: null,
  loading: false,
  error: null,
  wsConnected: false,
};

// Fetch notifications
export const fetchNotificationsThunk = createAsyncThunk(
  'notifications/fetchNotifications',
  async (
    params: { page?: number; limit?: number; isRead?: 'true' | 'false' } = {},
    { rejectWithValue }
  ) => {
    const data = await safeApiCall<GetNotificationsResponse>(
      getApiNotifications({ query: params }),
      { silent: true }
    );

    if (!data) {
      return rejectWithValue('Failed to fetch notifications');
    }

    return { notifications: data.data, meta: data.meta };
  }
);

// Fetch unread count
export const fetchUnreadCountThunk = createAsyncThunk(
  'notifications/fetchUnreadCount',
  async (_, { rejectWithValue }) => {
    const data = await safeApiCall<GetUnreadCountResponse>(
      getApiNotificationsUnreadCount(),
      { silent: true }
    );

    if (!data || !data.data) {
      return rejectWithValue('Failed to fetch unread count');
    }

    return data.data.unread_count;
  }
);

// Mark notification as read
export const markAsReadThunk = createAsyncThunk(
  'notifications/markAsRead',
  async (id: string, { rejectWithValue }) => {
    const data = await safeApiCall<NotificationResponse>(
      putApiNotificationsByIdRead({ path: { id } }),
      { silent: true }
    );

    if (!data || !data.data) {
      return rejectWithValue('Failed to mark notification as read');
    }

    return id;
  }
);

// Mark all notifications as read
export const markAllAsReadThunk = createAsyncThunk(
  'notifications/markAllAsRead',
  async (_, { rejectWithValue }) => {
    const data = await safeApiCall(putApiNotificationsReadAll(), {
      silent: true,
    });

    if (!data) {
      return rejectWithValue('Failed to mark all as read');
    }

    return true;
  }
);

// Delete notification
export const deleteNotificationThunk = createAsyncThunk(
  'notifications/deleteNotification',
  async (id: string, { rejectWithValue }) => {
    const data = await safeApiCall(
      deleteApiNotificationsById({ path: { id } }),
      { silent: true }
    );

    if (!data) {
      return rejectWithValue('Failed to delete notification');
    }

    return id;
  }
);

// Clear all notifications
export const clearAllNotificationsThunk = createAsyncThunk(
  'notifications/clearAll',
  async (_, { rejectWithValue }) => {
    const data = await safeApiCall(deleteApiNotificationsClearAll(), {
      silent: true,
    });

    if (!data) {
      return rejectWithValue('Failed to clear notifications');
    }

    return true;
  }
);

const notificationsSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {
    // Add notification from WebSocket
    addNotification(state, action: PayloadAction<Notification>) {
      // Add to beginning of list
      state.notifications.unshift(action.payload);
      // Increment unread count
      if (!action.payload.isRead) {
        state.unreadCount += 1;
      }
    },
    // Update WebSocket connection status
    setWsConnected(state, action: PayloadAction<boolean>) {
      state.wsConnected = action.payload;
    },
    // Clear error
    clearNotificationError(state) {
      state.error = null;
    },
    // Reset state (for logout)
    resetNotifications(state) {
      state.notifications = [];
      state.unreadCount = 0;
      state.pagination = null;
      state.loading = false;
      state.error = null;
      state.wsConnected = false;
    },
  },
  extraReducers: builder => {
    builder
      // Fetch notifications
      .addCase(fetchNotificationsThunk.pending, state => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchNotificationsThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.notifications = action.payload.notifications;
        state.pagination = action.payload.meta;
      })
      .addCase(fetchNotificationsThunk.rejected, (state, action) => {
        state.loading = false;
        state.error =
          (action.payload as string) || 'Failed to fetch notifications';
      })
      // Fetch unread count
      .addCase(fetchUnreadCountThunk.fulfilled, (state, action) => {
        state.unreadCount = action.payload;
      })
      // Mark as read
      .addCase(markAsReadThunk.fulfilled, (state, action) => {
        const notification = state.notifications.find(
          n => n.id === action.payload
        );
        if (notification && !notification.isRead) {
          notification.isRead = true;
          state.unreadCount = Math.max(0, state.unreadCount - 1);
        }
      })
      // Mark all as read
      .addCase(markAllAsReadThunk.fulfilled, state => {
        state.notifications.forEach(n => {
          n.isRead = true;
        });
        state.unreadCount = 0;
      })
      // Delete notification
      .addCase(deleteNotificationThunk.fulfilled, (state, action) => {
        const notification = state.notifications.find(
          n => n.id === action.payload
        );
        if (notification && !notification.isRead) {
          state.unreadCount = Math.max(0, state.unreadCount - 1);
        }
        state.notifications = state.notifications.filter(
          n => n.id !== action.payload
        );
      })
      // Clear all
      .addCase(clearAllNotificationsThunk.fulfilled, state => {
        state.notifications = [];
        state.unreadCount = 0;
      });
  },
});

export const {
  addNotification,
  setWsConnected,
  clearNotificationError,
  resetNotifications,
} = notificationsSlice.actions;

export default notificationsSlice.reducer;
