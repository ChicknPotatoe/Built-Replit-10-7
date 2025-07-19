import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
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
  Star,
  Camera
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
  // Group orders by status
  const ordersByStatus = orders.reduce((acc, order) => {
    if (!acc[order.status]) {
      acc[order.status] = [];
    }
    acc[order.status].push(order);
    return acc;
  }, {} as Record<string, any[]>);

  // Get unique statuses present in orders
  const presentStatuses = Object.keys(ordersByStatus);
  
  // Define all possible statuses in workflow order
  const allStatuses = ['pending', 'quoted', 'accepted', 'in_progress', 'completed', 'delivered'];
  
  // Filter to only show statuses that have orders
  const statusesToShow = allStatuses.filter(status => presentStatuses.includes(status));
  
  if (statusesToShow.length === 0) {
    return null;
  }

  return (
    <div className="mb-8">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-neutral mb-2">Order Pipeline</h3>
        <p className="text-sm text-neutral-light">Track where your orders are in the process</p>
      </div>
      
      <div className="space-y-6">
        {statusesToShow.map((status, index) => {
          const info = getStatusInfo(status);
          const ordersInStatus = ordersByStatus[status];
          const Icon = info.icon;
          const ActionIcon = getActionOnIcon(info.actionOn);
          const isLast = index === statusesToShow.length - 1;
          
          return (
            <div key={status} className="relative">
              {/* Timeline connector line */}
              {!isLast && (
                <div className="absolute left-6 top-16 w-0.5 h-16 bg-gray-200"></div>
              )}
              
              <div className="flex items-start space-x-4">
                {/* Status icon */}
                <div className={`p-3 rounded-full ${info.color} flex-shrink-0`}>
                  <Icon className="h-5 w-5" />
                </div>
                
                {/* Status content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-3 mb-2">
                    <h4 className="text-lg font-semibold text-neutral">{info.label}</h4>
                    <Badge variant="secondary" className="text-sm">
                      {ordersInStatus.length}
                    </Badge>
                    {ActionIcon && (
                      <div className="flex items-center space-x-1 text-sm text-neutral-light">
                        {ActionIcon}
                        <span>
                          {info.actionOn === 'buyer' ? 'Your action needed' : 'Builder working'}
                        </span>
                      </div>
                    )}
                  </div>
                  
                  <p className="text-sm text-neutral-light mb-4">{info.description}</p>
                  
                  {/* Orders in this status */}
                  <div className="space-y-3">
                    {ordersInStatus.map((order) => (
                      <Card key={order.id} className="bg-white border-gray-200 hover:shadow-md transition-shadow">
                        <CardContent className="p-4">
                          <div className="flex space-x-4">
                            {/* Order Image */}
                            <div className="flex-shrink-0">
                              {order.imageUrls && order.imageUrls.length > 0 ? (
                                <img 
                                  src={order.imageUrls[0]} 
                                  alt={order.title}
                                  className="w-16 h-16 rounded-lg object-cover bg-gray-100"
                                />
                              ) : (
                                <div className="w-16 h-16 rounded-lg bg-gray-100 flex items-center justify-center">
                                  <Camera className="h-6 w-6 text-gray-400" />
                                </div>
                              )}
                            </div>
                            
                            {/* Order Content */}
                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between">
                                <div className="flex-1">
                                  <h5 className="font-semibold text-neutral mb-1">{order.title}</h5>
                                  
                                  {/* Builder Info with Avatar */}
                                  <div className="flex items-center space-x-2 mb-2">
                                    <Avatar className="h-6 w-6">
                                      <AvatarImage src={`https://api.dicebear.com/7.x/initials/svg?seed=${order.builder?.businessName || 'Builder'}`} />
                                      <AvatarFallback className="text-xs">
                                        {order.builder?.businessName?.[0] || 'B'}
                                      </AvatarFallback>
                                    </Avatar>
                                    <span className="text-sm text-neutral-light">
                                      {order.builder?.businessName || "No builder assigned"}
                                    </span>
                                  </div>
                                  
                                  {/* Price Info */}
                                  <div className="flex items-center space-x-3 text-sm text-neutral-light">
                                    <span>Budget: ${order.budget}</span>
                                    {order.quotedPrice && (
                                      <>
                                        <span>•</span>
                                        <span className="text-primary font-medium">Quote: ${order.quotedPrice}</span>
                                      </>
                                    )}
                                  </div>
                                </div>
                                
                                {info.actionOn === 'buyer' && (
                                  <div className="flex items-center space-x-1 text-xs text-primary bg-primary/10 px-2 py-1 rounded-full">
                                    <MessageSquare className="h-3 w-3" />
                                    <span>Action needed</span>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}