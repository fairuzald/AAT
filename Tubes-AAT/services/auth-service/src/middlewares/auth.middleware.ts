import type { Context, Next } from 'hono';
import { createMiddleware } from 'hono/factory';
import { cache } from '../config';
import { AuthError, ForbiddenError } from '../core/errors';
import { verifyAccessToken, type JWTTokenPayload } from '../libs';
import type { UserRole } from '../modules/user/user.enum';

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
    const isBlacklisted = await cache.get<boolean>(`blacklist:${token}`);
    if (isBlacklisted) {
      throw new AuthError('Token has been revoked');
    }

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

export const optionalAuthMiddleware = createMiddleware(
  async (c: Context, next: Next) => {
    const authHeader = c.req.header('Authorization');
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      try {
        const isBlacklisted = await cache.get<boolean>(`blacklist:${token}`);
        if (!isBlacklisted) {
          const payload = await verifyAccessToken(token);
          c.set('user', payload);
          c.set('accessToken', token);
        }
      } catch {}
    }
    await next();
  }
);
