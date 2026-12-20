import { HTTPException } from 'hono/http-exception';
import { ContentfulStatusCode } from 'hono/utils/http-status';
import type { ApiErrorResponse, FieldError } from './response';

export class AppError extends HTTPException {
  constructor(
    public statusCode: ContentfulStatusCode,
    public override message: string,
    public errors: FieldError[] = []
  ) {
    super(statusCode, { message });
  }

  toResponse(): ApiErrorResponse {
    return { success: false, message: this.message, errors: this.errors };
  }
}

export class ValidationError extends AppError {
  constructor(field: string, message: string) {
    super(400, 'Validation failed', [{ field, message }]);
  }
}

export class BadRequestError extends AppError {
  constructor(message = 'Bad Request') {
    super(400, message);
  }
}

export class AuthError extends AppError {
  constructor(message = 'Authentication failed') {
    super(401, message);
  }
}

export class ForbiddenError extends AppError {
  constructor(message = 'Access denied') {
    super(403, message);
  }
}

export class NotFoundError extends AppError {
  constructor(resource = 'Resource') {
    super(404, `${resource} not found`);
  }
}

export class ConflictError extends AppError {
  constructor(message = 'Resource already exists') {
    super(409, message);
  }
}

export class RateLimitError extends AppError {
  constructor(message = 'Too many requests') {
    super(429, message);
  }
}

export class InternalError extends AppError {
  constructor(message = 'Internal server error') {
    super(500, message);
  }
}
