import { z } from '@hono/zod-openapi';

// Pagination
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

type PaginationMeta = z.infer<typeof paginationMetaSchema>;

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

// Success Response without pagination (for single objects)
export function createSuccessResponseSchema<T extends z.ZodTypeAny>(
  dataSchema: T
) {
  return z.object({
    success: z.literal(true),
    message: z.string(),
    data: dataSchema,
  });
}

// Success Response with pagination (for lists)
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

export function successResponse<T>(
  data: T,
  message = 'Success',
  meta?: PaginationMeta
): ApiSuccessResponse<T> {
  const response: ApiSuccessResponse<T> = { success: true, message, data };
  if (meta) response.meta = meta;
  return response;
}

// Error Response
export const fieldErrorSchema = z
  .object({
    field: z.string(),
    message: z.string(),
  })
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

// Common API Responses (reuse these in routes)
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
  InternalServerError: {
    content: { 'application/json': { schema: errorResponseSchema } },
    description: 'Internal Server Error',
  },
} as const;
