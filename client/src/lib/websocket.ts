import { useAuth } from "@/hooks/useAuth";
import { useEffect, useRef, useState, useCallback } from "react";

interface WebSocketMessage {
  type: 'message' | 'notification' | 'order_update' | 'location_update' | 'collaboration_update' | 'typing' | 'heartbeat';
  action?: string;
  data: any;
  targetUserId?: string;
  orderId?: string;
  projectId?: string;
}

interface WebSocketHookOptions {
  autoConnect?: boolean;
  reconnectAttempts?: number;
  reconnectDelay?: number;
}

interface NotificationData {
  type: string;
  title: string;
  body: string;
  orderId?: string;
  projectId?: string;
  timestamp: string;
}

export function useWebSocket(options: WebSocketHookOptions = {}) {
  const { user } = useAuth();
  const {
    autoConnect = true,
    reconnectAttempts = 5,
    reconnectDelay = 3000
  } = options;

  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const reconnectCountRef = useRef(0);
  
  const [isConnected, setIsConnected] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [notifications, setNotifications] = useState<NotificationData[]>([]);

  const messageHandlers = useRef<Map<string, (data: any) => void>>(new Map());
  const roomSubscriptions = useRef<Set<string>>(new Set());

  const connect = useCallback(() => {
    if (wsRef.current?.readyState === WebSocket.OPEN) return;

    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/ws`;

    try {
      wsRef.current = new WebSocket(wsUrl);

      wsRef.current.onopen = () => {
        console.log('WebSocket connected');
        setIsConnected(true);
        reconnectCountRef.current = 0;

        // Authenticate immediately after connection
        if (user?.id != null) {
          authenticate(String(user.id));
        }
      };

      wsRef.current.onmessage = (event) => {
        try {
          const message: WebSocketMessage = JSON.parse(event.data);
          handleMessage(message);
        } catch (error) {
          console.error('WebSocket message parsing error:', error);
        }
      };

      wsRef.current.onclose = (event) => {
        console.log('WebSocket disconnected:', event.code, event.reason);
        setIsConnected(false);
        setIsAuthenticated(false);
        roomSubscriptions.current.clear();

        // Attempt to reconnect if not manually closed
        if (event.code !== 1000 && reconnectCountRef.current < reconnectAttempts) {
          scheduleReconnect();
        }
      };

      wsRef.current.onerror = (error) => {
        console.error('WebSocket error:', error);
      };

    } catch (error) {
      console.error('WebSocket connection error:', error);
      scheduleReconnect();
    }
  }, [user, reconnectAttempts]);

  const scheduleReconnect = useCallback(() => {
    if (reconnectCountRef.current >= reconnectAttempts) {
      console.log('Max reconnection attempts reached');
      return;
    }

    reconnectCountRef.current++;
    const delay = reconnectDelay * Math.pow(2, reconnectCountRef.current - 1); // Exponential backoff
    
    console.log(`Reconnecting in ${delay}ms (attempt ${reconnectCountRef.current}/${reconnectAttempts})`);
    
    reconnectTimeoutRef.current = setTimeout(() => {
      connect();
    }, delay);
  }, [connect, reconnectAttempts, reconnectDelay]);

  const authenticate = (userId: string) => {
    if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) return;

    wsRef.current.send(JSON.stringify({
      action: 'authenticate',
      auth: { userId }
    }));
  };

  const handleMessage = (message: WebSocketMessage) => {
    switch (message.type) {
      case 'notification':
        if (message.data.status === 'authenticated') {
          setIsAuthenticated(true);
          console.log('WebSocket authenticated');
          
          // Re-join rooms after authentication
          roomSubscriptions.current.forEach(roomId => {
            if (roomId.startsWith('order_')) {
              joinOrderRoom(roomId.replace('order_', ''));
            } else if (roomId.startsWith('project_')) {
              joinProjectRoom(roomId.replace('project_', ''));
            }
          });
        } else if (message.data.error) {
          console.error('WebSocket error:', message.data.error);
        } else if (message.data.type && message.data.title) {
          // Push notification
          setNotifications(prev => [...prev, message.data as NotificationData]);
          
          // Show browser notification if permission granted
          showBrowserNotification(message.data);
        }
        break;

      case 'heartbeat':
        // Keep connection alive
        break;

      default:
        // Delegate to specific handlers
        const handler = messageHandlers.current.get(message.type);
        if (handler) {
          handler(message.data);
        }
    }
  };

  const showBrowserNotification = (data: NotificationData) => {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(data.title, {
        body: data.body,
        icon: '/favicon.ico',
        tag: data.orderId || data.projectId || 'general',
        requireInteraction: true
      });
    }
  };

  const send = useCallback((message: Partial<WebSocketMessage>) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(message));
    } else {
      console.warn('WebSocket not connected, message not sent:', message);
    }
  }, []);

  const joinOrderRoom = useCallback((orderId: string) => {
    const roomId = `order_${orderId}`;
    roomSubscriptions.current.add(roomId);
    
    send({
      action: 'join_order_room',
      orderId
    });
  }, [send]);

  const joinProjectRoom = useCallback((projectId: string) => {
    const roomId = `project_${projectId}`;
    roomSubscriptions.current.add(roomId);
    
    send({
      action: 'join_project_room',
      projectId
    });
  }, [send]);

  const sendMessage = useCallback((orderId: string, content: string) => {
    send({
      action: 'send_message',
      orderId,
      data: { content }
    });
  }, [send]);

  const sendLocationUpdate = useCallback((orderId: string, location: { lat: number; lng: number; address?: string }) => {
    send({
      action: 'location_update',
      orderId,
      data: { location }
    });
  }, [send]);

  const sendCollaborationUpdate = useCallback((projectId: string, operation: string, data: any) => {
    send({
      action: 'collaboration_update',
      projectId,
      data: { operation, data }
    });
  }, [send]);

  const sendTypingIndicator = useCallback((orderId: string, isTyping: boolean) => {
    send({
      action: 'typing',
      orderId,
      data: { isTyping }
    });
  }, [send]);

  const addMessageHandler = useCallback((type: string, handler: (data: any) => void) => {
    messageHandlers.current.set(type, handler);
    
    return () => {
      messageHandlers.current.delete(type);
    };
  }, []);

  const disconnect = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
    }
    
    if (wsRef.current) {
      wsRef.current.close(1000, 'Manual disconnect');
    }
  }, []);

  const clearNotifications = useCallback(() => {
    setNotifications([]);
  }, []);

  const removeNotification = useCallback((index: number) => {
    setNotifications(prev => prev.filter((_, i) => i !== index));
  }, []);

  // Request notification permission on first load
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  // Auto-connect when user is available
  useEffect(() => {
    if (autoConnect && user?.id != null && !isConnected) {
      connect();
    }

    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
    };
  }, [autoConnect, user, isConnected, connect]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      disconnect();
    };
  }, [disconnect]);

  return {
    isConnected,
    isAuthenticated,
    notifications,
    connect,
    disconnect,
    joinOrderRoom,
    joinProjectRoom,
    sendMessage,
    sendLocationUpdate,
    sendCollaborationUpdate,
    sendTypingIndicator,
    addMessageHandler,
    clearNotifications,
    removeNotification
  };
}

// Real-time messaging hook for specific orders
export function useOrderMessaging(orderId: string) {
  const ws = useWebSocket();
  const [messages, setMessages] = useState<any[]>([]);
  const [typingUsers, setTypingUsers] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (ws.isAuthenticated && orderId) {
      ws.joinOrderRoom(orderId);
    }
  }, [ws.isAuthenticated, orderId, ws.joinOrderRoom]);

  useEffect(() => {
    const removeMessageHandler = ws.addMessageHandler('message', (data) => {
      if (data.orderId === orderId) {
        setMessages(prev => [...prev, data]);
      }
    });

    const removeTypingHandler = ws.addMessageHandler('typing', (data) => {
      if (data.orderId === orderId) {
        setTypingUsers(prev => {
          const newSet = new Set(prev);
          if (data.isTyping) {
            newSet.add(data.userId);
          } else {
            newSet.delete(data.userId);
          }
          return newSet;
        });

        // Clear typing indicator after timeout
        setTimeout(() => {
          setTypingUsers(prev => {
            const newSet = new Set(prev);
            newSet.delete(data.userId);
            return newSet;
          });
        }, 3000);
      }
    });

    return () => {
      removeMessageHandler();
      removeTypingHandler();
    };
  }, [ws.addMessageHandler, orderId]);

  const sendMessage = (content: string) => {
    ws.sendMessage(orderId, content);
  };

  const setTyping = (isTyping: boolean) => {
    ws.sendTypingIndicator(orderId, isTyping);
  };

  return {
    messages,
    typingUsers: Array.from(typingUsers),
    sendMessage,
    setTyping,
    isConnected: ws.isConnected
  };
}

// Real-time collaboration hook for project planning
export function useProjectCollaboration(projectId: string) {
  const ws = useWebSocket();
  const [collaborators, setCollaborators] = useState<Set<string>>(new Set());
  const [updates, setUpdates] = useState<any[]>([]);

  useEffect(() => {
    if (ws.isAuthenticated && projectId) {
      ws.joinProjectRoom(projectId);
    }
  }, [ws.isAuthenticated, projectId, ws.joinProjectRoom]);

  useEffect(() => {
    const removeHandler = ws.addMessageHandler('collaboration_update', (data) => {
      if (data.projectId === projectId) {
        setUpdates(prev => [...prev, data]);
        setCollaborators(prev => new Set([...Array.from(prev), data.userId]));
      }
    });

    return removeHandler;
  }, [ws.addMessageHandler, projectId]);

  const sendUpdate = (operation: string, data: any) => {
    ws.sendCollaborationUpdate(projectId, operation, data);
  };

  return {
    collaborators: Array.from(collaborators),
    updates,
    sendUpdate,
    isConnected: ws.isConnected
  };
}