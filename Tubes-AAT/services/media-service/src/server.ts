import { initTracing } from './tracing';

initTracing();

import { app } from './app';
import {
  checkDatabaseConnection,
  checkRedisConnection,
  checkStorageConnection,
  closeDatabaseConnection,
  closeRedisConnection,
  env,
} from './config';

const port = env.PORT;

console.log('Media Service - Pelaporan Warga');
console.log(`Environment: ${env.NODE_ENV} | Port: ${port}`);

// Connect Services
Promise.all([
  checkDatabaseConnection(),
  checkRedisConnection(),
  checkStorageConnection(),
]).then(([dbOk, redisOk, storageOk]) => {
  if (!dbOk) console.error('Database connection failed');
  else console.log('Database connected');
  if (!redisOk) console.error('Redis connection failed');
  else console.log('Redis connected');
  if (!storageOk) console.error('Storage (MinIO) connection failed');
  else console.log('Storage connected');
});

const server = Bun.serve({ port, fetch: app.fetch });

console.log(`Media Service running on port ${server.port}`);
console.log(`API Docs: http://localhost:${server.port}/docs`);

// Graceful Shutdown
const shutdown = async (signal: string) => {
  console.log(`\n${signal} received. Shutting down...`);
  server.stop();
  await closeDatabaseConnection();
  await closeRedisConnection();
  process.exit(0);
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('uncaughtException', error => {
  console.error('Uncaught Exception:', error);
  process.exit(1);
});
process.on('unhandledRejection', (reason, promise) =>
  console.error('Unhandled Rejection at:', promise, 'reason:', reason)
);
