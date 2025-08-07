import { useWebSocket } from "@/lib/websocket";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Bell, X, MessageCircle, MapPin, Users, Wrench } from "lucide-react";
import { useState } from "react";
import { formatDistanceToNow } from "date-fns";

interface NotificationCenterProps {
  className?: string;
}

export function NotificationCenter({ className }: NotificationCenterProps) {
  const { notifications, removeNotification, clearNotifications } = useWebSocket();
  const [isOpen, setIsOpen] = useState(false);

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'new_message':
        return <MessageCircle className="h-4 w-4 text-blue-600" />;
      case 'location_update':
        return <MapPin className="h-4 w-4 text-green-600" />;
      case 'order_update':
        return <Wrench className="h-4 w-4 text-orange-600" />;
      case 'collaboration_update':
        return <Users className="h-4 w-4 text-purple-600" />;
      default:
        return <Bell className="h-4 w-4 text-gray-600" />;
    }
  };

  const getNotificationColor = (type: string) => {
    switch (type) {
      case 'new_message':
        return 'bg-blue-50 border-blue-200';
      case 'location_update':
        return 'bg-green-50 border-green-200';
      case 'order_update':
        return 'bg-orange-50 border-orange-200';
      case 'collaboration_update':
        return 'bg-purple-50 border-purple-200';
      default:
        return 'bg-gray-50 border-gray-200';
    }
  };

  return (
    <div className={`relative ${className}`}>
      {/* Notification Bell Button */}
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setIsOpen(!isOpen)}
        className="relative"
        data-testid="button-notifications"
      >
        <Bell className="h-5 w-5" />
        {notifications.length > 0 && (
          <Badge 
            variant="destructive" 
            className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center text-xs p-0"
          >
            {notifications.length > 99 ? '99+' : notifications.length}
          </Badge>
        )}
      </Button>

      {/* Notification Dropdown */}
      {isOpen && (
        <div className="absolute right-0 top-full mt-2 w-96 bg-white rounded-lg shadow-lg border z-50">
          <div className="p-4 border-b">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-gray-900">Notifications</h3>
              <div className="flex items-center gap-2">
                {notifications.length > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={clearNotifications}
                    className="text-xs"
                    data-testid="button-clear-notifications"
                  >
                    Clear all
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsOpen(false)}
                  data-testid="button-close-notifications"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>

          <div className="max-h-96 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="p-8 text-center text-gray-500">
                <Bell className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <p>No new notifications</p>
              </div>
            ) : (
              <div className="divide-y">
                {notifications.map((notification, index) => (
                  <Card
                    key={index}
                    className={`m-2 p-3 ${getNotificationColor(notification.type)}`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex-shrink-0 mt-0.5">
                        {getNotificationIcon(notification.type)}
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between">
                          <div>
                            <p className="font-medium text-gray-900 text-sm">
                              {notification.title}
                            </p>
                            <p className="text-gray-700 text-sm mt-1">
                              {notification.body}
                            </p>
                            <p className="text-gray-500 text-xs mt-2">
                              {formatDistanceToNow(new Date(notification.timestamp), { addSuffix: true })}
                            </p>
                          </div>
                          
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeNotification(index)}
                            className="p-1 h-auto ml-2 flex-shrink-0"
                            data-testid={`button-remove-notification-${index}`}
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </div>

                        {(notification.orderId || notification.projectId) && (
                          <div className="mt-2 flex gap-2">
                            {notification.orderId && (
                              <Button
                                variant="outline"
                                size="sm"
                                className="text-xs py-1 px-2 h-auto"
                                onClick={() => {
                                  window.location.href = `/orders/${notification.orderId}`;
                                  setIsOpen(false);
                                }}
                                data-testid="button-view-order"
                              >
                                View Order
                              </Button>
                            )}
                            {notification.projectId && (
                              <Button
                                variant="outline"
                                size="sm"
                                className="text-xs py-1 px-2 h-auto"
                                onClick={() => {
                                  window.location.href = `/projects/${notification.projectId}`;
                                  setIsOpen(false);
                                }}
                                data-testid="button-view-project"
                              >
                                View Project
                              </Button>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>

          {notifications.length > 5 && (
            <div className="p-3 border-t bg-gray-50 text-center">
              <Button
                variant="ghost"
                size="sm"
                className="text-xs"
                onClick={clearNotifications}
                data-testid="button-clear-all-notifications"
              >
                Clear all {notifications.length} notifications
              </Button>
            </div>
          )}
        </div>
      )}

      {/* Overlay to close dropdown */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-40" 
          onClick={() => setIsOpen(false)}
        />
      )}
    </div>
  );
}