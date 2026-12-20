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

import { authController } from './modules/auth';
import { userController } from './modules/user';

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
  const dbOk = await checkDatabaseConnection();
  const redisOk = await checkRedisConnection();
  const status = dbOk && redisOk ? 'healthy' : 'degraded';
  return c.json(
    {
      status,
      service: 'auth-service',
      timestamp: new Date().toISOString(),
      dependencies: {
        database: dbOk ? 'connected' : 'disconnected',
        redis: redisOk ? 'connected' : 'disconnected',
      },
    },
    status === 'healthy' ? 200 : 503
  );
});

app.route('/api/auth', authController);
app.route('/api/users', userController);

app.doc('/openapi.json', {
  openapi: '3.0.0',
  info: {
    title: 'Auth Service API',
    version: '1.0.0',
    description: 'Authentication & Authorization Service',
  },
  servers: [{ url: 'http://localhost:8000', description: 'API Gateway' }],
});

app.get('/docs', swaggerUI({ url: '/auth/openapi.json' }));
app.get('/', c => c.redirect('/docs'));

export { app };
