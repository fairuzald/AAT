import { z } from '@hono/zod-openapi';

export const DepartmentDAO = z
  .object({
    id: z.string().uuid(),
    name: z.string(),
    description: z.string().nullable(),
    code: z.string(),
    email: z.string().email().nullable(),
    phone: z.string().nullable(),
    isActive: z.boolean(),
    createdAt: z.string(),
    updatedAt: z.string(),
  })
  .openapi('Department');

export type DepartmentDAOType = z.infer<typeof DepartmentDAO>;
