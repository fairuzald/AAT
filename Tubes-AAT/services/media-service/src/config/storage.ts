import * as Minio from 'minio';
import { env } from './env';

export const minioClient = new Minio.Client({
  endPoint: env.MINIO_ENDPOINT,
  port: env.MINIO_PORT,
  useSSL: env.MINIO_USE_SSL,
  accessKey: env.MINIO_ACCESS_KEY,
  secretKey: env.MINIO_SECRET_KEY,
});

// Client for generating presigned URLs that match the public endpoint
const publicUrl = new URL(env.PUBLIC_MINIO_ENDPOINT);
export const signingClient = new Minio.Client({
  endPoint: publicUrl.hostname,
  port: parseInt(
    publicUrl.port || (publicUrl.protocol === 'https:' ? '443' : '80')
  ),
  useSSL: publicUrl.protocol === 'https:',
  accessKey: env.MINIO_ACCESS_KEY,
  secretKey: env.MINIO_SECRET_KEY,
  region: 'us-east-1',
});

export const bucketName = env.MINIO_BUCKET;

export async function checkStorageConnection(): Promise<boolean> {
  try {
    const exists = await minioClient.bucketExists(bucketName);
    if (!exists) {
      await minioClient.makeBucket(bucketName, 'us-east-1');
    }
    return true;
  } catch (error) {
    console.error('MinIO connection error:', error);
    // Be resilient in dev
    return false;
  }
}
