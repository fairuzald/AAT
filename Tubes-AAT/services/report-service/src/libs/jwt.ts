import * as jose from 'jose';
import { env } from '../config';

import { UserRole } from '../core/enums';

export interface JWTTokenPayload {
  sub: string;
  email: string;
  role: UserRole;
  sessionId: string;
}

export class AuthError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'AuthError';
  }
}

export async function verifyAccessToken(
  token: string
): Promise<JWTTokenPayload> {
  try {
    const secret = new TextEncoder().encode(env.JWT_SECRET);
    const { payload } = await jose.jwtVerify(token, secret);
    return payload as unknown as JWTTokenPayload;
  } catch (error) {
    if (error instanceof jose.errors.JWTExpired) {
      throw new AuthError('Token has expired');
    }
    throw new AuthError('Invalid token');
  }
}
