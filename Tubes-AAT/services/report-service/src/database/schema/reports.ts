import {
  boolean,
  decimal,
  integer,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';

export const reports = pgTable('reports', {
  id: uuid('id').defaultRandom().primaryKey(),
  reporterId: uuid('reporter_id').notNull(),
  categoryId: uuid('category_id').notNull(),
  title: varchar('title', { length: 500 }).notNull(),
  description: text('description').notNull(),
  visibility: varchar('visibility', { length: 20 }).default('public').notNull(),
  status: varchar('status', { length: 20 }).default('submitted').notNull(),
  priority: varchar('priority', { length: 20 }).default('normal').notNull(),
  locationLat: decimal('location_lat', { precision: 10, scale: 8 }),
  locationLng: decimal('location_lng', { precision: 11, scale: 8 }),
  locationAddress: text('location_address'),
  upvoteCount: integer('upvote_count').default(0).notNull(),
  reportActionComment: text('report_action_comment'),
  isDeleted: boolean('is_deleted').default(false).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
  resolvedAt: timestamp('resolved_at'),
  resolvedBy: uuid('resolved_by'),
  deletedAt: timestamp('deleted_at'),
});

export const reportAttachments = pgTable('report_attachments', {
  id: uuid('id').defaultRandom().primaryKey(),
  reportId: uuid('report_id')
    .references(() => reports.id)
    .notNull(),
  attachmentId: uuid('attachment_id').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const reportUpvotes = pgTable(
  'report_upvotes',
  {
    reportId: uuid('report_id')
      .references(() => reports.id)
      .notNull(),
    userId: uuid('user_id').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  table => ({
    pk: primaryKey({ columns: [table.reportId, table.userId] }),
  })
);
