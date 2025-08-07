import { useWebSocket } from "@/lib/websocket";
import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MapPin, Clock, User, Package, Wrench, CheckCircle, AlertCircle } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface LiveOrderTrackingProps {
  orderId: string;
  className?: string;
}

interface OrderUpdate {
  id: string;
  type: 'status_change' | 'location_update' | 'milestone' | 'message';
  title: string;
  description: string;
  timestamp: string;
  location?: {
    lat: number;
    lng: number;
    address?: string;
  };
  status?: string;
  builderId?: string;
  builderName?: string;
}

interface LiveLocationUpdate {
  builderId: string;
  location: {
    lat: number;
    lng: number;
    address?: string;
  };
  timestamp: string;
}

export function LiveOrderTracking({ orderId, className }: LiveOrderTrackingProps) {
  const ws = useWebSocket();
  const [orderUpdates, setOrderUpdates] = useState<OrderUpdate[]>([]);
  const [builderLocation, setBuilderLocation] = useState<LiveLocationUpdate | null>(null);
  const [isTrackingLocation, setIsTrackingLocation] = useState(false);

  // Join order room for real-time updates
  useEffect(() => {
    if (ws.isAuthenticated && orderId) {
      ws.joinOrderRoom(orderId);
    }
  }, [ws.isAuthenticated, orderId, ws.joinOrderRoom]);

  // Handle real-time order updates
  useEffect(() => {
    const removeOrderUpdateHandler = ws.addMessageHandler('order_update', (data) => {
      if (data.orderId === orderId) {
        const update: OrderUpdate = {
          id: Date.now().toString(),
          type: data.update.type || 'status_change',
          title: data.update.title,
          description: data.update.description,
          timestamp: data.timestamp,
          status: data.update.status
        };
        
        setOrderUpdates(prev => [update, ...prev]);
      }
    });

    const removeLocationHandler = ws.addMessageHandler('location_update', (data) => {
      if (data.orderId === orderId) {
        setBuilderLocation({
          builderId: data.builderId,
          location: data.location,
          timestamp: data.timestamp
        });
      }
    });

    return () => {
      removeOrderUpdateHandler();
      removeLocationHandler();
    };
  }, [ws.addMessageHandler, orderId]);

  const getUpdateIcon = (type: string, status?: string) => {
    switch (type) {
      case 'location_update':
        return <MapPin className="h-4 w-4 text-blue-600" />;
      case 'milestone':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'status_change':
        if (status === 'completed') {
          return <CheckCircle className="h-4 w-4 text-green-600" />;
        } else if (status === 'in_progress') {
          return <Wrench className="h-4 w-4 text-orange-600" />;
        } else if (status === 'delayed') {
          return <AlertCircle className="h-4 w-4 text-red-600" />;
        }
        return <Package className="h-4 w-4 text-gray-600" />;
      case 'message':
        return <User className="h-4 w-4 text-purple-600" />;
      default:
        return <Clock className="h-4 w-4 text-gray-600" />;
    }
  };

  const getUpdateColor = (type: string, status?: string) => {
    switch (type) {
      case 'location_update':
        return 'border-l-blue-500';
      case 'milestone':
        return 'border-l-green-500';
      case 'status_change':
        if (status === 'completed') return 'border-l-green-500';
        if (status === 'in_progress') return 'border-l-orange-500';
        if (status === 'delayed') return 'border-l-red-500';
        return 'border-l-gray-500';
      case 'message':
        return 'border-l-purple-500';
      default:
        return 'border-l-gray-500';
    }
  };

  const requestLocationUpdates = () => {
    setIsTrackingLocation(true);
    // In a real app, this would send a request to the builder to enable location sharing
    // For now, we'll just show the tracking state
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Live Builder Location */}
      {builderLocation && (
        <Card className="p-4 bg-blue-50 border-blue-200">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-full">
              <MapPin className="h-5 w-5 text-blue-600" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-blue-900">Builder Location</h3>
              <p className="text-blue-700 text-sm">
                {builderLocation.location.address || 
                 `${builderLocation.location.lat.toFixed(4)}, ${builderLocation.location.lng.toFixed(4)}`}
              </p>
              <p className="text-blue-600 text-xs">
                Last updated {formatDistanceToNow(new Date(builderLocation.timestamp), { addSuffix: true })}
              </p>
            </div>
            <Badge variant="secondary" className="bg-blue-100 text-blue-800">
              Live
            </Badge>
          </div>
        </Card>
      )}

      {/* Location Tracking Toggle */}
      {!builderLocation && (
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-gray-900">Live Location Tracking</h3>
              <p className="text-gray-600 text-sm">
                Get real-time updates on your builder's location
              </p>
            </div>
            <Button
              variant={isTrackingLocation ? "default" : "outline"}
              onClick={requestLocationUpdates}
              disabled={isTrackingLocation}
              data-testid="button-request-location"
            >
              {isTrackingLocation ? (
                <>
                  <Clock className="h-4 w-4 mr-2 animate-spin" />
                  Requesting...
                </>
              ) : (
                <>
                  <MapPin className="h-4 w-4 mr-2" />
                  Enable Tracking
                </>
              )}
            </Button>
          </div>
        </Card>
      )}

      {/* Real-time Updates Timeline */}
      <Card className="p-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-gray-900">Live Order Updates</h3>
          <div className="flex items-center gap-2">
            {ws.isConnected ? (
              <Badge variant="default" className="bg-green-100 text-green-800">
                <div className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse"></div>
                Live
              </Badge>
            ) : (
              <Badge variant="secondary" className="bg-gray-100 text-gray-800">
                Offline
              </Badge>
            )}
          </div>
        </div>

        <div className="space-y-4">
          {orderUpdates.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Clock className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p>No recent updates</p>
              <p className="text-sm">Updates will appear here in real-time</p>
            </div>
          ) : (
            <div className="relative">
              {/* Timeline line */}
              <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-gray-200"></div>
              
              {orderUpdates.map((update, index) => (
                <div key={update.id} className="relative flex items-start gap-4 pb-6">
                  {/* Timeline dot */}
                  <div className="relative z-10 flex items-center justify-center w-12 h-12 bg-white border-2 border-gray-200 rounded-full">
                    {getUpdateIcon(update.type, update.status)}
                  </div>
                  
                  {/* Update content */}
                  <div className={`flex-1 bg-white border-l-4 ${getUpdateColor(update.type, update.status)} pl-4 pr-4 py-3 rounded-r-lg shadow-sm`}>
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium text-gray-900">{update.title}</h4>
                      <span className="text-xs text-gray-500">
                        {formatDistanceToNow(new Date(update.timestamp), { addSuffix: true })}
                      </span>
                    </div>
                    <p className="text-gray-700 text-sm">{update.description}</p>
                    
                    {update.location && (
                      <div className="mt-2 p-2 bg-gray-50 rounded text-xs text-gray-600">
                        📍 {update.location.address || `${update.location.lat}, ${update.location.lng}`}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </Card>

      {/* Connection Status */}
      <div className="text-center text-xs text-gray-500">
        {ws.isConnected ? (
          <span className="flex items-center justify-center gap-1">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            Connected - Updates in real-time
          </span>
        ) : (
          <span className="flex items-center justify-center gap-1">
            <div className="w-2 h-2 bg-red-500 rounded-full"></div>
            Disconnected - Updates may be delayed
          </span>
        )}
      </div>
    </div>
  );
}