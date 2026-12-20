import { z } from '@hono/zod-openapi';

export const CreateDepartmentDTO = z.object({
  name: z.string().min(1).max(255),
  description: z.string().optional(),
  code: z.string().min(1).max(50),
  email: z.string().email().optional(),
  phone: z.string().optional(),
});

export const UpdateDepartmentDTO = CreateDepartmentDTO.partial().extend({
  isActive: z.boolean().optional(),
});

export const DepartmentQueryDTO = z.object({
  page: z.string().optional(),
  limit: z.string().optional(),
  search: z.string().optional(),
  isActive: z.enum(['true', 'false']).optional(),
});

export type CreateDepartmentDTOType = z.infer<typeof CreateDepartmentDTO>;
export type UpdateDepartmentDTOType = z.infer<typeof UpdateDepartmentDTO>;
export type DepartmentQueryDTOType = z.infer<typeof DepartmentQueryDTO>;
