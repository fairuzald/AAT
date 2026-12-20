/**
 * Validation Middleware
 * Handles OpenAPI validation errors with user-friendly messages
 */

import type { Hook } from '@hono/zod-openapi';
import { errorResponse } from '../core/response';

function formatFieldName(field: string): string {
  return field
    .replace(/([A-Z])/g, ' $1')
    .replace(/[_-]/g, ' ')
    .replace(/\b\w/g, char => char.toUpperCase())
    .trim();
}

export const validationHook: Hook<any, any, any, any> = (result, c) => {
  if (!result.success) {
    const errors = result.error.issues.map(issue => ({
      field: issue.path.join('.'),
      message: issue.message,
    }));

    const message = `Validation error: ${errors
      .map(e => `${formatFieldName(e.field || 'input')} - ${e.message}`)
      .join('; ')}`;

    return c.json(errorResponse(message, errors), 400);
  }
  return undefined;
};
