import { z } from '@hono/zod-openapi';

export const CreateCategoryDTO = z.object({
  name: z.string().min(1).max(255),
  description: z.string().optional(),
  departmentId: z.string().uuid(),
});

export const UpdateCategoryDTO = CreateCategoryDTO.partial().extend({
  isActive: z.boolean().optional(),
});

export const CategoryQueryDTO = z.object({
  page: z.string().optional(),
  limit: z.string().optional(),
  search: z.string().optional(),
  isActive: z.enum(['true', 'false']).optional(),
  departmentId: z.string().uuid().optional(),
});

export type CreateCategoryDTOType = z.infer<typeof CreateCategoryDTO>;
export type UpdateCategoryDTOType = z.infer<typeof UpdateCategoryDTO>;
export type CategoryQueryDTOType = z.infer<typeof CategoryQueryDTO>;
