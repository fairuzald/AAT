import { z } from '@hono/zod-openapi';
import { passwordSchema } from '../../core/validation';

export const RegisterDTO = z
  .object({
    email: z
      .string()
      .email('Invalid email format')
      .openapi({ example: 'citizen@example.com' }),
    password: passwordSchema,
    fullName: z.string().min(2).max(255).openapi({ example: 'John Doe' }),
    phone: z
      .string()
      .regex(/^[+]?[\d\s-]+$/)
      .optional()
      .openapi({ example: '+6281234567890' }),
  })
  .openapi('RegisterDTO');

export type RegisterDTOType = z.infer<typeof RegisterDTO>;

export const LoginDTO = z
  .object({
    email: z
      .string()
      .email('Invalid email format')
      .openapi({ example: 'user@example.com' }),
    password: z
      .string()
      .min(1, 'Password is required')
      .openapi({ example: 'SecurePass123' }),
  })
  .openapi('LoginDTO');

export type LoginDTOType = z.infer<typeof LoginDTO>;

export const RefreshTokenDTO = z
  .object({
    refreshToken: z
      .string()
      .min(1, 'Refresh token is required')
      .openapi({ example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' }),
  })
  .openapi('RefreshTokenDTO');

export type RefreshTokenDTOType = z.infer<typeof RefreshTokenDTO>;

export const VerifyEmailDTO = z
  .object({
    token: z
      .string()
      .min(1, 'Token is required')
      .openapi({ example: 'verification-token-123' }),
  })
  .openapi('VerifyEmailDTO');

export type VerifyEmailDTOType = z.infer<typeof VerifyEmailDTO>;

export const ForgotPasswordDTO = z
  .object({
    email: z
      .string()
      .email('Invalid email format')
      .openapi({ example: 'user@example.com' }),
  })
  .openapi('ForgotPasswordDTO');

export type ForgotPasswordDTOType = z.infer<typeof ForgotPasswordDTO>;

export const ResetPasswordDTO = z
  .object({
    token: z
      .string()
      .min(1, 'Token is required')
      .openapi({ example: 'reset-token-123' }),
    newPassword: passwordSchema.openapi({ example: 'NewSecurePass123' }),
  })
  .openapi('ResetPasswordDTO');

export type ResetPasswordDTOType = z.infer<typeof ResetPasswordDTO>;
