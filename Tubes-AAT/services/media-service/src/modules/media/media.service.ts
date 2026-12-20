import { v4 as uuidv4 } from 'uuid';
import { bucketName, minioClient, signingClient } from '../../config';
import { InternalError, NotFoundError } from '../../core/errors';
import type { AttachmentDAOType } from './media.dao';
import { mediaRepository } from './media.repository';

const PRESIGNED_EXPIRY = 24 * 60 * 60; // 24 hours

export class MediaService {
  private async getPresignedUrl(key: string): Promise<string> {
    // Use signingClient which is configured with the public endpoint
    return await signingClient.presignedGetObject(
      bucketName,
      key,
      PRESIGNED_EXPIRY
    );
  }

  async uploadFile(
    file: File,
    category: string,
    uploaderId: string,
    uploaderEmail: string
  ): Promise<AttachmentDAOType> {
    const ext = file.name.split('.').pop();
    const id = uuidv4();
    const sanitizedEmail = uploaderEmail.replace(/[^a-zA-Z0-9]/g, '_');
    const storageFilename = `${sanitizedEmail}_${id}.${ext}`;
    const key = `${category}/${storageFilename}`;

    try {
      const buffer = Buffer.from(await file.arrayBuffer());

      await minioClient.putObject(bucketName, key, buffer, file.size, {
        'Content-Type': file.type,
      });

      const attachment = await mediaRepository.create({
        storageKey: key,
        filename: file.name,
        mimeType: file.type,
        size: file.size,
        category: category,
        uploaderId: uploaderId,
      });

      const url = await this.getPresignedUrl(key);

      return {
        id: attachment.id,
        fileUrl: url,
        fileType: attachment.mimeType,
        fileName: attachment.filename,
        fileSize: attachment.size,
      };
    } catch (error) {
      console.error('Upload error:', error);
      throw new InternalError('File upload failed');
    }
  }

  async getAttachment(id: string): Promise<AttachmentDAOType> {
    const att = await mediaRepository.findById(id);
    if (!att) throw new NotFoundError('Attachment');

    const url = await this.getPresignedUrl(att.storageKey);

    return {
      id: att.id,
      fileUrl: url,
      fileType: att.mimeType,
      fileName: att.filename,
      fileSize: att.size,
    };
  }

  async deleteAttachment(id: string): Promise<void> {
    const att = await mediaRepository.findById(id);
    if (!att) throw new NotFoundError('Attachment');

    let newKey: string | undefined;
    try {
      newKey = `deleted/${att.storageKey}`;
      await minioClient.copyObject(
        bucketName,
        newKey,
        `/${bucketName}/${att.storageKey}`
      );
      await minioClient.removeObject(bucketName, att.storageKey);
    } catch (e) {
      console.warn('Failed to move file to deleted folder in MinIO:', e);
      newKey = undefined;
    }

    await mediaRepository.delete(id, newKey);
  }
}

export const mediaService = new MediaService();
