export interface EnvConfig {
  NODE_ENV: string;
  PORT: number;
  SERVICE_NAME: string;
  DATABASE_URL: string;
  REDIS_URL: string;
  JWT_SECRET: string;
  isDev: boolean;
  isProd: boolean;
}

let envConfig: EnvConfig | null = null;

function loadEnv(): EnvConfig {
  if (envConfig) return envConfig;

  const nodeEnv = process.env.NODE_ENV || 'development';

  envConfig = {
    NODE_ENV: nodeEnv,
    PORT: parseInt(process.env.PORT || '3002', 10),
    SERVICE_NAME: process.env.SERVICE_NAME || 'department-service',
    DATABASE_URL:
      process.env.DATABASE_URL ||
      'postgresql://REDACTED@localhost:5434/dept_db',
    REDIS_URL: process.env.REDIS_URL || 'redis://localhost:6379',
    JWT_SECRET: process.env.JWT_SECRET || 'dev-secret-key-change-in-production',
    isDev: nodeEnv === 'development',
    isProd: nodeEnv === 'production',
  };

  return envConfig;
}

export const env = loadEnv();
