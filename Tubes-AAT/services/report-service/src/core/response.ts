import { z } from '@hono/zod-openapi';

export const paginationMetaSchema = z
  .object({
    page: z.number().int().positive(),
    limit: z.number().int().positive(),
    totalItems: z.number().int().nonnegative(),
    totalPages: z.number().int().nonnegative(),
    hasNextPage: z.boolean(),
    hasPrevPage: z.boolean(),
  })
  .openapi('PaginationMeta');

export type PaginationMeta = z.infer<typeof paginationMetaSchema>;

export function calculatePagination(
  page: number,
  limit: number,
  totalItems: number
): PaginationMeta {
  const totalPages = Math.ceil(totalItems / limit);
  return {
    page,
    limit,
    totalItems,
    totalPages,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1,
  };
}

export function calculateOffset(page: number, limit: number): number {
  return (page - 1) * limit;
}

export function createSuccessResponseSchema<T extends z.ZodTypeAny>(
  dataSchema: T
) {
  return z.object({
    success: z.literal(true),
    message: z.string(),
    data: dataSchema,
  });
}

export function createPaginatedResponseSchema<T extends z.ZodTypeAny>(
  dataSchema: T
) {
  return z.object({
    success: z.literal(true),
    message: z.string(),
    data: dataSchema,
    meta: paginationMetaSchema,
  });
}

export interface ApiSuccessResponse<T = unknown> {
  success: true;
  message: string;
  data: T;
  meta?: PaginationMeta;
}

export function createResponse<T>(
  c: any,
  status: number,
  message: string,
  data?: T,
  meta?: PaginationMeta
) {
  if (status >= 200 && status < 300) {
    const response: ApiSuccessResponse<T | undefined> = {
      success: true,
      message,
      data,
    };
    if (meta) response.meta = meta;
    return c.json(response, status);
  }
  return c.json({ success: false as const, message, errors: [] }, status);
}

export function successResponse<T>(
  data: T,
  message = 'Success',
  meta?: PaginationMeta
): ApiSuccessResponse<T> {
  const response: ApiSuccessResponse<T> = { success: true, message, data };
  if (meta) response.meta = meta;
  return response;
}

export interface ApiPaginatedResponse<T = unknown> {
  success: true;
  message: string;
  data: T;
  meta: PaginationMeta;
}

export function paginatedResponse<T>(
  data: T,
  meta: PaginationMeta,
  message = 'Success'
): ApiPaginatedResponse<T> {
  return { success: true, message, data, meta };
}

export const fieldErrorSchema = z
  .object({ field: z.string(), message: z.string() })
  .openapi('FieldError');
export type FieldError = z.infer<typeof fieldErrorSchema>;

export const errorResponseSchema = z
  .object({
    success: z.literal(false),
    message: z.string(),
    errors: z.array(fieldErrorSchema),
  })
  .openapi('ErrorResponse');

export type ApiErrorResponse = z.infer<typeof errorResponseSchema>;

export function errorResponse(
  message: string,
  errors: FieldError[] = []
): ApiErrorResponse {
  return { success: false, message, errors };
}

export const CommonResponses = {
  BadRequest: {
    content: { 'application/json': { schema: errorResponseSchema } },
    description: 'Bad Request',
  },
  Unauthorized: {
    content: { 'application/json': { schema: errorResponseSchema } },
    description: 'Unauthorized',
  },
  Forbidden: {
    content: { 'application/json': { schema: errorResponseSchema } },
    description: 'Forbidden',
  },
  NotFound: {
    content: { 'application/json': { schema: errorResponseSchema } },
    description: 'Not Found',
  },
  Conflict: {
    content: { 'application/json': { schema: errorResponseSchema } },
    description: 'Conflict',
  },
  TooManyRequests: {
    content: { 'application/json': { schema: errorResponseSchema } },
    description: 'Too Many Requests',
  },
  InternalServerError: {
    content: { 'application/json': { schema: errorResponseSchema } },
    description: 'Internal Server Error',
  },
} as const;
