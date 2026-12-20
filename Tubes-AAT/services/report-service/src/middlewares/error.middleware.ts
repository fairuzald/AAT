import type { Context, ErrorHandler, NotFoundHandler } from 'hono';
import { HTTPException } from 'hono/http-exception';
import { ZodError } from 'zod';
import { AppError } from '../core/errors';
import { errorResponse } from '../core/response';

export const errorHandler: ErrorHandler = (err, c) => {
  if (err instanceof AppError) {
    return c.json(err.toResponse(), err.statusCode);
  }

  if (err instanceof ZodError) {
    const errors = err.issues.map(issue => ({
      field: issue.path.join('.'),
      message: issue.message,
    }));
    return c.json(errorResponse('Validation failed', errors), 400);
  }

  if (err instanceof HTTPException) {
    return c.json(errorResponse(err.message), err.status);
  }

  console.error('Unhandled error:', err);
  return c.json(errorResponse('Internal server error'), 500);
};

export const notFoundHandler: NotFoundHandler = (c: Context) => {
  return c.json(errorResponse('Route not found'), 404);
};
