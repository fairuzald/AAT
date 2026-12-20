import { z } from '@hono/zod-openapi';
import {
  ReportPrioritySchema,
  ReportStatusSchema,
  ReportVisibilitySchema,
} from './reports.enum';

export const ReportDAO = z
  .object({
    id: z.string().uuid(),
    reporterId: z.string().uuid(),
    categoryId: z.string().uuid(),
    title: z.string(),
    description: z.string(),
    visibility: ReportVisibilitySchema,
    status: ReportStatusSchema,
    priority: ReportPrioritySchema,
    locationLat: z.string().nullable(),
    locationLng: z.string().nullable(),
    locationAddress: z.string().nullable(),
    upvoteCount: z.number(),
    reportActionComment: z.string().nullable(),
    isDeleted: z.boolean(),
    createdAt: z
      .string()
      .or(z.date())
      .transform(val => new Date(val).toISOString()),
    updatedAt: z
      .string()
      .or(z.date())
      .transform(val => new Date(val).toISOString()),
    resolvedAt: z
      .string()
      .or(z.date())
      .nullable()
      .transform(val => (val ? new Date(val).toISOString() : null)),
    resolvedBy: z.string().uuid().nullable(),
    deletedAt: z
      .string()
      .or(z.date())
      .nullable()
      .transform(val => (val ? new Date(val).toISOString() : null)),
  })
  .openapi('Report');

export type ReportDAO = z.infer<typeof ReportDAO>;

export const ReportListDAO = z.array(ReportDAO).openapi('ReportList');
export type ReportListDAO = z.infer<typeof ReportListDAO>;

export const ReportWithAttachmentsDAO = ReportDAO.extend({
  attachmentIds: z.array(z.string().uuid()),
}).openapi('ReportWithAttachments');

export type ReportWithAttachmentsDAO = z.infer<typeof ReportWithAttachmentsDAO>;
