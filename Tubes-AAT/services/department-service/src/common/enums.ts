import { z } from '@hono/zod-openapi';

export const UserRoleSchema = z.enum(['citizen', 'officer', 'admin']);
export type UserRole = z.infer<typeof UserRoleSchema>;
export const UserRoleValues = UserRoleSchema.Values;
