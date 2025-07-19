import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { 
  Clock, 
  DollarSign, 
  CheckCircle, 
  Hammer, 
  Package, 
  MessageSquare,
  User,
  Wrench,
  AlertCircle,
  Star
} from "lucide-react";

interface OrderTimelineProps {
  orders: any[];
}

const getStatusInfo = (status: string) => {
  switch (status) {
    case 'pending':
      return {
        label: 'Awaiting Builder Response',
        icon: Clock,
        color: 'bg-yellow-100 text-yellow-800 border-yellow-200',
        actionOn: 'builder' as const,
        description: 'Waiting for builders to respond to your request'
      };
    case 'quoted':
      return {
        label: 'Review Quote',
        icon: DollarSign,
        color: 'bg-blue-100 text-blue-800 border-blue-200',
        actionOn: 'buyer' as const,
        description: 'Builder has provided a quote for review'
      };
    case 'accepted':
      return {
        label: 'Payment & Design',
        icon: CheckCircle,
        color: 'bg-green-100 text-green-800 border-green-200',
        actionOn: 'buyer' as const,
        description: 'Complete payment and finalize design details'
      };
    case 'in_progress':
      return {
        label: 'Building In Progress',
        icon: Hammer,
        color: 'bg-purple-100 text-purple-800 border-purple-200',
        actionOn: 'builder' as const,
        description: 'Builder is working on your furniture'
      };
    case 'completed':
      return {
        label: 'Ready for Pickup',
        icon: Package,
        color: 'bg-emerald-100 text-emerald-800 border-emerald-200',
        actionOn: 'buyer' as const,
        description: 'Furniture is complete and ready'
      };
    case 'delivered':
      return {
        label: 'Leave Review',
        icon: Star,
        color: 'bg-indigo-100 text-indigo-800 border-indigo-200',
        actionOn: 'buyer' as const,
        description: 'Share your experience with the builder'
      };
    case 'cancelled':
      return {
        label: 'Cancelled',
        icon: AlertCircle,
        color: 'bg-red-100 text-red-800 border-red-200',
        actionOn: 'none' as const,
        description: 'Order was cancelled'
      };
    default:
      return {
        label: 'Unknown Status',
        icon: Clock,
        color: 'bg-gray-100 text-gray-800 border-gray-200',
        actionOn: 'none' as const,
        description: 'Status unknown'
      };
  }
};

const getActionOnIcon = (actionOn: 'buyer' | 'builder' | 'none') => {
  switch (actionOn) {
    case 'buyer':
      return <User className="h-3 w-3" />;
    case 'builder':
      return <Wrench className="h-3 w-3" />;
    default:
      return null;
  }
};

export function OrderTimeline({ orders }: OrderTimelineProps) {
  // Group orders by status and count them
  const statusCounts = orders.reduce((acc, order) => {
    acc[order.status] = (acc[order.status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  // Get unique statuses present in orders
  const presentStatuses = Object.keys(statusCounts);
  
  // Define all possible statuses in workflow order
  const allStatuses = ['pending', 'quoted', 'accepted', 'in_progress', 'completed', 'delivered'];
  
  // Filter to only show statuses that have orders
  const statusesToShow = allStatuses.filter(status => presentStatuses.includes(status));
  
  if (statusesToShow.length === 0) {
    return null;
  }

  return (
    <div className="mb-8">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-neutral mb-2">Order Pipeline</h3>
        <p className="text-sm text-neutral-light">Track where your orders are in the process</p>
      </div>
      
      <ScrollArea className="w-full whitespace-nowrap">
        <div className="flex space-x-4 pb-4">
          {statusesToShow.map((status) => {
            const info = getStatusInfo(status);
            const count = statusCounts[status];
            const Icon = info.icon;
            const ActionIcon = getActionOnIcon(info.actionOn);
            
            return (
              <Card key={status} className={`flex-shrink-0 w-64 border ${info.color.includes('border') ? '' : 'border-gray-200'}`}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center space-x-2">
                      <div className={`p-2 rounded-lg ${info.color}`}>
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="flex items-center space-x-1">
                        <Badge variant="secondary" className="text-xs">
                          {count}
                        </Badge>
                        {ActionIcon && (
                          <div className="flex items-center space-x-1 text-xs text-neutral-light">
                            {ActionIcon}
                            <span className="text-xs">
                              {info.actionOn === 'buyer' ? 'Your action' : 'Builder action'}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <h4 className="font-medium text-neutral mb-1">{info.label}</h4>
                  <p className="text-xs text-neutral-light leading-relaxed">
                    {info.description}
                  </p>
                  
                  {info.actionOn === 'buyer' && (
                    <div className="mt-3 pt-2 border-t border-gray-100">
                      <div className="flex items-center space-x-1 text-xs text-primary">
                        <MessageSquare className="h-3 w-3" />
                        <span>Action needed</span>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>
    </div>
  );
}