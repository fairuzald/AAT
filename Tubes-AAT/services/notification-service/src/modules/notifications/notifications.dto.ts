import { z } from '@hono/zod-openapi';

export const createNotificationSchema = z.object({
  userId: z.string().uuid(),
  title: z.string().min(1).max(255),
  message: z.string().optional(),
  reportId: z.string().uuid().optional(),
  type: z.enum(['INFO', 'WARNING', 'SUCCESS', 'ERROR']).default('INFO').optional(),
});

export type CreateNotificationDTO = z.infer<typeof createNotificationSchema>;

export const notificationQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().default(10),
  isRead: z.enum(['true', 'false']).optional(),
});

export type NotificationQueryDTO = z.infer<typeof notificationQuerySchema>;

export const notificationResponseSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  title: z.string(),
  message: z.string().nullable().optional(),
  reportId: z.string().uuid().nullable().optional(),
  isRead: z.boolean(),
  createdAt: z.string(), // simplified for response
}).openapi('Notification');
