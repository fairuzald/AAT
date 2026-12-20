import { cache, env } from '../../config';
import {
  AuthError,
  BadRequestError,
  ConflictError,
  NotFoundError,
} from '../../core/errors';
import { parseDuration, verifyRefreshToken } from '../../libs';
import { emailService } from '../../services/email.service';
import type {
  AuthTokensDAOType,
  LoginResponseDAOType,
  RegisterResponseDAOType,
} from './auth.dao';
import type { LoginDTOType, RegisterDTOType } from './auth.dto';
import { authRepository } from './auth.repository';

export class AuthService {
  async register(
    data: RegisterDTOType,
    userAgent?: string,
    ipAddress?: string
  ): Promise<RegisterResponseDAOType> {
    const exists = await authRepository.emailExists(data.email);
    if (exists) {
      throw new ConflictError('Email already registered');
    }

    const user = await authRepository.createUser({
      email: data.email,
      password: data.password,
      fullName: data.fullName,
      phone: data.phone,
      role: 'citizen',
      isVerified: false,
    });

    const { token } = await authRepository.createVerificationToken({
      userId: user.id,
      type: 'EMAIL_VERIFICATION',
    });

    emailService
      .sendVerificationEmail(user.email, user.fullName, token)
      .catch(console.error);

    return {
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role!,
      },
    };
  }

  async login(
    data: LoginDTOType,
    userAgent?: string,
    ipAddress?: string
  ): Promise<LoginResponseDAOType> {
    const user = await authRepository.findUserByEmail(data.email);
    if (!user) {
      throw new AuthError('Invalid email or password');
    }

    if (!user.isActive) {
      throw new AuthError('Account is deactivated');
    }

    const isValid = await authRepository.verifyPassword(
      user.passwordHash,
      data.password
    );
    if (!isValid) {
      throw new AuthError('Invalid email or password');
    }

    const { tokens } = await authRepository.createSession({
      userId: user.id,
      email: user.email,
      role: user.role!,
      userAgent,
      ipAddress,
    });

    return {
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role!,
        isVerified: user.isVerified ?? false,
      },
      tokens,
    };
  }

  async logout(accessToken: string, refreshToken?: string): Promise<void> {
    const accessExpiryMs = parseDuration(env.JWT_ACCESS_EXPIRY);
    await cache.set(
      `blacklist:${accessToken}`,
      true,
      Math.floor(accessExpiryMs / 1000)
    );

    if (refreshToken) {
      const session = await authRepository.findSessionByRefreshToken(
        refreshToken
      );
      if (session) {
        await authRepository.deleteSession(session.id);
      }
    }
  }

  async refreshToken(refreshToken: string): Promise<AuthTokensDAOType> {
    const payload = await verifyRefreshToken(refreshToken);

    const session = await authRepository.findSessionByRefreshToken(
      refreshToken
    );
    if (!session) {
      throw new AuthError('Invalid or expired refresh token');
    }

    const user = await authRepository.findUserById(payload.sub);
    if (!user || !user.isActive) {
      throw new AuthError('User not found or deactivated');
    }

    return authRepository.refreshSession(
      session.id,
      user.id,
      user.email,
      user.role!
    );
  }

  async verifyEmail(token: string): Promise<void> {
    const verificationToken = await authRepository.findVerificationToken(token);
    if (!verificationToken) {
      throw new BadRequestError('Invalid or expired verification token');
    }

    if (verificationToken.type !== 'EMAIL_VERIFICATION') {
      throw new BadRequestError('Invalid token type');
    }

    const updated = await authRepository.verifyEmail(verificationToken.userId);
    if (!updated) {
      throw new NotFoundError('User');
    }

    await authRepository.deleteVerificationToken(verificationToken.id);
  }

  async forgotPassword(email: string): Promise<void> {
    const user = await authRepository.findUserByEmail(email);
    if (!user) return;

    const { token } = await authRepository.createVerificationToken({
      userId: user.id,
      type: 'PASSWORD_RESET',
    });

    emailService
      .sendPasswordResetEmail(user.email, user.fullName, token)
      .catch(console.error);
  }

  async resetPassword(token: string, newPassword: string): Promise<void> {
    const verificationToken = await authRepository.findVerificationToken(token);
    if (!verificationToken) {
      throw new BadRequestError('Invalid or expired reset token');
    }

    if (verificationToken.type !== 'PASSWORD_RESET') {
      throw new BadRequestError('Invalid token type');
    }

    const updated = await authRepository.updatePassword(
      verificationToken.userId,
      newPassword
    );
    if (!updated) {
      throw new NotFoundError('User');
    }

    await authRepository.deleteVerificationToken(verificationToken.id);
    await authRepository.deleteAllUserSessions(verificationToken.userId);
  }
}

export const authService = new AuthService();
