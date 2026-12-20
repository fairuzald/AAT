/**
 * Monitoring Middleware
 * Prometheus metrics for HTTP request monitoring
 */

import { createMiddleware } from 'hono/factory';
import { Counter, Histogram, register } from 'prom-client';

const httpDuration = new Histogram({
  name: 'http_request_duration_seconds',
  help: 'HTTP request duration',
  labelNames: ['method', 'route', 'status'],
  buckets: [0.1, 0.3, 0.5, 1, 3, 5, 10],
});

const httpTotal = new Counter({
  name: 'http_requests_total',
  help: 'HTTP requests total',
  labelNames: ['method', 'route', 'status'],
});

export const prometheusMiddleware = createMiddleware(async (c, next) => {
  const start = Date.now();
  await next();
  const duration = (Date.now() - start) / 1000;
  const { method, path } = c.req;
  const route =
    c.req.routePath ||
    path.replace(/\/[a-f0-9-]{36}/gi, '/:id').replace(/\/\d+/g, '/:id');
  const status = c.res.status;

  httpDuration.observe({ method, route, status }, duration);
  httpTotal.inc({ method, route, status });
});

export { register };
