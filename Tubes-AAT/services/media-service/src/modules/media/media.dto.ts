import { z } from '@hono/zod-openapi';

export const UploadFileSchema = z.object({
  file: z.any().openapi({
    type: 'string',
    format: 'binary',
    description: 'File to upload',
  }),
  category: z.union([z.string(), z.array(z.string())]).default('general'),
});
