import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { and, eq, gt, lt } from 'drizzle-orm';
import { v4 as uuidv4 } from 'uuid';
import { db, env } from '../../config';
import {
  sessions,
  users,
  verificationTokens,
  type SessionSelect,
  type VerificationTokenSelect,
} from '../../database/schema';
import { generateTokens, parseDuration } from '../../libs';
import type { UserRole } from '../user/user.enum';
import type { AuthTokensDAOType } from './auth.dao';
import type { VerificationTokenType } from './auth.enum';

export class AuthRepository {
  private hashToken(token: string): string {
    return crypto.createHash('sha256').update(token).digest('hex');
  }

  async createUser(data: {
    email: string;
    password: string;
    fullName: string;
    phone?: string;
    role: UserRole;
    isVerified: boolean;
  }) {
    const passwordHash = await bcrypt.hash(
      data.password,
      env.BCRYPT_SALT_ROUNDS
    );
    const [user] = await db
      .insert(users)
      .values({
        email: data.email.toLowerCase(),
        passwordHash,
        fullName: data.fullName,
        phone: data.phone,
        role: data.role,
        isVerified: data.isVerified,
      })
      .returning();
    return user;
  }

  async findUserByEmail(email: string) {
    const [user] = await db
      .select()
      .from(users)
      .where(
        and(eq(users.email, email.toLowerCase()), eq(users.isDeleted, false))
      );
    return user || null;
  }

  async findUserById(id: string) {
    const [user] = await db
      .select()
      .from(users)
      .where(and(eq(users.id, id), eq(users.isDeleted, false)));
    return user || null;
  }

  async emailExists(email: string): Promise<boolean> {
    const [user] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, email.toLowerCase()));
    return !!user;
  }

  async verifyPassword(
    passwordHash: string,
    password: string
  ): Promise<boolean> {
    return bcrypt.compare(password, passwordHash);
  }

  async verifyEmail(userId: string): Promise<boolean> {
    const result = await db
      .update(users)
      .set({ isVerified: true, updatedAt: new Date() })
      .where(and(eq(users.id, userId), eq(users.isDeleted, false)));
    return (result.rowCount ?? 0) > 0;
  }

  async updatePassword(userId: string, newPassword: string): Promise<boolean> {
    const passwordHash = await bcrypt.hash(newPassword, env.BCRYPT_SALT_ROUNDS);
    const result = await db
      .update(users)
      .set({ passwordHash, updatedAt: new Date() })
      .where(and(eq(users.id, userId), eq(users.isDeleted, false)));
    return (result.rowCount ?? 0) > 0;
  }

  async createSession(data: {
    userId: string;
    email: string;
    role: UserRole;
    userAgent?: string;
    ipAddress?: string;
  }): Promise<{ session: SessionSelect; tokens: AuthTokensDAOType }> {
    const sessionId = uuidv4();
    const tokens = await generateTokens(
      data.userId,
      data.email,
      data.role,
      sessionId
    );
    const refreshExpiryMs = parseDuration(env.JWT_REFRESH_EXPIRY);
    const expiresAt = new Date(Date.now() + refreshExpiryMs);

    const [session] = await db
      .insert(sessions)
      .values({
        userId: data.userId,
        refreshTokenHash: this.hashToken(tokens.refreshToken),
        accessTokenHash: this.hashToken(tokens.accessToken),
        userAgent: data.userAgent,
        ipAddress: data.ipAddress,
        expiresAt,
      })
      .returning();

    return { session, tokens };
  }

  async findSessionByRefreshToken(
    refreshToken: string
  ): Promise<SessionSelect | null> {
    const hash = this.hashToken(refreshToken);
    const [session] = await db
      .select()
      .from(sessions)
      .where(
        and(
          eq(sessions.refreshTokenHash, hash),
          gt(sessions.expiresAt, new Date())
        )
      );
    return session || null;
  }

  async refreshSession(
    sessionId: string,
    userId: string,
    email: string,
    role: UserRole
  ): Promise<AuthTokensDAOType> {
    const tokens = await generateTokens(userId, email, role, sessionId);
    const refreshExpiryMs = parseDuration(env.JWT_REFRESH_EXPIRY);
    const expiresAt = new Date(Date.now() + refreshExpiryMs);

    await db
      .update(sessions)
      .set({
        refreshTokenHash: this.hashToken(tokens.refreshToken),
        accessTokenHash: this.hashToken(tokens.accessToken),
        expiresAt,
        updatedAt: new Date(),
      })
      .where(eq(sessions.id, sessionId));

    return tokens;
  }

  async deleteSession(id: string): Promise<boolean> {
    const result = await db.delete(sessions).where(eq(sessions.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  async deleteAllUserSessions(userId: string): Promise<number> {
    const result = await db.delete(sessions).where(eq(sessions.userId, userId));
    return result.rowCount ?? 0;
  }

  async deleteExpiredSessions(): Promise<number> {
    const result = await db
      .delete(sessions)
      .where(lt(sessions.expiresAt, new Date()));
    return result.rowCount ?? 0;
  }

  async createVerificationToken(data: {
    userId: string;
    type: VerificationTokenType;
  }): Promise<{ token: string; expiresAt: Date }> {
    await db
      .delete(verificationTokens)
      .where(
        and(
          eq(verificationTokens.userId, data.userId),
          eq(verificationTokens.type, data.type)
        )
      );

    const token = uuidv4();
    const expiryHours =
      data.type === 'EMAIL_VERIFICATION'
        ? env.VERIFICATION_TOKEN_EXPIRY_HOURS
        : env.PASSWORD_RESET_TOKEN_EXPIRY_HOURS;
    const expiresAt = new Date(Date.now() + expiryHours * 60 * 60 * 1000);

    await db.insert(verificationTokens).values({
      userId: data.userId,
      token,
      type: data.type,
      expiresAt,
    });

    return { token, expiresAt };
  }

  async findVerificationToken(
    token: string
  ): Promise<VerificationTokenSelect | null> {
    const [result] = await db
      .select()
      .from(verificationTokens)
      .where(
        and(
          eq(verificationTokens.token, token),
          gt(verificationTokens.expiresAt, new Date())
        )
      );
    return result || null;
  }

  async deleteVerificationToken(id: string): Promise<boolean> {
    const result = await db
      .delete(verificationTokens)
      .where(eq(verificationTokens.id, id));
    return (result.rowCount ?? 0) > 0;
  }

  async deleteExpiredVerificationTokens(): Promise<number> {
    const result = await db
      .delete(verificationTokens)
      .where(lt(verificationTokens.expiresAt, new Date()));
    return result.rowCount ?? 0;
  }
}

export const authRepository = new AuthRepository();
