import * as jose from 'jose';
import type { UserRole } from '../common/enums';
import { env } from '../config';
import { AuthError } from '../core/errors';

export interface JWTTokenPayload {
  sub: string;
  email: string;
  role: UserRole;
  sessionId: string;
}

export async function verifyAccessToken(
  token: string
): Promise<JWTTokenPayload> {
  try {
    const secret = new TextEncoder().encode(env.JWT_SECRET);
    const { payload } = await jose.jwtVerify(token, secret);
    return payload as unknown as JWTTokenPayload;
  } catch (error) {
    if (error instanceof jose.errors.JWTExpired)
      throw new AuthError('Access denied. Your session has expired');
    throw new AuthError('Access denied. Invalid authentication credentials');
  }
}
