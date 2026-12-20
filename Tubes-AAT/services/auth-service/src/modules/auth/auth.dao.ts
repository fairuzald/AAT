import { z } from '@hono/zod-openapi';
import { UserRoleSchema } from '../user/user.enum';

export const AuthUserDAO = z
  .object({
    id: z.string().uuid(),
    email: z.string().email(),
    fullName: z.string(),
    role: UserRoleSchema,
  })
  .openapi('AuthUserDAO');

export type AuthUserDAOType = z.infer<typeof AuthUserDAO>;

export const RegisterResponseDAO = z
  .object({
    user: AuthUserDAO,
  })
  .openapi('RegisterResponseDAO');

export type RegisterResponseDAOType = z.infer<typeof RegisterResponseDAO>;

export const LoginUserDAO = z
  .object({
    id: z.string().uuid(),
    email: z.string().email(),
    fullName: z.string(),
    role: UserRoleSchema,
    isVerified: z.boolean(),
  })
  .openapi('LoginUserDAO');

export type LoginUserDAOType = z.infer<typeof LoginUserDAO>;

export const AuthTokensDAO = z
  .object({
    accessToken: z
      .string()
      .openapi({ example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' }),
    refreshToken: z
      .string()
      .openapi({ example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' }),
    expiresIn: z.number().openapi({ example: 900 }),
  })
  .openapi('AuthTokensDAO');

export type AuthTokensDAOType = z.infer<typeof AuthTokensDAO>;

export const LoginResponseDAO = z
  .object({
    user: LoginUserDAO,
    tokens: AuthTokensDAO,
  })
  .openapi('LoginResponseDAO');

export type LoginResponseDAOType = z.infer<typeof LoginResponseDAO>;
