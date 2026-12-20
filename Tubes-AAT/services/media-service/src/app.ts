import { swaggerUI } from '@hono/swagger-ui';
import { OpenAPIHono } from '@hono/zod-openapi';
import { logger } from 'hono/logger';

import { checkStorageConnection, env } from './config';
import {
  errorHandler,
  notFoundHandler,
  prometheusMiddleware,
  tracingMiddleware,
  register,
  validationHook,
} from './middlewares';

import { mediaController } from './modules/media/media.controller';

const app = new OpenAPIHono({ defaultHook: validationHook });

if (env.isDev) {
  app.use('*', logger());
}

app.use('*', tracingMiddleware);
app.use('*', prometheusMiddleware);
app.onError(errorHandler);
app.notFound(notFoundHandler);

app.route('/api/media', mediaController);

app.get('/metrics', async c => {
  c.header('Content-Type', register.contentType);
  return c.body(await register.metrics());
});

app.get('/health', async c => {
  const storageOk = await checkStorageConnection();
  return c.json(
    {
      status: storageOk ? 'healthy' : 'degraded',
      service: 'media-service',
      timestamp: new Date().toISOString(),
      storage: storageOk ? 'connected' : 'disconnected',
    },
    storageOk ? 200 : 503
  );
});

app.doc('/openapi.json', {
  openapi: '3.0.0',
  info: {
    title: 'Media Service API',
    version: '1.0.0',
    description: 'Media Management Service',
  },
  servers: [{ url: 'http://localhost:8000', description: 'API Gateway' }],
});

app.get('/docs', swaggerUI({ url: '/media/openapi.json' }));
app.get('/', c => c.redirect('/docs'));

export { app };
