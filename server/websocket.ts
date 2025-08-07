import { WebSocketServer, WebSocket } from 'ws';
import { Server } from 'http';
import { storage } from './storage';

interface AuthenticatedWebSocket extends WebSocket {
  userId?: string;
  isAuthenticated?: boolean;
}

interface WebSocketMessage {
  type: 'message' | 'notification' | 'order_update' | 'location_update' | 'collaboration_update' | 'typing' | 'heartbeat';
  data: any;
  targetUserId?: string;
  orderId?: string;
  projectId?: string;
}

class WebSocketManager {
  private wss: WebSocketServer;
  private clients = new Map<string, AuthenticatedWebSocket>();
  private roomSubscriptions = new Map<string, Set<string>>(); // room -> userIds
  
  constructor(server: Server) {
    this.wss = new WebSocketServer({ 
      server, 
      path: '/ws',
      verifyClient: (info) => {
        // Basic verification - we'll authenticate after connection
        return true;
      }
    });

    this.setupWebSocketServer();
  }

  private setupWebSocketServer() {
    this.wss.on('connection', (ws: AuthenticatedWebSocket, request) => {
      console.log('New WebSocket connection');
      
      // Send initial connection message
      this.sendToClient(ws, {
        type: 'heartbeat',
        data: { status: 'connected', timestamp: new Date().toISOString() }
      });

      ws.on('message', async (data: Buffer) => {
        try {
          const message: WebSocketMessage & { action?: string; auth?: { userId: string } } = JSON.parse(data.toString());
          await this.handleMessage(ws, message);
        } catch (error) {
          console.error('WebSocket message error:', error);
          this.sendError(ws, 'Invalid message format');
        }
      });

      ws.on('close', () => {
        this.handleDisconnection(ws);
      });

      ws.on('error', (error) => {
        console.error('WebSocket error:', error);
        this.handleDisconnection(ws);
      });

      // Send heartbeat every 30 seconds
      const heartbeat = setInterval(() => {
        if (ws.readyState === WebSocket.OPEN) {
          this.sendToClient(ws, {
            type: 'heartbeat',
            data: { timestamp: new Date().toISOString() }
          });
        } else {
          clearInterval(heartbeat);
        }
      }, 30000);
    });
  }

  private async handleMessage(ws: AuthenticatedWebSocket, message: WebSocketMessage & { action?: string; auth?: { userId: string } }) {
    switch (message.action || message.type) {
      case 'authenticate':
        await this.authenticateClient(ws, message.auth?.userId);
        break;
      
      case 'join_order_room':
        if (ws.isAuthenticated && message.orderId) {
          await this.joinRoom(ws, `order_${message.orderId}`);
        }
        break;
      
      case 'join_project_room':
        if (ws.isAuthenticated && message.projectId) {
          await this.joinRoom(ws, `project_${message.projectId}`);
        }
        break;
      
      case 'send_message':
        if (ws.isAuthenticated) {
          await this.handleChatMessage(ws, message);
        }
        break;
      
      case 'location_update':
        if (ws.isAuthenticated) {
          await this.handleLocationUpdate(ws, message);
        }
        break;
      
      case 'collaboration_update':
        if (ws.isAuthenticated) {
          await this.handleCollaborationUpdate(ws, message);
        }
        break;
      
      case 'typing':
        if (ws.isAuthenticated) {
          this.handleTypingIndicator(ws, message);
        }
        break;
      
      default:
        this.sendError(ws, 'Unknown message type');
    }
  }

  private async authenticateClient(ws: AuthenticatedWebSocket, userId?: string) {
    if (!userId) {
      this.sendError(ws, 'User ID required for authentication');
      return;
    }

    try {
      // Verify user exists in database
      const user = await storage.getUserById(userId);
      if (user) {
        ws.userId = userId;
        ws.isAuthenticated = true;
        this.clients.set(userId, ws);
        
        this.sendToClient(ws, {
          type: 'notification',
          data: { status: 'authenticated', userId }
        });

        console.log(`User ${userId} authenticated via WebSocket`);
      } else {
        this.sendError(ws, 'Invalid user credentials');
      }
    } catch (error) {
      console.error('Authentication error:', error);
      this.sendError(ws, 'Authentication failed');
    }
  }

  private async joinRoom(ws: AuthenticatedWebSocket, roomId: string) {
    if (!ws.userId) return;

    if (!this.roomSubscriptions.has(roomId)) {
      this.roomSubscriptions.set(roomId, new Set());
    }
    
    this.roomSubscriptions.get(roomId)?.add(ws.userId);
    
    this.sendToClient(ws, {
      type: 'notification',
      data: { status: 'joined_room', roomId }
    });

    console.log(`User ${ws.userId} joined room ${roomId}`);
  }

  private async handleChatMessage(ws: AuthenticatedWebSocket, message: WebSocketMessage) {
    if (!ws.userId || !message.orderId) return;

    try {
      // Verify user has access to this order
      const order = await storage.getOrder(message.orderId);
      if (!order) return;

      const builder = await storage.getBuilderByUserId(ws.userId);
      const hasAccess = order.buyerId === ws.userId || (builder && order.builderId === builder.id);
      
      if (!hasAccess) return;

      // Broadcast to all users in the order room
      this.broadcastToRoom(`order_${message.orderId}`, {
        type: 'message',
        data: {
          orderId: message.orderId,
          senderId: ws.userId,
          content: message.data.content,
          timestamp: new Date().toISOString()
        }
      });

      // Send push notification to other participants
      await this.sendOrderNotification(message.orderId, ws.userId, 'new_message');

    } catch (error) {
      console.error('Error handling chat message:', error);
    }
  }

  private async handleLocationUpdate(ws: AuthenticatedWebSocket, message: WebSocketMessage) {
    if (!ws.userId || !message.orderId) return;

    try {
      // Verify user is a builder for this order
      const order = await storage.getOrder(message.orderId);
      if (!order) return;

      const builder = await storage.getBuilderByUserId(ws.userId);
      if (!builder || order.builderId !== builder.id) return;

      // Broadcast location update to order participants
      this.broadcastToRoom(`order_${message.orderId}`, {
        type: 'location_update',
        data: {
          orderId: message.orderId,
          builderId: builder.id,
          location: message.data.location,
          timestamp: new Date().toISOString()
        }
      });

    } catch (error) {
      console.error('Error handling location update:', error);
    }
  }

  private async handleCollaborationUpdate(ws: AuthenticatedWebSocket, message: WebSocketMessage) {
    if (!ws.userId || !message.projectId) return;

    // Broadcast collaboration changes to all project participants
    this.broadcastToRoom(`project_${message.projectId}`, {
      type: 'collaboration_update',
      data: {
        projectId: message.projectId,
        userId: ws.userId,
        operation: message.data.operation,
        data: message.data.data,
        timestamp: new Date().toISOString()
      }
    });
  }

  private handleTypingIndicator(ws: AuthenticatedWebSocket, message: WebSocketMessage) {
    if (!ws.userId || !message.orderId) return;

    // Broadcast typing indicator to other users in the room (excluding sender)
    this.broadcastToRoom(`order_${message.orderId}`, {
      type: 'typing',
      data: {
        orderId: message.orderId,
        userId: ws.userId,
        isTyping: message.data.isTyping
      }
    }, ws.userId);
  }

  private broadcastToRoom(roomId: string, message: WebSocketMessage, excludeUserId?: string) {
    const userIds = this.roomSubscriptions.get(roomId);
    if (!userIds) return;

    userIds.forEach(userId => {
      if (userId !== excludeUserId) {
        const client = this.clients.get(userId);
        if (client && client.readyState === WebSocket.OPEN) {
          this.sendToClient(client, message);
        }
      }
    });
  }

  private sendToClient(ws: WebSocket, message: WebSocketMessage) {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(message));
    }
  }

  private sendError(ws: WebSocket, error: string) {
    this.sendToClient(ws, {
      type: 'notification',
      data: { error, timestamp: new Date().toISOString() }
    });
  }

  private handleDisconnection(ws: AuthenticatedWebSocket) {
    if (ws.userId) {
      console.log(`User ${ws.userId} disconnected`);
      this.clients.delete(ws.userId);
      
      // Remove from all room subscriptions
      this.roomSubscriptions.forEach((userIds, roomId) => {
        userIds.delete(ws.userId!);
        if (userIds.size === 0) {
          this.roomSubscriptions.delete(roomId);
        }
      });
    }
  }

  private async sendOrderNotification(orderId: string, senderId: string, type: string) {
    try {
      const order = await storage.getOrder(orderId);
      if (!order) return;

      const recipients = [order.buyerId];
      const builder = order.builderId ? await storage.getBuilder(order.builderId) : null;
      if (builder) {
        recipients.push(builder.userId);
      }

      for (const recipientId of recipients) {
        if (recipientId !== senderId) {
          const client = this.clients.get(recipientId);
          if (client && client.readyState === WebSocket.OPEN) {
            this.sendToClient(client, {
              type: 'notification',
              data: {
                type,
                orderId,
                title: 'New Message',
                body: `You have a new message for order ${order.title}`,
                timestamp: new Date().toISOString()
              }
            });
          }
        }
      }
    } catch (error) {
      console.error('Error sending order notification:', error);
    }
  }

  // Public methods for triggering notifications from other parts of the app
  public async notifyOrderUpdate(orderId: string, update: any) {
    this.broadcastToRoom(`order_${orderId}`, {
      type: 'order_update',
      data: {
        orderId,
        update,
        timestamp: new Date().toISOString()
      }
    });
  }

  public async notifyProjectUpdate(projectId: string, update: any) {
    this.broadcastToRoom(`project_${projectId}`, {
      type: 'collaboration_update',
      data: {
        projectId,
        update,
        timestamp: new Date().toISOString()
      }
    });
  }
}

export { WebSocketManager, WebSocketMessage, AuthenticatedWebSocket };