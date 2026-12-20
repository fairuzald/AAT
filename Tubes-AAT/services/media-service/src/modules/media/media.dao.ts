import { z } from '@hono/zod-openapi';

export const AttachmentDAO = z
  .object({
    id: z.string().uuid(),
    fileUrl: z.string(),
    fileType: z.string(),
    fileName: z.string(),
    fileSize: z.number(),
  })
  .openapi('Attachment');

export type AttachmentDAOType = z.infer<typeof AttachmentDAO>;
