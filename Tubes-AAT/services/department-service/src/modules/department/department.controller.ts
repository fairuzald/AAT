import { OpenAPIHono, createRoute, z } from '@hono/zod-openapi';
import { UserRoleValues } from '../../common/enums';
import {
  CommonResponses,
  calculatePagination,
  createPaginatedResponseSchema,
  createSuccessResponseSchema,
  successResponse,
} from '../../core/response';
import { authMiddleware, requireRole, validationHook } from '../../middlewares';
import { DepartmentDAO } from './department.dao';
import {
  CreateDepartmentDTO,
  DepartmentQueryDTO,
  UpdateDepartmentDTO,
} from './department.dto';
import { departmentService } from './department.service';

const departmentController = new OpenAPIHono({ defaultHook: validationHook });

const getDepartmentsRoute = createRoute({
  method: 'get',
  path: '/',
  tags: ['Departments'],
  summary: 'Get all departments',
  request: { query: DepartmentQueryDTO },
  responses: {
    200: {
      content: {
        'application/json': {
          schema: createPaginatedResponseSchema(z.array(DepartmentDAO)),
        },
      },
      description: 'Departments list',
    },
  },
});

departmentController.openapi(getDepartmentsRoute, async c => {
  const query = c.req.valid('query');
  const { departments, total } = await departmentService.getMany(query);
  const page = parseInt(query.page || '1', 10);
  const limit = parseInt(query.limit || '10', 10);
  const meta = calculatePagination(page, limit, total);
  return c.json(
    { success: true as const, message: 'Success', data: departments, meta },
    200
  );
});

const getDepartmentByIdRoute = createRoute({
  method: 'get',
  path: '/:id',
  tags: ['Departments'],
  summary: 'Get department by ID',
  request: { params: z.object({ id: z.string().uuid() }) },
  responses: {
    200: {
      content: {
        'application/json': {
          schema: createSuccessResponseSchema(DepartmentDAO),
        },
      },
      description: 'Department details',
    },
    404: CommonResponses.NotFound,
  },
});

departmentController.openapi(getDepartmentByIdRoute, async c => {
  const { id } = c.req.valid('param');
  const dept = await departmentService.getById(id);
  return c.json(successResponse(dept), 200);
});

// Admin routes
departmentController.use('*', authMiddleware);

const createDepartmentRoute = createRoute({
  method: 'post',
  path: '/',
  tags: ['Departments - Admin'],
  summary: 'Create new department (Admin)',
  security: [{ Bearer: [] }],
  request: {
    body: { content: { 'application/json': { schema: CreateDepartmentDTO } } },
  },
  responses: {
    201: {
      content: {
        'application/json': {
          schema: createSuccessResponseSchema(DepartmentDAO),
        },
      },
      description: 'Department created',
    },
    400: CommonResponses.BadRequest,
    401: CommonResponses.Unauthorized,
    403: CommonResponses.Forbidden,
    409: CommonResponses.Conflict,
  },
});

departmentController.use('/', requireRole(UserRoleValues.admin));
departmentController.openapi(createDepartmentRoute, async c => {
  const body = c.req.valid('json');
  const dept = await departmentService.create(body);
  return c.json(successResponse(dept), 201);
});

const updateDepartmentRoute = createRoute({
  method: 'put',
  path: '/:id',
  tags: ['Departments - Admin'],
  summary: 'Update department (Admin)',
  security: [{ Bearer: [] }],
  request: {
    params: z.object({ id: z.string().uuid() }),
    body: { content: { 'application/json': { schema: UpdateDepartmentDTO } } },
  },
  responses: {
    200: {
      content: {
        'application/json': {
          schema: createSuccessResponseSchema(DepartmentDAO),
        },
      },
      description: 'Department updated',
    },
    400: CommonResponses.BadRequest,
    401: CommonResponses.Unauthorized,
    403: CommonResponses.Forbidden,
    404: CommonResponses.NotFound,
    409: CommonResponses.Conflict,
  },
});

departmentController.use('/:id', requireRole(UserRoleValues.admin));
departmentController.openapi(updateDepartmentRoute, async c => {
  const { id } = c.req.valid('param');
  const body = c.req.valid('json');
  const dept = await departmentService.update(id, body);
  return c.json(successResponse(dept), 200);
});

const deleteDepartmentRoute = createRoute({
  method: 'delete',
  path: '/:id',
  tags: ['Departments - Admin'],
  summary: 'Delete department (Admin)',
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
      description: 'Department deleted',
    },
    401: CommonResponses.Unauthorized,
    403: CommonResponses.Forbidden,
    404: CommonResponses.NotFound,
  },
});

departmentController.openapi(deleteDepartmentRoute, async c => {
  const { id } = c.req.valid('param');
  await departmentService.delete(id);
  return c.json(successResponse({ success: true }), 200);
});

export { departmentController };
