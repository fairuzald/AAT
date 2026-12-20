export interface EnvConfig {
  NODE_ENV: string;
  PORT: number;
  SERVICE_NAME: string;
  DATABASE_URL: string;
  REDIS_URL: string;
  REDIS_HOST: string;
  REDIS_PORT: number;
  JWT_SECRET: string;
  RABBITMQ_URL: string;
  UPVOTE_NOTIFICATION_THRESHOLD: number;
  isDev: boolean;
  isProd: boolean;
}

let envConfig: EnvConfig | null = null;

function loadEnv(): EnvConfig {
  if (envConfig) return envConfig;

  const nodeEnv = process.env.NODE_ENV || 'development';

  envConfig = {
    NODE_ENV: nodeEnv,
    PORT: parseInt(process.env.PORT || '3004', 10),
    SERVICE_NAME: process.env.SERVICE_NAME || 'report-service',
    DATABASE_URL:
      process.env.DATABASE_URL ||
      'postgresql://REDACTED@localhost:5433/report_db',
    REDIS_URL: process.env.REDIS_URL || 'redis://localhost:6379',
    REDIS_HOST: process.env.REDIS_HOST || 'localhost',
    REDIS_PORT: parseInt(process.env.REDIS_PORT || '6379', 10),
    JWT_SECRET: process.env.JWT_SECRET || 'dev-secret-key-change-in-production',
    RABBITMQ_URL:
      process.env.RABBITMQ_URL || 'amqp://REDACTED@localhost:5672',
    UPVOTE_NOTIFICATION_THRESHOLD: parseInt(
      process.env.UPVOTE_NOTIFICATION_THRESHOLD || '10',
      10
    ),
    isDev: nodeEnv === 'development',
    isProd: nodeEnv === 'production',
  };

  return envConfig;
}

export const env = loadEnv();
