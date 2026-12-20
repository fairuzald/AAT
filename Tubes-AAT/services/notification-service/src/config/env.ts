export interface EnvConfig {
  NODE_ENV: string;
  PORT: number;
  SERVICE_NAME: string;
  DATABASE_URL: string;
  RABBITMQ_URL: string;
  SMTP_HOST: string;
  SMTP_PORT: number;
  SMTP_SECURE: boolean;
  SMTP_USER: string;
  SMTP_PASS: string;
  EMAIL_FROM: string;
  JWT_SECRET: string; // for verifying tokens in WS
  isDev: boolean;
  isProd: boolean;
}

let envConfig: EnvConfig | null = null;

function loadEnv(): EnvConfig {
  if (envConfig) return envConfig;

  const nodeEnv = process.env.NODE_ENV || 'development';

  envConfig = {
    NODE_ENV: nodeEnv,
    PORT: parseInt(process.env.PORT || '3005', 10),
    SERVICE_NAME: process.env.SERVICE_NAME || 'notification-service',
    DATABASE_URL:
      process.env.DATABASE_URL ||
      'postgresql://REDACTED@localhost:5437/notification_db',
    RABBITMQ_URL:
      process.env.RABBITMQ_URL || 'amqp://REDACTED@localhost:5672',
    SMTP_HOST: process.env.SMTP_HOST || 'smtp.ethereal.email',
    SMTP_PORT: parseInt(process.env.SMTP_PORT || '587', 10),
    SMTP_SECURE: process.env.SMTP_SECURE === 'true',
    SMTP_USER: process.env.SMTP_USER || '',
    SMTP_PASS: process.env.SMTP_PASS || '',
    EMAIL_FROM: process.env.EMAIL_FROM || 'noreply@laporku.id',
    JWT_SECRET: process.env.JWT_SECRET || 'dev-secret-key-change-in-production',
    isDev: nodeEnv === 'development',
    isProd: nodeEnv === 'production',
  };

  return envConfig;
}

export const env = loadEnv();
