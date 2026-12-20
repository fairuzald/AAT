import type { Context, Next } from 'hono';
import { createMiddleware } from 'hono/factory';
import type { UserRole } from '../common/enums';
import { cache } from '../config';
import { AuthError, ForbiddenError } from '../core/errors';
import { verifyAccessToken, type JWTTokenPayload } from '../libs/jwt';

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
      throw new AuthError('Access denied. Authentication required');
    }

    const token = authHeader.substring(7);

    // Check blacklist if we share Redis with Auth Service
    try {
      const isBlacklisted = await cache.get<boolean>(`blacklist:${token}`);
      if (isBlacklisted) {
        throw new ForbiddenError('Access denied. Token has been revoked');
      }
    } catch (e) {
      // Ignore Redis errors for blacklist check to avoid outage dependency
      console.warn('Failed to check token blacklist', e);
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
    if (!user) throw new AuthError('Access denied. Authentication required');
    if (!roles.includes(user.role)) {
      throw new ForbiddenError(
        `Access denied. Insufficient permissions. Required role: ${roles.join(' or ')}`
      );
    }
    await next();
  });
}
