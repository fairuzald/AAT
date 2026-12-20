export interface EnvConfig {
  NODE_ENV: string;
  PORT: number;
  SERVICE_NAME: string;
  DATABASE_URL: string;
  REDIS_URL: string;
  REDIS_HOST: string;
  REDIS_PORT: number;
  REDIS_PASSWORD: string;
  JWT_SECRET: string;
  JWT_ACCESS_EXPIRY: string;
  JWT_REFRESH_EXPIRY: string;
  BCRYPT_SALT_ROUNDS: number;
  VERIFICATION_TOKEN_EXPIRY_HOURS: number;
  PASSWORD_RESET_TOKEN_EXPIRY_HOURS: number;
  SMTP_HOST: string;
  SMTP_PORT: number;
  SMTP_SECURE: boolean;
  SMTP_USER: string;
  SMTP_PASS: string;
  EMAIL_FROM: string;
  isDev: boolean;
  isProd: boolean;
  CORS_ORIGIN: string;
}

let envConfig: EnvConfig | null = null;

function loadEnv(): EnvConfig {
  if (envConfig) return envConfig;

  const nodeEnv = process.env.NODE_ENV || 'development';

  envConfig = {
    NODE_ENV: nodeEnv,
    PORT: parseInt(process.env.PORT || '3001', 10),
    SERVICE_NAME: process.env.SERVICE_NAME || 'auth-service',
    CORS_ORIGIN: process.env.CORS_ORIGIN || 'http://localhost:5173',
    DATABASE_URL:
      process.env.DATABASE_URL ||
      'postgresql://REDACTED@localhost:5433/auth_db',
    REDIS_URL: process.env.REDIS_URL || 'redis://localhost:6379',
    REDIS_HOST: process.env.REDIS_HOST || 'localhost',
    REDIS_PORT: parseInt(process.env.REDIS_PORT || '6379', 10),
    REDIS_PASSWORD: process.env.REDIS_PASSWORD || '',
    JWT_SECRET: process.env.JWT_SECRET || 'dev-secret-key-change-in-production',
    JWT_ACCESS_EXPIRY: process.env.JWT_ACCESS_EXPIRY || '15m',
    JWT_REFRESH_EXPIRY: process.env.JWT_REFRESH_EXPIRY || '7d',
    BCRYPT_SALT_ROUNDS: parseInt(process.env.BCRYPT_SALT_ROUNDS || '12', 10),
    VERIFICATION_TOKEN_EXPIRY_HOURS: parseInt(
      process.env.VERIFICATION_TOKEN_EXPIRY_HOURS || '24',
      10
    ),
    PASSWORD_RESET_TOKEN_EXPIRY_HOURS: parseInt(
      process.env.PASSWORD_RESET_TOKEN_EXPIRY_HOURS || '1',
      10
    ),
    SMTP_HOST: process.env.SMTP_HOST || 'smtp.gmail.com',
    SMTP_PORT: parseInt(process.env.SMTP_PORT || '587', 10),
    SMTP_SECURE: process.env.SMTP_SECURE === 'true',
    SMTP_USER: process.env.SMTP_USER || '',
    SMTP_PASS: process.env.SMTP_PASS || '',
    EMAIL_FROM: process.env.EMAIL_FROM || 'noreply@laporku.id',
    isDev: nodeEnv === 'development',
    isProd: nodeEnv === 'production',
  };

  return envConfig;
}

export const env = loadEnv();
