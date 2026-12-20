import { z } from '@hono/zod-openapi';

// For list endpoint - no departmentId
export const CategoryListDAO = z
  .object({
    id: z.string().uuid(),
    name: z.string(),
    description: z.string().nullable(),
    isActive: z.boolean(),
    createdAt: z.string(),
    updatedAt: z.string(),
  })
  .openapi('CategoryList');

export type CategoryListDAOType = z.infer<typeof CategoryListDAO>;

// For detail endpoint - with department object
export const CategoryDetailDAO = z
  .object({
    id: z.string().uuid(),
    name: z.string(),
    description: z.string().nullable(),
    isActive: z.boolean(),
    department: z.object({
      name: z.string(),
      description: z.string().nullable(),
      code: z.string(),
    }),
    createdAt: z.string(),
    updatedAt: z.string(),
  })
  .openapi('CategoryDetail');

export type CategoryDetailDAOType = z.infer<typeof CategoryDetailDAO>;

// For admin operations - with departmentId
export const CategoryDAO = z
  .object({
    id: z.string().uuid(),
    name: z.string(),
    description: z.string().nullable(),
    departmentId: z.string().uuid(),
    isActive: z.boolean(),
    createdAt: z.string(),
    updatedAt: z.string(),
  })
  .openapi('Category');

export type CategoryDAOType = z.infer<typeof CategoryDAO>;
