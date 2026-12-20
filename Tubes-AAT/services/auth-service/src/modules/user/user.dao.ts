import { z } from '@hono/zod-openapi';
import { UserRoleSchema } from './user.enum';

export const UserDAO = z
  .object({
    id: z
      .string()
      .uuid()
      .openapi({ example: '123e4567-e89b-12d3-a456-426614174000' }),
    email: z.string().email().openapi({ example: 'user@example.com' }),
    fullName: z.string().openapi({ example: 'John Doe' }),
    phone: z.string().nullable().openapi({ example: '+6281234567890' }),
    role: UserRoleSchema.openapi({ example: 'citizen' }),
    departmentId: z
      .string()
      .uuid()
      .nullable()
      .openapi({ example: '123e4567-e89b-12d3-a456-426614174000' }),
    isVerified: z.boolean().openapi({ example: true }),
    isActive: z.boolean().openapi({ example: true }),
    createdAt: z
      .string()
      .datetime()
      .openapi({ example: '2024-01-01T00:00:00.000Z' }),
    updatedAt: z
      .string()
      .datetime()
      .openapi({ example: '2024-01-01T00:00:00.000Z' }),
  })
  .openapi('UserDAO');

export type UserDAOType = z.infer<typeof UserDAO>;

export const UserListDAO = z.array(UserDAO).openapi('UserListDAO');
export type UserListDAOType = z.infer<typeof UserListDAO>;

export const UserProfileDAO = z
  .object({
    id: z
      .string()
      .uuid()
      .openapi({ example: '123e4567-e89b-12d3-a456-426614174000' }),
    email: z.string().email().openapi({ example: 'user@example.com' }),
    fullName: z.string().openapi({ example: 'John Doe' }),
    phone: z.string().nullable().openapi({ example: '+6281234567890' }),
    role: UserRoleSchema.openapi({ example: 'citizen' }),
    isVerified: z.boolean().openapi({ example: true }),
  })
  .openapi('UserProfileDAO');

export type UserProfileDAOType = z.infer<typeof UserProfileDAO>;
