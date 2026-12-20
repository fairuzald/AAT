import type { Context } from 'hono';
import { HTTPException } from 'hono/http-exception';
import { ZodError } from 'zod';
import { env } from '../config';
import { AppError } from '../core/errors';
import { errorResponse } from '../core/response';

export async function errorHandler(err: Error, c: Context): Promise<Response> {
  if (env.isDev) {
    console.error('Error:', err);
  }

  if (err instanceof AppError) {
    return c.json(err.toResponse(), err.statusCode);
  }

  if (err instanceof ZodError) {
    const errors = err.issues.map(issue => ({
      field: issue.path.join('.'),
      message: issue.message,
    }));

    const message = errors.map(e => `${e.field}: ${e.message}`).join(', ');

    return c.json(errorResponse(message, errors), 400);
  }

  if (err instanceof HTTPException) {
    return c.json(errorResponse(err.message || 'HTTP Error'), err.status);
  }

  const message = env.isDev ? err.message : 'Internal server error';
  return c.json(errorResponse(message), 500);
}

export function notFoundHandler(c: Context): Response {
  return c.json(
    errorResponse(`Route not found: ${c.req.method} ${c.req.path}`),
    404
  );
}
