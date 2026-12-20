import { OpenAPIHono, createRoute, z } from '@hono/zod-openapi';
import { BadRequestError } from '../../core/errors';
import {
  CommonResponses,
  createSuccessResponseSchema,
  successResponse,
} from '../../core/response';
import { authMiddleware, validationHook } from '../../middlewares';
import { AttachmentDAO } from './media.dao';
import { UploadFileSchema } from './media.dto';
import { mediaService } from './media.service';

const mediaController = new OpenAPIHono({ defaultHook: validationHook });

mediaController.use('*', authMiddleware);

const uploadRoute = createRoute({
  method: 'post',
  path: '/upload',
  tags: ['Media'],
  summary: 'Upload single file',
  security: [{ Bearer: [] }],
  request: {
    body: {
      content: {
        'multipart/form-data': {
          schema: UploadFileSchema,
        },
      },
    },
  },
  responses: {
    201: {
      content: {
        'application/json': {
          schema: createSuccessResponseSchema(AttachmentDAO),
        },
      },
      description: 'File uploaded',
    },
    400: CommonResponses.BadRequest,
    401: CommonResponses.Unauthorized,
    500: CommonResponses.InternalServerError,
  },
});

mediaController.openapi(uploadRoute, async c => {
  const body = await c.req.parseBody();
  const file = body['file'];
  const category = (body['category'] as string) || 'general';

  if (!(file instanceof File)) {
    throw new BadRequestError('File is required');
  }

  const user = c.get('user');
  const result = await mediaService.uploadFile(
    file,
    category,
    user.sub,
    user.email
  );
  return c.json(successResponse(result), 201);
});

const uploadMultipleResponseSchema = z.object({
  success: z.literal(true),
  message: z.string(),
  data: z.object({ attachments: z.array(AttachmentDAO) }),
});

const uploadMultipleRoute = createRoute({
  method: 'post',
  path: '/upload/multiple',
  tags: ['Media'],
  summary: 'Upload multiple files (max 5)',
  security: [{ Bearer: [] }],
  request: {
    body: {
      content: {
        'multipart/form-data': {
          schema: z.object({
            files: z.array(z.any()).openapi({
              type: 'array',
              items: { type: 'string', format: 'binary' },
            }),
            category: z
              .union([z.string(), z.array(z.string())])
              .default('general'),
          }),
        },
      },
    },
  },
  responses: {
    201: {
      content: {
        'application/json': {
          schema: uploadMultipleResponseSchema,
        },
      },
      description: 'Files uploaded',
    },
    400: CommonResponses.BadRequest,
  },
});

mediaController.openapi(uploadMultipleRoute, async c => {
  const body = await c.req.parseBody({ all: true });
  // Hono parseBody with all:true returns all values as arrays if possible, or we check manually
  // If 'files' key is used:
  let files = body['files'];
  if (!files) files = body['file']; // fallback

  const categoriesRaw = body['category'];
  const categories = Array.isArray(categoriesRaw)
    ? categoriesRaw
    : [categoriesRaw];

  let fileList: File[] = [];
  if (files instanceof File) {
    fileList = [files];
  } else if (Array.isArray(files)) {
    fileList = files.filter((f): f is File => f instanceof File);
  }

  if (fileList.length === 0) {
    throw new BadRequestError('No files provided');
  }
  if (fileList.length > 5) {
    throw new BadRequestError('Max 5 files allowed');
  }

  if (
    Array.isArray(categoriesRaw) &&
    categoriesRaw.length > 0 &&
    categoriesRaw.length !== fileList.length
  ) {
    throw new BadRequestError(
      'Number of categories must match number of files'
    );
  }

  const user = c.get('user');
  const results = await Promise.all(
    fileList.map((f, i) => {
      const cat =
        (categories[i] as string) || (categories[0] as string) || 'general';
      return mediaService.uploadFile(f, cat, user.sub, user.email);
    })
  );

  return c.json(
    { success: true, message: 'Success', data: { attachments: results } },
    201
  );
});

const getAttachmentRoute = createRoute({
  method: 'get',
  path: '/attachments/:id',
  tags: ['Media'],
  summary: 'Get attachment metadata',
  security: [{ Bearer: [] }],
  request: {
    params: z.object({ id: z.string().uuid() }),
  },
  responses: {
    200: {
      content: {
        'application/json': {
          schema: createSuccessResponseSchema(AttachmentDAO),
        },
      },
      description: 'Attachment details',
    },
    404: CommonResponses.NotFound,
  },
});

mediaController.openapi(getAttachmentRoute, async c => {
  const { id } = c.req.valid('param');
  const result = await mediaService.getAttachment(id);
  return c.json(successResponse(result), 200);
});

const deleteAttachmentRoute = createRoute({
  method: 'delete',
  path: '/attachments/:id',
  tags: ['Media'],
  summary: 'Delete attachment',
  security: [{ Bearer: [] }],
  request: {
    params: z.object({ id: z.string().uuid() }),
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
      description: 'Deleted',
    },
    404: CommonResponses.NotFound,
  },
});

mediaController.openapi(deleteAttachmentRoute, async c => {
  const { id } = c.req.valid('param');
  await mediaService.deleteAttachment(id);
  return c.json(successResponse({ success: true }), 200);
});

export { mediaController };
