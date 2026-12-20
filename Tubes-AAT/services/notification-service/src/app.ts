import { swaggerUI } from '@hono/swagger-ui';
import { OpenAPIHono } from '@hono/zod-openapi';
import { logger } from 'hono/logger';

import { env } from './config';
import {
  errorHandler,
  notFoundHandler,
  prometheusMiddleware,
  tracingMiddleware,
  register,
  validationHook,
} from './middlewares';
import { notificationsController } from './modules/notifications';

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
  // TODO: Check DB and RabbitMQ connection
  const status = 'healthy';
  return c.json(
    {
      status,
      service: 'notification-service',
      timestamp: new Date().toISOString(),
      dependencies: {
        database: 'connected', // Placeholder
        rabbitmq: 'connected', // Placeholder
      },
    },
    200
  );
});

app.route('/api/notifications', notificationsController);

app.doc('/openapi.json', {
  openapi: '3.0.0',
  info: {
    title: 'Notification Service API',
    version: '1.0.0',
    description: 'Notification Service for managing user notifications and real-time updates',
  },
  servers: [{ url: 'http://localhost:8000', description: 'API Gateway' }],
});

app.get('/docs', swaggerUI({ url: '/notifications/openapi.json' }));
app.get('/', c => c.redirect('/docs'));

export { app };
