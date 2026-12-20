export interface EnvConfig {
  NODE_ENV: string;
  PORT: number;
  SERVICE_NAME: string;
  DATABASE_URL: string;
  REDIS_URL: string;
  JWT_SECRET: string;
  MINIO_ENDPOINT: string;
  MINIO_PORT: number;
  MINIO_USE_SSL: boolean;
  MINIO_ACCESS_KEY: string;
  MINIO_SECRET_KEY: string;
  MINIO_BUCKET: string;
  PUBLIC_MINIO_ENDPOINT: string;
  isDev: boolean;
  isProd: boolean;
}

let envConfig: EnvConfig | null = null;

function loadEnv(): EnvConfig {
  if (envConfig) return envConfig;

  const nodeEnv = process.env.NODE_ENV || 'development';

  envConfig = {
    NODE_ENV: nodeEnv,
    PORT: parseInt(process.env.PORT || '3003', 10),
    SERVICE_NAME: process.env.SERVICE_NAME || 'media-service',
    DATABASE_URL:
      process.env.DATABASE_URL ||
      'postgresql://REDACTED@localhost:5435/media_db',
    REDIS_URL: process.env.REDIS_URL || 'redis://localhost:6379',
    JWT_SECRET: process.env.JWT_SECRET || 'dev-secret-key-change-in-production',
    MINIO_ENDPOINT: process.env.MINIO_ENDPOINT || 'localhost',
    MINIO_PORT: parseInt(process.env.MINIO_PORT || '9000', 10),
    MINIO_USE_SSL: process.env.MINIO_USE_SSL === 'true',
    MINIO_ACCESS_KEY: process.env.MINIO_ACCESS_KEY || 'minioadmin',
    MINIO_SECRET_KEY: process.env.MINIO_SECRET_KEY || 'minioadmin',
    MINIO_BUCKET: process.env.MINIO_BUCKET || 'laporku-media',
    PUBLIC_MINIO_ENDPOINT:
      process.env.PUBLIC_MINIO_ENDPOINT || 'http://localhost:8000',
    isDev: nodeEnv === 'development',
    isProd: nodeEnv === 'production',
  };

  return envConfig;
}

export const env = loadEnv();
