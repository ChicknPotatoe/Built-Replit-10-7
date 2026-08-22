import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { WifiOff, Wifi, Download, RefreshCw, CheckCircle, AlertCircle, Cloud } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

interface OfflineModeProps {
  className?: string;
}

interface OfflineData {
  orders: any[];
  messages: any[];
  builders: any[];
  portfolioItems: any[];
  lastSynced: string;
}

export function OfflineMode({ className }: OfflineModeProps) {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [offlineData, setOfflineData] = useState<OfflineData | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [showOfflinePrompt, setShowOfflinePrompt] = useState(false);

  // Monitor online/offline status
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      // Auto-sync when coming back online
      syncOfflineData();
    };

    const handleOffline = () => {
      setIsOnline(false);
      setShowOfflinePrompt(true);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Load cached offline data
  useEffect(() => {
    loadOfflineData();
  }, []);

  const loadOfflineData = async () => {
    try {
      const cached = localStorage.getItem('builtin-offline-data');
      if (cached) {
        setOfflineData(JSON.parse(cached));
      }
    } catch (error) {
      console.error('Error loading offline data:', error);
    }
  };

  const saveOfflineData = async (data: OfflineData) => {
    try {
      localStorage.setItem('builtin-offline-data', JSON.stringify(data));
      setOfflineData(data);
    } catch (error) {
      console.error('Error saving offline data:', error);
    }
  };

  const syncOfflineData = async () => {
    if (!isOnline) return;
    
    setIsSyncing(true);
    
    try {
      // Fetch essential data for offline use
      const [ordersRes, messagesRes, buildersRes, portfolioRes] = await Promise.all([
        fetch('/api/orders').catch(() => ({ json: () => [] })),
        fetch('/api/messages/recent').catch(() => ({ json: () => [] })),
        fetch('/api/builders').catch(() => ({ json: () => [] })),
        fetch('/api/portfolio').catch(() => ({ json: () => [] }))
      ]);

      const syncedData: OfflineData = {
        orders: await ordersRes.json(),
        messages: await messagesRes.json(), 
        builders: await buildersRes.json(),
        portfolioItems: await portfolioRes.json(),
        lastSynced: new Date().toISOString()
      };

      await saveOfflineData(syncedData);
      
      // Also cache in service worker if available
      if ('serviceWorker' in navigator && 'caches' in window) {
        const cache = await caches.open('builtin-offline-v1');
        await cache.put('/api/offline-data', 
          new Response(JSON.stringify(syncedData), {
            headers: { 'Content-Type': 'application/json' }
          })
        );
      }
    } catch (error) {
      console.error('Error syncing offline data:', error);
    } finally {
      setIsSyncing(false);
    }
  };

  const downloadOfflineData = () => {
    syncOfflineData();
  };

  const clearOfflineData = () => {
    localStorage.removeItem('builtin-offline-data');
    setOfflineData(null);
  };

  const getDataSize = () => {
    if (!offlineData) return '0 KB';
    
    const dataString = JSON.stringify(offlineData);
    const sizeKB = Math.round(dataString.length / 1024);
    
    if (sizeKB > 1024) {
      return `${(sizeKB / 1024).toFixed(1)} MB`;
    }
    return `${sizeKB} KB`;
  };

  const getOfflineStats = () => {
    if (!offlineData) return null;
    
    return {
      orders: offlineData.orders.length,
      messages: offlineData.messages.length,
      builders: offlineData.builders.length,
      portfolioItems: offlineData.portfolioItems.length,
      lastSynced: offlineData.lastSynced
    };
  };

  return (
    <>
      {/* Connection Status Indicator */}
      <div className={`fixed top-4 left-4 z-50 ${className}`}>
        <Badge 
          variant={isOnline ? "default" : "destructive"}
          className={`flex items-center gap-1 ${
            isOnline 
              ? 'bg-green-50 text-green-700 border-green-300' 
              : 'bg-red-50 text-red-700 border-red-300'
          }`}
        >
          {isOnline ? (
            <>
              <Wifi className="h-3 w-3" />
              Online
            </>
          ) : (
            <>
              <WifiOff className="h-3 w-3" />
              Offline
            </>
          )}
        </Badge>
      </div>

      {/* Offline Mode Prompt */}
      {showOfflinePrompt && !isOnline && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="max-w-md w-full p-6">
            <div className="text-center">
              <div className="p-3 bg-red-100 rounded-full w-fit mx-auto mb-4">
                <WifiOff className="h-8 w-8 text-red-600" />
              </div>
              
              <h2 className="text-xl font-semibold text-gray-900 mb-2">
                You're Offline
              </h2>
              <p className="text-gray-600 mb-6">
                Don't worry! You can still view your orders, messages, and browse builders using cached data.
              </p>

              <div className="space-y-3">
                <Button
                  onClick={() => setShowOfflinePrompt(false)}
                  className="w-full"
                  data-testid="button-continue-offline"
                >
                  Continue Offline
                </Button>
                
                {offlineData && (
                  <div className="text-sm text-gray-500">
                    Last synced: {new Date(offlineData.lastSynced).toLocaleString()}
                  </div>
                )}
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Offline Data Management */}
      <Card className={`p-4 ${className}`}>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-full ${
              isOnline ? 'bg-blue-100' : 'bg-gray-100'
            }`}>
              <Cloud className={`h-5 w-5 ${
                isOnline ? 'text-blue-600' : 'text-gray-600'
              }`} />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Offline Mode</h3>
              <p className="text-sm text-gray-600">
                {isOnline ? 'Sync data for offline access' : 'Using cached data'}
              </p>
            </div>
          </div>
          
          <Badge 
            variant={isOnline ? "default" : "secondary"}
            className={isOnline ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}
          >
            {isOnline ? 'Connected' : 'Offline'}
          </Badge>
        </div>

        {/* Offline Stats */}
        {offlineData && (
          <div className="bg-gray-50 rounded-lg p-4 mb-4">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-600">Orders:</span>
                <span className="font-medium ml-2">{getOfflineStats()?.orders || 0}</span>
              </div>
              <div>
                <span className="text-gray-600">Messages:</span>
                <span className="font-medium ml-2">{getOfflineStats()?.messages || 0}</span>
              </div>
              <div>
                <span className="text-gray-600">Builders:</span>
                <span className="font-medium ml-2">{getOfflineStats()?.builders || 0}</span>
              </div>
              <div>
                <span className="text-gray-600">Portfolio:</span>
                <span className="font-medium ml-2">{getOfflineStats()?.portfolioItems || 0}</span>
              </div>
            </div>
            
            <div className="flex items-center justify-between mt-3 pt-3 border-t">
              <div className="text-xs text-gray-500">
                Data size: {getDataSize()}
              </div>
              {offlineData.lastSynced && (
                <div className="text-xs text-gray-500">
                  Synced: {new Date(offlineData.lastSynced).toLocaleDateString()}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-2">
          {isOnline && (
            <Button
              onClick={downloadOfflineData}
              disabled={isSyncing}
              variant="outline"
              className="flex-1"
              data-testid="button-sync-offline"
            >
              {isSyncing ? (
                <>
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  Syncing...
                </>
              ) : (
                <>
                  <Download className="h-4 w-4 mr-2" />
                  Sync Data
                </>
              )}
            </Button>
          )}
          
          {offlineData && (
            <Button
              onClick={clearOfflineData}
              variant="ghost"
              size="sm"
              className="text-red-600 hover:text-red-700 hover:bg-red-50"
              data-testid="button-clear-offline"
            >
              Clear Cache
            </Button>
          )}
        </div>

        {/* Offline Capabilities */}
        <div className="mt-4 pt-4 border-t">
          <h4 className="font-medium text-gray-900 mb-2">Available Offline:</h4>
          <div className="space-y-2 text-sm">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <span>View your orders and order history</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <span>Read messages and conversations</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <span>Browse builder profiles and portfolios</span>
            </div>
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-orange-600" />
              <span>Limited: New orders and messages require connection</span>
            </div>
          </div>
        </div>
      </Card>
    </>
  );
}

// Hook for offline-aware data fetching
export function useOfflineQuery(queryKey: string[], queryFn: () => Promise<any>) {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return useQuery({
    queryKey,
    queryFn: async () => {
      if (!isOnline) {
        // Try to get cached data first
        try {
          const cached = localStorage.getItem(`builtin-cache-${queryKey.join('-')}`);
          if (cached) {
            return JSON.parse(cached);
          }
        } catch (error) {
          console.error('Error loading cached data:', error);
        }
      }
      
      // Fetch fresh data
      const data = await queryFn();
      
      // Cache the result for offline use
      try {
        localStorage.setItem(`builtin-cache-${queryKey.join('-')}`, JSON.stringify(data));
      } catch (error) {
        console.error('Error caching data:', error);
      }
      
      return data;
    },
    staleTime: isOnline ? 5 * 60 * 1000 : Infinity, // 5 minutes when online, never stale when offline
    retry: isOnline ? 3 : 0, // Don't retry when offline
  });
}