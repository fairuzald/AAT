import { ServerWebSocket } from 'bun';

export class WebSocketService {
  private connections = new Map<string, Set<ServerWebSocket<any>>>();

  registerConnection(ws: ServerWebSocket<any>, userId: string) {
    if (!this.connections.has(userId)) {
      this.connections.set(userId, new Set());
    }
    this.connections.get(userId)!.add(ws);
    console.log(`[WS] User ${userId} connected. Total connections for user: ${this.connections.get(userId)!.size}`);
  }

  removeConnection(ws: ServerWebSocket<any>, userId: string) {
    if (this.connections.has(userId)) {
      this.connections.get(userId)!.delete(ws);
      if (this.connections.get(userId)!.size === 0) {
        this.connections.delete(userId);
      }
    }
    console.log(`[WS] User ${userId} disconnected.`);
  }

  sendToUser(userId: string, type: string, payload: any) {
    const conns = this.connections.get(userId);
    if (conns) {
      // Include notificationType from payload.type if it's a notification
      const message = JSON.stringify({ 
        type, 
        notificationType: payload.type, // Preserve the notification type (INFO, SUCCESS, etc.)
        ...payload 
      });
      for (const ws of conns) {
        if (ws.readyState === 1) { // Open
          ws.send(message);
          console.log(`[WS] Sent ${type} to user ${userId}`);
        }
      }
    } else {
      console.log(`[WS] No active connections for user ${userId}`);
    }
  }

  getConnectedUsers(): string[] {
    return Array.from(this.connections.keys());
  }

  getConnectionCount(userId: string): number {
    return this.connections.get(userId)?.size || 0;
  }
}

export const websocketService = new WebSocketService();
