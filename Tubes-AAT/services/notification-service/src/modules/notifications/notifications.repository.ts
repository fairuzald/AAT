import { eq, and, desc, count } from 'drizzle-orm';
import { db } from '../../config';
import { notifications } from '../../database';
import type { CreateNotificationDTO, NotificationQueryDTO } from './notifications.dto';
import { calculateOffset } from '../../core/response';

export class NotificationRepository {
  async create(data: CreateNotificationDTO) {
    const [notification] = await db
      .insert(notifications)
      .values({
        userId: data.userId,
        title: data.title,
        message: data.message,
        reportId: data.reportId,
      })
      .returning();
    return notification;
  }

  async findAll(userId: string, query: NotificationQueryDTO) {
    const { page, limit, isRead } = query;
    const offset = calculateOffset(page, limit);

    const conditions = [eq(notifications.userId, userId)];
    if (isRead !== undefined) {
      conditions.push(eq(notifications.isRead, isRead === 'true'));
    }

    const whereClause = and(...conditions);

    const [total] = await db
      .select({ count: count() })
      .from(notifications)
      .where(whereClause);

    const data = await db
      .select()
      .from(notifications)
      .where(whereClause)
      .limit(limit)
      .offset(offset)
      .orderBy(desc(notifications.createdAt));

    return {
      data,
      total: Number(total.count),
    };
  }

  async findById(id: string) {
    const [notification] = await db
      .select()
      .from(notifications)
      .where(eq(notifications.id, id));
    return notification;
  }

  async markAsRead(id: string) {
    const [notification] = await db
      .update(notifications)
      .set({ isRead: true })
      .where(eq(notifications.id, id))
      .returning();
    return notification;
  }

  async markAllAsRead(userId: string) {
    await db
      .update(notifications)
      .set({ isRead: true })
      .where(eq(notifications.userId, userId));
  }

  async delete(id: string) {
    const [notification] = await db
      .delete(notifications)
      .where(eq(notifications.id, id))
      .returning();
    return notification;
  }

  async clearAll(userId: string) {
    await db
        .delete(notifications)
        .where(eq(notifications.userId, userId));
  }

  async countUnread(userId: string) {
    const [total] = await db
      .select({ count: count() })
      .from(notifications)
      .where(and(eq(notifications.userId, userId), eq(notifications.isRead, false)));
    return Number(total.count);
  }
}

export const notificationRepository = new NotificationRepository();
