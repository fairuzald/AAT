import { initTracing } from './tracing';

initTracing();

import { app } from './app';
import {
  closeRabbitMQ,
  closeRedisConnection,
  connectRabbitMQ,
  env,
  redis,
} from './config';
import { startCronJobs } from './jobs/cron';

const port = env.PORT;

console.log('Report Service - Pelaporan Warga');
console.log(
  `Environment: ${env.NODE_ENV} | Port: ${port} | Runtime: Bun ${Bun.version}`
);

await Promise.all([
  redis.connect().catch(err => console.error('Redis connection failed:', err)),
  connectRabbitMQ().catch(err =>
    console.error('RabbitMQ connection failed:', err)
  ),
]);

startCronJobs();

const server = Bun.serve({ port, fetch: app.fetch });

console.log(`Report Service running on port ${server.port}`);
console.log(`API Docs: http://localhost:${server.port}/docs`);

const shutdown = async (signal: string) => {
  console.log(`\n${signal} received. Shutting down...`);
  server.stop();
  await Promise.all([closeRedisConnection(), closeRabbitMQ()]);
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
