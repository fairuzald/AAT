import type { MiddlewareHandler } from 'hono';
import { cache } from '../config';
import { errorResponse } from '../core/response';
import { AuthError, verifyAccessToken, type JWTTokenPayload } from '../libs';

declare module 'hono' {
  interface ContextVariableMap {
    user: JWTTokenPayload;
    accessToken: string;
  }
}

export const authMiddleware: MiddlewareHandler = async (c, next) => {
  const authHeader = c.req.header('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return c.json(errorResponse('Authorization header is required'), 401);
  }

  const token = authHeader.substring(7);

  try {
    const isBlacklisted = await cache.get<boolean>(`blacklist:${token}`);
    if (isBlacklisted) {
      return c.json(errorResponse('Token has been revoked'), 401);
    }

    const payload = await verifyAccessToken(token);
    c.set('user', payload);
    c.set('accessToken', token);
    return next();
  } catch (e) {
    if (e instanceof AuthError) {
      return c.json(errorResponse(e.message), 401);
    }
    return c.json(errorResponse('Invalid token'), 401);
  }
};

export const optionalAuthMiddleware: MiddlewareHandler = async (c, next) => {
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
    } catch {
      // Ignore invalid tokens for optional auth
    }
  }
  return next();
};
