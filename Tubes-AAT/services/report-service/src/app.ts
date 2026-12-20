import { swaggerUI } from '@hono/swagger-ui';
import { OpenAPIHono } from '@hono/zod-openapi';
import { logger } from 'hono/logger';

import { checkRabbitMQConnection, checkRedisConnection, env } from './config';
import {
  errorHandler,
  notFoundHandler,
  prometheusMiddleware,
  tracingMiddleware,
  register,
  validationHook,
} from './middlewares';

import { reportController } from './modules/reports/reports.controller';

const app = new OpenAPIHono({ defaultHook: validationHook });

if (env.isDev) {
  app.use('*', logger());
}

app.use('*', tracingMiddleware);
app.use('*', prometheusMiddleware);

app.onError(errorHandler);
app.notFound(notFoundHandler);

app.get('/metrics', async c => {
  c.header('Content-Type', register.contentType);
  return c.body(await register.metrics());
});

app.get('/health', async c => {
  const [redisOk, rabbitOk] = await Promise.all([
    checkRedisConnection(),
    checkRabbitMQConnection(),
  ]);
  const status = redisOk && rabbitOk ? 'healthy' : 'degraded';
  return c.json(
    {
      status,
      service: 'report-service',
      timestamp: new Date().toISOString(),
      dependencies: {
        redis: redisOk ? 'connected' : 'disconnected',
        rabbitmq: rabbitOk ? 'connected' : 'disconnected',
      },
    },
    status === 'healthy' ? 200 : 503
  );
});

app.route('/api/reports', reportController);

app.doc('/openapi.json', {
  openapi: '3.0.0',
  info: {
    title: 'Report Service API',
    version: '1.0.0',
    description: 'API for managing citizen reports',
  },
  servers: [{ url: 'http://localhost:8000', description: 'API Gateway' }],
});

app.get('/docs', swaggerUI({ url: '/report/openapi.json' }));
app.get('/', c => c.redirect('/docs'));

export { app };
