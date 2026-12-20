import { and, eq, isNull } from 'drizzle-orm';
import { db } from '../../config';
import {
  attachments,
  type AttachmentInsert,
  type AttachmentSelect,
} from '../../database/schema';

export class MediaRepository {
  async create(data: AttachmentInsert): Promise<AttachmentSelect> {
    const [created] = await db.insert(attachments).values(data).returning();
    return created;
  }

  async findById(id: string): Promise<AttachmentSelect | undefined> {
    return await db.query.attachments.findFirst({
      where: and(eq(attachments.id, id), isNull(attachments.deletedAt)),
    });
  }

  async delete(id: string, newStorageKey?: string): Promise<boolean> {
    const updates: { deletedAt: Date; storageKey?: string } = {
      deletedAt: new Date(),
    };
    if (newStorageKey) {
      updates.storageKey = newStorageKey;
    }

    const [deleted] = await db
      .update(attachments)
      .set(updates)
      .where(and(eq(attachments.id, id), isNull(attachments.deletedAt)))
      .returning();
    return !!deleted;
  }
}

export const mediaRepository = new MediaRepository();
