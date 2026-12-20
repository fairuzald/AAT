import type { Context, Next } from 'hono';
import { createMiddleware } from 'hono/factory';
import { cache } from '../config';
import { AuthError } from '../core/errors';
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
      throw new AuthError('Authorization header is required');
    }

    const token = authHeader.substring(7);

    // Optional blacklist check if needed
    try {
      const isBlacklisted = await cache.get<boolean>(`blacklist:${token}`);
      if (isBlacklisted) {
        throw new AuthError('Token has been revoked');
      }
    } catch (e) {
      console.warn('Failed to check token blacklist', e);
    }

    const payload = await verifyAccessToken(token);
    c.set('user', payload);
    c.set('accessToken', token);
    await next();
  }
);
