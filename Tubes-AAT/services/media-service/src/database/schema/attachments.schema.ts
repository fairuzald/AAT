import {
  integer,
  pgTable,
  timestamp,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';

export const attachments = pgTable('attachments', {
  id: uuid('id').defaultRandom().primaryKey(),
  storageKey: varchar('storage_key', { length: 512 }).notNull(),
  filename: varchar('filename', { length: 255 }).notNull(),
  mimeType: varchar('mime_type', { length: 100 }).notNull(),
  size: integer('size').notNull(),
  category: varchar('category', { length: 50 }).notNull(),
  uploaderId: uuid('uploader_id').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow(),
  deletedAt: timestamp('deleted_at', { withTimezone: true }),
});

export type AttachmentSelect = typeof attachments.$inferSelect;
export type AttachmentInsert = typeof attachments.$inferInsert;
