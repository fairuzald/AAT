import { z } from '@hono/zod-openapi';

export const VerificationTokenTypeSchema = z.enum([
  'EMAIL_VERIFICATION',
  'PASSWORD_RESET',
]);
export type VerificationTokenType = z.infer<typeof VerificationTokenTypeSchema>;
export const VerificationTokenTypeValues = VerificationTokenTypeSchema.Values;
