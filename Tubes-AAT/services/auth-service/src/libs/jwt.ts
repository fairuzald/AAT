import * as jose from 'jose';
import { env } from '../config';
import { AuthError } from '../core/errors';
import type { UserRole } from '../modules/user/user.enum';

export interface JWTTokenPayload {
  sub: string;
  email: string;
  role: UserRole;
  sessionId: string;
}

export interface GeneratedTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export function parseDuration(duration: string): number {
  const match = duration.match(/^(\d+)([smhd])$/);
  if (!match) return 15 * 60 * 1000;

  const value = parseInt(match[1], 10);
  const unit = match[2];

  switch (unit) {
    case 's':
      return value * 1000;
    case 'm':
      return value * 60 * 1000;
    case 'h':
      return value * 60 * 60 * 1000;
    case 'd':
      return value * 24 * 60 * 60 * 1000;
    default:
      return 15 * 60 * 1000;
  }
}

export async function generateTokens(
  userId: string,
  email: string,
  role: UserRole,
  sessionId: string
): Promise<GeneratedTokens> {
  const secret = new TextEncoder().encode(env.JWT_SECRET);
  const accessExpiryMs = parseDuration(env.JWT_ACCESS_EXPIRY);
  const refreshExpiryMs = parseDuration(env.JWT_REFRESH_EXPIRY);

  const accessToken = await new jose.SignJWT({
    sub: userId,
    email,
    role,
    sessionId,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(`${accessExpiryMs / 1000}s`)
    .sign(secret);

  const refreshToken = await new jose.SignJWT({
    sub: userId,
    sessionId,
    type: 'refresh',
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(`${refreshExpiryMs / 1000}s`)
    .sign(secret);

  return {
    accessToken,
    refreshToken,
    expiresIn: Math.floor(accessExpiryMs / 1000),
  };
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
      throw new AuthError('Token has expired');
    throw new AuthError('Invalid token');
  }
}

export async function verifyRefreshToken(
  token: string
): Promise<{ sub: string; sessionId: string }> {
  try {
    const secret = new TextEncoder().encode(env.JWT_SECRET);
    const { payload } = await jose.jwtVerify(token, secret);
    if (payload.type !== 'refresh') throw new AuthError('Invalid token type');
    return {
      sub: payload.sub as string,
      sessionId: payload.sessionId as string,
    };
  } catch (error) {
    if (error instanceof jose.errors.JWTExpired)
      throw new AuthError('Refresh token has expired');
    throw new AuthError('Invalid refresh token');
  }
}
