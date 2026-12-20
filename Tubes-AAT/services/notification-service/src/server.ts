import { initTracing } from './tracing';

initTracing();

import { app } from './app';
import { env } from './config';
import { verifyAccessToken } from './libs/jwt';
import { websocketService } from './services/websocket.service';
import { reportConsumer } from './consumers/report-consumer';

const port = env.PORT || 3005;

console.log(`Starting ${env.SERVICE_NAME} on port ${port}...`);

// Start RabbitMQ Consumer
reportConsumer.connect().catch(err => {
    console.error('Initial RabbitMQ connection failed', err);
});

export default {
  port,
  fetch: async (req: Request, server: any) => {
    const url = new URL(req.url);
    if (url.pathname === '/api/notifications/ws') {
      const token = url.searchParams.get('token');
      if (token) {
        try {
           const user = await verifyAccessToken(token);
           if (server.upgrade(req, { data: { user } })) {
               return; // Upgrade successful
           }
           return new Response('Upgrade failed', { status: 500 });
        } catch (e) {
            return new Response('Unauthorized', { status: 401 });
        }
      }
      return new Response('Unauthorized - Missing Token', { status: 401 });
    }
    return app.fetch(req, env);
  },
  websocket: {
    open(ws: any) {
      if (ws.data?.user) {
        websocketService.registerConnection(ws, ws.data.user.sub);
      }
    },
    message(ws: any, message: any) {
      // Optional: Handle incoming messages
    },
    close(ws: any) {
      if (ws.data?.user) {
        websocketService.removeConnection(ws, ws.data.user.sub);
      }
    },
  },
};
