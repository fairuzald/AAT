import { createMiddleware } from 'hono/factory';
import { trace, context, SpanStatusCode } from '@opentelemetry/api';

const tracer = trace.getTracer('auth-service');

export const tracingMiddleware = createMiddleware(async (c, next) => {
  const span = tracer.startSpan(`${c.req.method} ${c.req.path}`);

  // Use context.with to ensure the span is available in the current context
  await context.with(trace.setSpan(context.active(), span), async () => {
    try {
      await next();
      span.setAttribute('http.status_code', c.res.status);
      if (c.res.status >= 500) {
        span.setStatus({ code: SpanStatusCode.ERROR });
      } else {
        span.setStatus({ code: SpanStatusCode.OK });
      }
    } catch (error) {
       span.recordException(error as Error);
       span.setStatus({ code: SpanStatusCode.ERROR });
       throw error;
    } finally {
      span.end();
    }
  });
});
