import { OpenAPIHono, createRoute, z } from '@hono/zod-openapi';
import { notificationService } from './notifications.service';
import {
  createSuccessResponseSchema,
  createPaginatedResponseSchema,
  errorResponseSchema,
  successResponse,
} from '../../core/response';
import { notificationQuerySchema, notificationResponseSchema, createNotificationSchema } from './notifications.dto';
import { authMiddleware } from '../../middlewares'; // Will implement

export const notificationsController = new OpenAPIHono();

// INTERNAL: Create notification
notificationsController.openapi(
  createRoute({
    method: 'post',
    path: '/internal/send',
    tags: ['Internal'],
    summary: 'Send a notification (Internal)',
    request: {
      body: {
        content: {
          'application/json': {
            schema: createNotificationSchema,
          },
        },
      },
    },
    responses: {
      201: {
        description: 'Notification created',
        content: {
          'application/json': {
            schema: createSuccessResponseSchema(notificationResponseSchema),
          },
        },
      },
      400: {
        description: 'Bad Request',
        content: { 'application/json': { schema: errorResponseSchema } },
      },
    },
  }),
  async c => {
    const data = c.req.valid('json');
    const notification = await notificationService.createNotification(data);
    return c.json(successResponse(notification), 201);
  }
);

// Get User Notifications
notificationsController.openapi(
  createRoute({
    method: 'get',
    path: '/',
    tags: ['Notifications'],
    summary: 'Get user notifications',
    middleware: [authMiddleware] as any,
    request: {
      query: notificationQuerySchema,
    },
    responses: {
      200: {
        description: 'User notifications',
        content: {
          'application/json': {
            schema: createPaginatedResponseSchema(z.array(notificationResponseSchema)),
          },
        },
      },
    },
  }),
  async c => {
    const user = c.get('user');
    const query = c.req.valid('query');
    const result = await notificationService.getUserNotifications(user.sub, query);
    const mappedData = result.data.map(n => ({
        ...n,
        isRead: n.isRead, // Ensure boolean
        createdAt: n.createdAt.toISOString()
    }));
    return c.json({
        success: true,
        message: 'Notifications retrieved',
        data: mappedData,
        meta: result.meta
    }, 200);
  }
);

// Get Unread Count
notificationsController.openapi(
  createRoute({
    method: 'get',
    path: '/unread-count',
    tags: ['Notifications'],
    summary: 'Get unread count',
    middleware: [authMiddleware] as any,
    responses: {
      200: {
        description: 'Unread count',
        content: {
          'application/json': {
            schema: createSuccessResponseSchema(z.object({ unread_count: z.number() })),
          },
        },
      },
    },
  }),
  async c => {
    const user = c.get('user');
    const count = await notificationService.getUnreadCount(user.sub);
    return c.json(successResponse({ unread_count: count }), 200);
  }
);

// Mark as Read
notificationsController.openapi(
  createRoute({
    method: 'put',
    path: '/{id}/read',
    tags: ['Notifications'],
    summary: 'Mark notification as read',
    middleware: [authMiddleware] as any,
    request: {
      params: z.object({ id: z.string().uuid() }),
    },
    responses: {
      200: {
        description: 'Notification marked as read',
        content: {
          'application/json': {
            schema: createSuccessResponseSchema(notificationResponseSchema),
          },
        },
      },
    },
  }),
  async c => {
    const user = c.get('user');
    const { id } = c.req.valid('param');
    const notification = await notificationService.markAsRead(id, user.sub);
    return c.json(successResponse(notification), 200);
  }
);

// Mark All as Read
notificationsController.openapi(
  createRoute({
    method: 'put',
    path: '/read-all',
    tags: ['Notifications'],
    summary: 'Mark all notifications as read',
    middleware: [authMiddleware] as any,
    responses: {
      200: {
        description: 'All notifications marked as read',
        content: {
          'application/json': {
            schema: createSuccessResponseSchema(z.object({ success: z.boolean() })),
          },
        },
      },
    },
  }),
  async c => {
    const user = c.get('user');
    await notificationService.markAllAsRead(user.sub);
    return c.json(successResponse({ success: true }), 200);
  }
);

// Delete Notification
notificationsController.openapi(
  createRoute({
    method: 'delete',
    path: '/{id}',
    tags: ['Notifications'],
    summary: 'Delete notification',
    middleware: [authMiddleware] as any,
    request: {
      params: z.object({ id: z.string().uuid() }),
    },
    responses: {
      200: {
        description: 'Notification deleted',
        content: {
          'application/json': {
            schema: createSuccessResponseSchema(notificationResponseSchema),
          },
        },
      },
    },
  }),
  async c => {
    const user = c.get('user');
    const { id } = c.req.valid('param');
    const notification = await notificationService.deleteNotification(id, user.sub);
    return c.json(successResponse(notification), 200);
  }
);

// Clear All
notificationsController.openapi(
  createRoute({
    method: 'delete',
    path: '/clear-all',
    tags: ['Notifications'],
    summary: 'Clear all notifications',
    middleware: [authMiddleware] as any,
    responses: {
      200: {
        description: 'All notifications cleared',
        content: {
          'application/json': {
            schema: createSuccessResponseSchema(z.object({ success: z.boolean() })),
          },
        },
      },
    },
  }),
  async c => {
    const user = c.get('user');
    await notificationService.clearAllNotifications(user.sub);
    return c.json(successResponse({ success: true }), 200);
  }
);
