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
import { CategoryDAO, CategoryDetailDAO, CategoryListDAO } from './category.dao';
import {
  CategoryQueryDTO,
  CreateCategoryDTO,
  UpdateCategoryDTO,
} from './category.dto';
import { categoryService } from './category.service';

const categoryController = new OpenAPIHono({ defaultHook: validationHook });

const getCategoriesRoute = createRoute({
  method: 'get',
  path: '/',
  tags: ['Categories'],
  summary: 'Get all categories',
  request: { query: CategoryQueryDTO },
  responses: {
    200: {
      content: {
        'application/json': {
          schema: createPaginatedResponseSchema(z.array(CategoryListDAO)),
        },
      },
      description: 'Categories list',
    },
  },
});

categoryController.openapi(getCategoriesRoute, async c => {
  const query = c.req.valid('query');
  const { categories, total } = await categoryService.getMany(query);
  const page = parseInt(query.page || '1', 10);
  const limit = parseInt(query.limit || '10', 10);
  const meta = calculatePagination(page, limit, total);
  return c.json(
    { success: true as const, message: 'Success', data: categories, meta },
    200
  );
});

const getCategoryByIdRoute = createRoute({
  method: 'get',
  path: '/:id',
  tags: ['Categories'],
  summary: 'Get category by ID with department details',
  request: { params: z.object({ id: z.string().uuid() }) },
  responses: {
    200: {
      content: {
        'application/json': {
          schema: createSuccessResponseSchema(CategoryDetailDAO),
        },
      },
      description: 'Category details with department object',
    },
    404: CommonResponses.NotFound,
  },
});

categoryController.openapi(getCategoryByIdRoute, async c => {
  const { id } = c.req.valid('param');
  const cat = await categoryService.getById(id);
  return c.json(successResponse(cat), 200);
});

// Admin routes
categoryController.use('*', authMiddleware);

const createCategoryRoute = createRoute({
  method: 'post',
  path: '/',
  tags: ['Categories - Admin'],
  summary: 'Create new category (Admin)',
  security: [{ Bearer: [] }],
  request: {
    body: { content: { 'application/json': { schema: CreateCategoryDTO } } },
  },
  responses: {
    201: {
      content: {
        'application/json': {
          schema: createSuccessResponseSchema(CategoryDAO),
        },
      },
      description: 'Category created',
    },
    400: CommonResponses.BadRequest,
    401: CommonResponses.Unauthorized,
    403: CommonResponses.Forbidden,
    409: CommonResponses.Conflict,
  },
});

categoryController.use('/', requireRole(UserRoleValues.admin));
categoryController.openapi(createCategoryRoute, async c => {
  const body = c.req.valid('json');
  const cat = await categoryService.create(body);
  return c.json(successResponse(cat), 201);
});

const updateCategoryRoute = createRoute({
  method: 'put',
  path: '/:id',
  tags: ['Categories - Admin'],
  summary: 'Update category (Admin)',
  security: [{ Bearer: [] }],
  request: {
    params: z.object({ id: z.string().uuid() }),
    body: { content: { 'application/json': { schema: UpdateCategoryDTO } } },
  },
  responses: {
    200: {
      content: {
        'application/json': {
          schema: createSuccessResponseSchema(CategoryDAO),
        },
      },
      description: 'Category updated',
    },
    400: CommonResponses.BadRequest,
    401: CommonResponses.Unauthorized,
    403: CommonResponses.Forbidden,
    404: CommonResponses.NotFound,
    409: CommonResponses.Conflict,
  },
});

categoryController.use('/:id', requireRole(UserRoleValues.admin));
categoryController.openapi(updateCategoryRoute, async c => {
  const { id } = c.req.valid('param');
  const body = c.req.valid('json');
  const cat = await categoryService.update(id, body);
  return c.json(successResponse(cat), 200);
});

const deleteCategoryRoute = createRoute({
  method: 'delete',
  path: '/:id',
  tags: ['Categories - Admin'],
  summary: 'Delete category (Admin)',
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
      description: 'Category deleted',
    },
    401: CommonResponses.Unauthorized,
    403: CommonResponses.Forbidden,
    404: CommonResponses.NotFound,
  },
});

categoryController.openapi(deleteCategoryRoute, async c => {
  const { id } = c.req.valid('param');
  await categoryService.delete(id);
  return c.json(successResponse({ success: true }), 200);
});

export { categoryController };
