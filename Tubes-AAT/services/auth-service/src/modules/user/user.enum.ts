import { z } from '@hono/zod-openapi';

export const UserRoleSchema = z.enum(['citizen', 'officer', 'admin']);
export type UserRole = z.infer<typeof UserRoleSchema>;
export const UserRoleValues = UserRoleSchema.Values;

export const UserStatusSchema = z.enum(['active', 'inactive', 'deleted']);
export type UserStatus = z.infer<typeof UserStatusSchema>;
export const UserStatusValues = UserStatusSchema.Values;
