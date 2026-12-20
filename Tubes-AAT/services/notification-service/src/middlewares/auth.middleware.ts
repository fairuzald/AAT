import type { Context, Next } from 'hono';
import { createMiddleware } from 'hono/factory';
import { AuthError, ForbiddenError } from '../core/errors';
import { verifyAccessToken, type JWTTokenPayload, type UserRole } from '../libs/jwt';

declare module 'hono' {
  interface ContextVariableMap {
    user: JWTTokenPayload;
    accessToken: string;
  }
}

export const authMiddleware = createMiddleware(
  async (c: Context, next: Next) => {
    const authHeader = c.req.header('Authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AuthError('Authorization header is required');
    }

    const token = authHeader.substring(7);
    // Note: Blacklist check is omitted here as it requires Redis.
    // If strict security is needed, implement Redis check here like in auth-service.

    const payload = await verifyAccessToken(token);
    c.set('user', payload);
    c.set('accessToken', token);
    await next();
  }
);

export function requireRole(...roles: UserRole[]) {
  return createMiddleware(async (c: Context, next: Next) => {
    const user = c.get('user');
    if (!user) throw new AuthError('Authentication required');
    if (!roles.includes(user.role)) {
      throw new ForbiddenError(
        `Access denied. Required roles: ${roles.join(', ')}`
      );
    }
    await next();
  });
}
