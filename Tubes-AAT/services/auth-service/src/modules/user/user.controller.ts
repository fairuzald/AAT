import { OpenAPIHono, createRoute, z } from '@hono/zod-openapi';
import {
  CommonResponses,
  calculatePagination,
  createPaginatedResponseSchema,
  createSuccessResponseSchema,
  successResponse,
} from '../../core/response';
import { authMiddleware, requireRole, validationHook } from '../../middlewares';
import { UserDAO, UserListDAO, UserProfileDAO } from './user.dao';
import { CreateUserDTO, UpdateUserDTO, UserQueryDTO } from './user.dto';
import { UserRoleValues } from './user.enum';
import { userService } from './user.service';

const userController = new OpenAPIHono({ defaultHook: validationHook });

const getMeRoute = createRoute({
  method: 'get',
  path: '/me',
  tags: ['Users'],
  summary: 'Get current user profile',
  security: [{ Bearer: [] }],
  responses: {
    200: {
      content: {
        'application/json': {
          schema: createSuccessResponseSchema(UserProfileDAO),
        },
      },
      description: 'Profile retrieved',
    },
    401: CommonResponses.Unauthorized,
    404: CommonResponses.NotFound,
  },
});

userController.use('/me', authMiddleware);
userController.use('/me/*', authMiddleware);
userController.openapi(getMeRoute, async c => {
  const user = c.get('user');
  const profile = await userService.getProfile(user.sub);
  return c.json(successResponse(profile), 200);
});

const updateMeRoute = createRoute({
  method: 'put',
  path: '/me',
  tags: ['Users'],
  summary: 'Update current user profile',
  security: [{ Bearer: [] }],
  request: {
    body: {
      content: {
        'application/json': {
          schema: UpdateUserDTO.pick({ fullName: true, phone: true }),
        },
      },
    },
  },
  responses: {
    200: {
      content: {
        'application/json': {
          schema: createSuccessResponseSchema(UserProfileDAO),
        },
      },
      description: 'Profile updated',
    },
    400: CommonResponses.BadRequest,
    401: CommonResponses.Unauthorized,
    404: CommonResponses.NotFound,
  },
});

userController.openapi(updateMeRoute, async c => {
  const user = c.get('user');
  const body = c.req.valid('json');
  const profile = await userService.updateOwnProfile(user.sub, body);
  return c.json(successResponse(profile), 200);
});

const getUsersRoute = createRoute({
  method: 'get',
  path: '/',
  tags: ['Users - Admin'],
  summary: 'Get all users (Admin only)',
  security: [{ Bearer: [] }],
  request: { query: UserQueryDTO },
  responses: {
    200: {
      content: {
        'application/json': {
          schema: createPaginatedResponseSchema(UserListDAO),
        },
      },
      description: 'Users list',
    },
    401: CommonResponses.Unauthorized,
    403: CommonResponses.Forbidden,
  },
});

userController.use('/', authMiddleware, requireRole(UserRoleValues.admin));
userController.openapi(getUsersRoute, async c => {
  const query = c.req.valid('query');
  const { users, total } = await userService.getMany(query);
  const page = parseInt(query.page || '1', 10);
  const limit = parseInt(query.limit || '10', 10);
  const meta = calculatePagination(page, limit, total);
  return c.json(
    { success: true as const, message: 'Success', data: users, meta },
    200
  );
});

const getUserByIdRoute = createRoute({
  method: 'get',
  path: '/:id',
  tags: ['Users - Admin'],
  summary: 'Get user by ID (Admin only)',
  security: [{ Bearer: [] }],
  request: { params: z.object({ id: z.string().uuid() }) },
  responses: {
    200: {
      content: {
        'application/json': { schema: createSuccessResponseSchema(UserDAO) },
      },
      description: 'User retrieved',
    },
    401: CommonResponses.Unauthorized,
    403: CommonResponses.Forbidden,
    404: CommonResponses.NotFound,
  },
});

userController.openapi(getUserByIdRoute, async c => {
  const { id } = c.req.valid('param');
  const user = await userService.getById(id);
  return c.json(successResponse(user), 200);
});

const createUserRoute = createRoute({
  method: 'post',
  path: '/',
  tags: ['Users - Admin'],
  summary: 'Create new user (Admin only)',
  security: [{ Bearer: [] }],
  request: {
    body: { content: { 'application/json': { schema: CreateUserDTO } } },
  },
  responses: {
    201: {
      content: {
        'application/json': { schema: createSuccessResponseSchema(UserDAO) },
      },
      description: 'User created',
    },
    400: CommonResponses.BadRequest,
    401: CommonResponses.Unauthorized,
    403: CommonResponses.Forbidden,
    409: CommonResponses.Conflict,
  },
});

userController.openapi(createUserRoute, async c => {
  const body = c.req.valid('json');
  const user = await userService.create(body);
  return c.json(successResponse(user), 201);
});

const deleteUserRoute = createRoute({
  method: 'delete',
  path: '/:id',
  tags: ['Users - Admin'],
  summary: 'Delete user by ID (Admin only)',
  security: [{ Bearer: [] }],
  request: { params: z.object({ id: z.string().uuid() }) },
  responses: {
    200: {
      content: {
        'application/json': {
          schema: createSuccessResponseSchema(
            z.object({ success: z.boolean() })
          ),
        },
      },
      description: 'User deleted',
    },
    401: CommonResponses.Unauthorized,
    403: CommonResponses.Forbidden,
    404: CommonResponses.NotFound,
  },
});

userController.openapi(deleteUserRoute, async c => {
  const { id } = c.req.valid('param');
  await userService.delete(id);
  return c.json(successResponse({ success: true }), 200);
});

export { userController };
