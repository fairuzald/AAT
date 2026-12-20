import { z } from '@hono/zod-openapi';

export const ReportStatusSchema = z.enum([
  'submitted',
  'in_progress',
  'resolved',
  'rejected',
]);
export type ReportStatus = z.infer<typeof ReportStatusSchema>;
export const ReportStatusValues = ReportStatusSchema.Values;

export const ReportPrioritySchema = z.enum([
  'low',
  'normal',
  'high',
  'critical',
]);
export type ReportPriority = z.infer<typeof ReportPrioritySchema>;
export const ReportPriorityValues = ReportPrioritySchema.Values;

export const ReportVisibilitySchema = z.enum(['public', 'private', 'anonim']);
export type ReportVisibility = z.infer<typeof ReportVisibilitySchema>;
export const ReportVisibilityValues = ReportVisibilitySchema.Values;
