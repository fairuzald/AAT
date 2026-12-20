import { z } from '@hono/zod-openapi';
import { passwordSchema } from '../../core/validation';
import { UserRoleSchema } from './user.enum';

export const UserQueryDTO = z.object({
  page: z.string().optional().default('1'),
  limit: z.string().optional().default('10'),
  role: UserRoleSchema.optional(),
  departmentId: z.string().uuid().optional(),
  search: z.string().optional(),
  isActive: z.enum(['true', 'false']).optional(),
});

export const CreateUserDTO = z.object({
  email: z.string().email(),
  password: passwordSchema,
  fullName: z.string().min(2),
  phone: z.string().optional(),
  role: UserRoleSchema.optional(),
  departmentId: z.string().uuid().optional(),
});

export const UpdateUserDTO = z.object({
  fullName: z.string().min(2).optional(),
  phone: z.string().optional(),
  isActive: z.boolean().optional(),
});

export type UserQueryDTOType = z.infer<typeof UserQueryDTO>;
export type CreateUserDTOType = z.infer<typeof CreateUserDTO>;
export type UpdateUserDTOType = z.infer<typeof UpdateUserDTO>;
