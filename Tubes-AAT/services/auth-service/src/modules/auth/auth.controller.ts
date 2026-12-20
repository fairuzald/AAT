import { createRoute, OpenAPIHono, z } from '@hono/zod-openapi';
import {
  CommonResponses,
  createSuccessResponseSchema,
  successResponse,
} from '../../core/response';
import { authMiddleware, validationHook } from '../../middlewares';
import {
  AuthTokensDAO,
  LoginResponseDAO,
  RegisterResponseDAO,
} from './auth.dao';
import {
  ForgotPasswordDTO,
  LoginDTO,
  RefreshTokenDTO,
  RegisterDTO,
  ResetPasswordDTO,
  VerifyEmailDTO,
} from './auth.dto';
import { authService } from './auth.service';

const authController = new OpenAPIHono({ defaultHook: validationHook });

const registerRoute = createRoute({
  method: 'post',
  path: '/register',
  tags: ['Authentication'],
  summary: 'Register a new citizen account',
  request: {
    body: { content: { 'application/json': { schema: RegisterDTO } } },
  },
  responses: {
    201: {
      content: {
        'application/json': {
          schema: createSuccessResponseSchema(RegisterResponseDAO),
        },
      },
      description: 'Registration successful',
    },
    400: CommonResponses.BadRequest,
    409: CommonResponses.Conflict,
  },
});

authController.openapi(registerRoute, async c => {
  const body = c.req.valid('json');
  const userAgent = c.req.header('user-agent');
  const ipAddress =
    c.req.header('x-forwarded-for') || c.req.header('x-real-ip');
  const result = await authService.register(body, userAgent, ipAddress);
  return c.json(
    successResponse(
      result,
      'Registration successful. Please check your email to verify your account.'
    ),
    201
  );
});

const loginRoute = createRoute({
  method: 'post',
  path: '/login',
  tags: ['Authentication'],
  summary: 'Login with email and password',
  request: { body: { content: { 'application/json': { schema: LoginDTO } } } },
  responses: {
    200: {
      content: {
        'application/json': {
          schema: createSuccessResponseSchema(LoginResponseDAO),
        },
      },
      description: 'Login successful',
    },
    400: CommonResponses.BadRequest,
    401: CommonResponses.Unauthorized,
  },
});

authController.openapi(loginRoute, async c => {
  const body = c.req.valid('json');
  const userAgent = c.req.header('user-agent');
  const ipAddress =
    c.req.header('x-forwarded-for') || c.req.header('x-real-ip');
  const result = await authService.login(body, userAgent, ipAddress);
  return c.json(successResponse(result), 200);
});

const logoutRoute = createRoute({
  method: 'post',
  path: '/logout',
  tags: ['Authentication'],
  summary: 'Logout current session',
  security: [{ Bearer: [] }],
  request: {
    body: {
      content: {
        'application/json': {
          schema: z.object({ refreshToken: z.string().optional() }),
        },
      },
      required: false,
    },
  },
  responses: {
    200: {
      content: {
        'application/json': {
          schema: createSuccessResponseSchema(
            z.object({ success: z.boolean() })
          ),
        },
      },
      description: 'Logout successful',
    },
    401: CommonResponses.Unauthorized,
  },
});

authController.use('/logout', authMiddleware);
authController.openapi(logoutRoute, async c => {
  const accessToken = c.get('accessToken');
  const body = await c.req.json().catch(() => ({}));
  await authService.logout(accessToken, body?.refreshToken);
  return c.json(successResponse({ success: true }), 200);
});

const refreshTokenRoute = createRoute({
  method: 'post',
  path: '/refresh-token',
  tags: ['Authentication'],
  summary: 'Refresh access token',
  request: {
    body: { content: { 'application/json': { schema: RefreshTokenDTO } } },
  },
  responses: {
    200: {
      content: {
        'application/json': {
          schema: createSuccessResponseSchema(AuthTokensDAO),
        },
      },
      description: 'Tokens refreshed',
    },
    400: CommonResponses.BadRequest,
    401: CommonResponses.Unauthorized,
  },
});

authController.openapi(refreshTokenRoute, async c => {
  const { refreshToken } = c.req.valid('json');
  const tokens = await authService.refreshToken(refreshToken);
  return c.json(successResponse(tokens), 200);
});

const verifyEmailRoute = createRoute({
  method: 'post',
  path: '/verify-email',
  tags: ['Authentication'],
  summary: 'Verify email address',
  request: {
    body: { content: { 'application/json': { schema: VerifyEmailDTO } } },
  },
  responses: {
    200: {
      content: {
        'application/json': {
          schema: createSuccessResponseSchema(
            z.object({ success: z.boolean() })
          ),
        },
      },
      description: 'Email verified',
    },
    400: CommonResponses.BadRequest,
  },
});

authController.openapi(verifyEmailRoute, async c => {
  const { token } = c.req.valid('json');
  await authService.verifyEmail(token);
  return c.json(successResponse({ success: true }), 200);
});

const forgotPasswordRoute = createRoute({
  method: 'post',
  path: '/forgot-password',
  tags: ['Authentication'],
  summary: 'Request password reset',
  request: {
    body: { content: { 'application/json': { schema: ForgotPasswordDTO } } },
  },
  responses: {
    200: {
      content: {
        'application/json': {
          schema: createSuccessResponseSchema(
            z.object({ success: z.boolean() })
          ),
        },
      },
      description: 'Reset email sent',
    },
    400: CommonResponses.BadRequest,
  },
});

authController.openapi(forgotPasswordRoute, async c => {
  const { email } = c.req.valid('json');
  await authService.forgotPassword(email);
  return c.json(successResponse({ success: true }), 200);
});

const resetPasswordRoute = createRoute({
  method: 'post',
  path: '/reset-password',
  tags: ['Authentication'],
  summary: 'Reset password',
  request: {
    body: { content: { 'application/json': { schema: ResetPasswordDTO } } },
  },
  responses: {
    200: {
      content: {
        'application/json': {
          schema: createSuccessResponseSchema(
            z.object({ success: z.boolean() })
          ),
        },
      },
      description: 'Password reset',
    },
    400: CommonResponses.BadRequest,
  },
});

authController.openapi(resetPasswordRoute, async c => {
  const { token, newPassword } = c.req.valid('json');
  await authService.resetPassword(token, newPassword);
  return c.json(successResponse({ success: true }), 200);
});

export { authController };
