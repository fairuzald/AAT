import { OpenAPIHono, createRoute, z } from '@hono/zod-openapi';
import { UserRole } from '../../core/enums';
import {
  CommonResponses,
  createPaginatedResponseSchema,
  createSuccessResponseSchema,
  errorResponse,
  paginatedResponse,
  successResponse,
} from '../../core/response';
import { authMiddleware } from '../../middlewares';
import { ReportListDAO, ReportWithAttachmentsDAO } from './reports.dao';
import {
  CreateReportDTO,
  ReportQueryDTO,
  UpdateReportDTO,
} from './reports.dto';
import { ReportService } from './reports.service';

const reportService = new ReportService();
const reportController = new OpenAPIHono();

const getReportsRoute = createRoute({
  method: 'get',
  path: '/',
  tags: ['Reports'],
  summary: 'List reports',
  request: { query: ReportQueryDTO },
  responses: {
    200: {
      content: {
        'application/json': {
          schema: createPaginatedResponseSchema(ReportListDAO),
        },
      },
      description: 'List of reports',
    },
    500: CommonResponses.InternalServerError,
  },
});

const getReportByIdRoute = createRoute({
  method: 'get',
  path: '/{id}',
  tags: ['Reports'],
  summary: 'Get report by ID',
  request: { params: z.object({ id: z.string().uuid() }) },
  responses: {
    200: {
      content: {
        'application/json': {
          schema: createSuccessResponseSchema(ReportWithAttachmentsDAO),
        },
      },
      description: 'Report details',
    },
    404: CommonResponses.NotFound,
    500: CommonResponses.InternalServerError,
  },
});

const createReportRoute = createRoute({
  method: 'post',
  path: '/',
  tags: ['Reports'],
  summary: 'Create a new report',
  security: [{ Bearer: [] }],
  request: {
    body: { content: { 'application/json': { schema: CreateReportDTO } } },
  },
  responses: {
    201: {
      content: {
        'application/json': {
          schema: createSuccessResponseSchema(ReportWithAttachmentsDAO),
        },
      },
      description: 'Report created',
    },
    400: CommonResponses.BadRequest,
    401: CommonResponses.Unauthorized,
    500: CommonResponses.InternalServerError,
  },
});

const updateReportRoute = createRoute({
  method: 'patch',
  path: '/{id}',
  tags: ['Reports'],
  summary: 'Update report status/priority',
  security: [{ Bearer: [] }],
  request: {
    params: z.object({ id: z.string().uuid() }),
    body: { content: { 'application/json': { schema: UpdateReportDTO } } },
  },
  responses: {
    200: {
      content: {
        'application/json': {
          schema: createSuccessResponseSchema(ReportWithAttachmentsDAO),
        },
      },
      description: 'Report updated',
    },
    400: CommonResponses.BadRequest,
    401: CommonResponses.Unauthorized,
    403: CommonResponses.Forbidden,
    404: CommonResponses.NotFound,
    500: CommonResponses.InternalServerError,
  },
});

const escalateReportRoute = createRoute({
  method: 'post',
  path: '/{id}/escalate',
  tags: ['Reports'],
  summary: 'Escalate report to critical priority',
  security: [{ Bearer: [] }],
  request: {
    params: z.object({ id: z.string().uuid() }),
    body: {
      content: {
        'application/json': {
          schema: z.object({ reason: z.string().min(10) }),
        },
      },
    },
  },
  responses: {
    200: {
      content: {
        'application/json': {
          schema: createSuccessResponseSchema(ReportWithAttachmentsDAO),
        },
      },
      description: 'Report escalated',
    },
    401: CommonResponses.Unauthorized,
    404: CommonResponses.NotFound,
    500: CommonResponses.InternalServerError,
  },
});

const deleteReportRoute = createRoute({
  method: 'delete',
  path: '/{id}',
  tags: ['Reports'],
  summary: 'Delete a report',
  security: [{ Bearer: [] }],
  request: { params: z.object({ id: z.string().uuid() }) },
  responses: {
    200: {
      content: {
        'application/json': { schema: createSuccessResponseSchema(z.null()) },
      },
      description: 'Report deleted',
    },
    401: CommonResponses.Unauthorized,
    404: CommonResponses.NotFound,
    500: CommonResponses.InternalServerError,
  },
});

const upvoteReportRoute = createRoute({
  method: 'post',
  path: '/{id}/upvote',
  tags: ['Reports'],
  summary: 'Upvote a report',
  security: [{ Bearer: [] }],
  request: { params: z.object({ id: z.string().uuid() }) },
  responses: {
    200: {
      content: {
        'application/json': { schema: createSuccessResponseSchema(z.null()) },
      },
      description: 'Report upvoted',
    },
    401: CommonResponses.Unauthorized,
    404: CommonResponses.NotFound,
    409: CommonResponses.Conflict,
    500: CommonResponses.InternalServerError,
  },
});

const removeUpvoteRoute = createRoute({
  method: 'delete',
  path: '/{id}/upvote',
  tags: ['Reports'],
  summary: 'Remove upvote from a report',
  security: [{ Bearer: [] }],
  request: { params: z.object({ id: z.string().uuid() }) },
  responses: {
    200: {
      content: {
        'application/json': { schema: createSuccessResponseSchema(z.null()) },
      },
      description: 'Upvote removed',
    },
    401: CommonResponses.Unauthorized,
    404: CommonResponses.NotFound,
    500: CommonResponses.InternalServerError,
  },
});

const getPerformanceStatsRoute = createRoute({
  method: 'get',
  path: '/stats/performance',
  tags: ['Reports'],
  summary: 'Get performance stats',
  security: [{ Bearer: [] }],
  responses: {
    200: {
      content: {
        'application/json': {
          schema: createSuccessResponseSchema(
            z.object({
              totalResolved: z.number(),
              avgResolutionTimeSeconds: z.number(),
              officerStats: z.array(
                z.object({
                  officerId: z.string().nullable(),
                  count: z.number(),
                  avgTime: z.number(),
                })
              ),
            })
          ),
        },
      },
      description: 'Performance stats',
    },
    401: CommonResponses.Unauthorized,
    403: CommonResponses.Forbidden,
    500: CommonResponses.InternalServerError,
  },
});

reportController.openapi(getReportsRoute, async c => {
  const query = c.req.valid('query');

  const result = await reportService.getAllReports(query);
  return c.json(paginatedResponse(result.data, result.meta, 'Success'), 200);
});

reportController.openapi(getReportByIdRoute, async c => {
  const { id } = c.req.valid('param');
  const result = await reportService.getReportById(id);
  return c.json(successResponse(result), 200);
});

reportController.use('/*', authMiddleware);

reportController.openapi(createReportRoute, async c => {
  const body = c.req.valid('json');
  const user = c.get('user');
  const result = await reportService.createReport(user.sub, body);
  return c.json(successResponse(result, 'Report created successfully'), 201);
});

reportController.openapi(updateReportRoute, async c => {
  const { id } = c.req.valid('param');
  const body = c.req.valid('json');
  const user = c.get('user');

  if (user.role !== UserRole.OFFICER && user.role !== UserRole.ADMIN) {
    return c.json(errorResponse('Forbidden: Officer access required'), 403);
  }

  const result = await reportService.updateReport(id, body, user.sub);
  return c.json(successResponse(result, 'Report updated successfully'), 200);
});

reportController.openapi(getPerformanceStatsRoute, async c => {
  const user = c.get('user');
  if (user.role !== UserRole.ADMIN) {
    return c.json(errorResponse('Forbidden: Admin access required'), 403);
  }
  const result = await reportService.getPerformanceStats();
  return c.json(successResponse(result), 200);
});

reportController.openapi(escalateReportRoute, async c => {
  const { id } = c.req.valid('param');
  const { reason } = c.req.valid('json');
  const user = c.get('user');
  const result = await reportService.escalateReport(id, user.sub, reason);
  return c.json(successResponse(result, 'Report escalated successfully'), 200);
});

reportController.openapi(deleteReportRoute, async c => {
  const { id } = c.req.valid('param');
  await reportService.deleteReport(id);
  return c.json(successResponse(null, 'Report deleted successfully'), 200);
});

reportController.openapi(upvoteReportRoute, async c => {
  const { id } = c.req.valid('param');
  const user = c.get('user');
  await reportService.upvoteReport(id, user.sub);
  return c.json(successResponse(null, 'Report upvoted successfully'), 200);
});

reportController.openapi(removeUpvoteRoute, async c => {
  const { id } = c.req.valid('param');
  const user = c.get('user');
  await reportService.removeUpvote(id, user.sub);
  return c.json(successResponse(null, 'Upvote removed successfully'), 200);
});

export { reportController };
