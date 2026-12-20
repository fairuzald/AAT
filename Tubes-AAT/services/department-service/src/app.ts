import { swaggerUI } from '@hono/swagger-ui';
import { OpenAPIHono } from '@hono/zod-openapi';
import { logger } from 'hono/logger';

import { checkDatabaseConnection, checkRedisConnection, env } from './config';
import {
  errorHandler,
  notFoundHandler,
  prometheusMiddleware,
  tracingMiddleware,
  register,
  validationHook,
} from './middlewares';

import { categoryController } from './modules/category/category.controller';
import { departmentController } from './modules/department/department.controller';

const app = new OpenAPIHono({ defaultHook: validationHook });

if (env.isDev) {
  app.use('*', logger());
}

app.use('*', tracingMiddleware);
app.use('*', prometheusMiddleware);
app.onError(errorHandler);
app.notFound(notFoundHandler);

app.route('/api/departments', departmentController);
app.route('/api/categories', categoryController);

app.get('/metrics', async c => {
  c.header('Content-Type', register.contentType);
  return c.body(await register.metrics());
});

app.get('/health', async c => {
  const dbOk = await checkDatabaseConnection();
  const redisOk = await checkRedisConnection();
  const status = dbOk && redisOk ? 'healthy' : 'degraded';
  return c.json(
    {
      status,
      service: 'department-service',
      timestamp: new Date().toISOString(),
      dependencies: {
        database: dbOk ? 'connected' : 'disconnected',
        redis: redisOk ? 'connected' : 'disconnected',
      },
    },
    status === 'healthy' ? 200 : 503
  );
});

app.doc('/openapi.json', {
  openapi: '3.0.0',
  info: {
    title: 'Department Service API',
    version: '1.0.0',
    description: 'Department & Category Management Service',
  },
  servers: [{ url: 'http://localhost:8000', description: 'API Gateway' }],
});

app.get('/docs', swaggerUI({ url: '/department/openapi.json' }));
app.get('/', c => c.redirect('/docs'));

export { app };
