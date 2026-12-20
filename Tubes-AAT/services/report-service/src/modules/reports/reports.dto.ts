import { z } from '@hono/zod-openapi';
import {
  ReportPrioritySchema,
  ReportStatusSchema,
  ReportVisibilitySchema,
} from './reports.enum';

export const CreateReportDTO = z.object({
  categoryId: z.string().uuid(),
  title: z.string().min(5).max(500),
  description: z.string().min(10),
  visibility: ReportVisibilitySchema.default('public'),
  locationLat: z.string().optional(),
  locationLng: z.string().optional(),
  locationAddress: z.string().optional(),
  attachmentIds: z.array(z.string().uuid()).optional(),
});

export const UpdateReportDTO = z.object({
  status: ReportStatusSchema.optional(),
  priority: ReportPrioritySchema.optional(),
  reportActionComment: z.string().optional(),
});

export const ReportQueryDTO = z.object({
  status: ReportStatusSchema.optional(),
  categoryId: z.string().uuid().optional(),
  reporterId: z.string().uuid().optional(),
  visibility: ReportVisibilitySchema.optional(),
  limit: z.coerce.number().min(1).max(50).default(10),
  page: z.coerce.number().min(1).default(1),
});

export type CreateReportInput = z.infer<typeof CreateReportDTO>;
export type UpdateReportInput = z.infer<typeof UpdateReportDTO>;
export type ReportQueryInput = z.infer<typeof ReportQueryDTO>;
