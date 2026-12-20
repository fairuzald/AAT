import { initTracing } from './tracing';

initTracing();

import { app } from './app';
import {
  closeDatabaseConnection,
  closeRedisConnection,
  env,
  redis,
} from './config';

const port = env.PORT;

console.log('Auth Service - Pelaporan Warga');
console.log(
  `Environment: ${env.NODE_ENV} | Port: ${port} | Runtime: Bun ${Bun.version}`
);

redis.connect().catch(console.error);

const server = Bun.serve({ port, fetch: app.fetch });

console.log(`Auth Service running on port ${server.port}`);
console.log(`API Docs: http://localhost:${server.port}/docs`);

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

export type AppType = typeof app;
