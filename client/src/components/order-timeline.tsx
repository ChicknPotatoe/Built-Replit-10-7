import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  CheckCircle, Clock, Package, User, DollarSign, 
  Calendar, AlertCircle, PlayCircle, PauseCircle 
} from "lucide-react";

interface Order {
  id: string | number;
  title: string;
  status?: string | null;
  budget?: number | string | null;
  finalPrice?: number | string | null;
  createdAt?: string | Date | null;
  targetCompletion?: string | Date | null;
  builderName?: string | null;
  description?: string | null;
}

interface OrderTimelineProps {
  orders: Order[];
}

export function OrderTimeline({ orders }: OrderTimelineProps) {
  const getStatusIcon = (status?: string | null) => {
    switch (status?.toLowerCase()) {
      case "completed":
        return <CheckCircle className="h-5 w-5 text-green-600" />;
      case "in_progress":
        return <PlayCircle className="h-5 w-5 text-blue-600" />;
      case "pending":
        return <Clock className="h-5 w-5 text-yellow-600" />;
      case "paused":
        return <PauseCircle className="h-5 w-5 text-orange-600" />;
      case "cancelled":
        return <AlertCircle className="h-5 w-5 text-red-600" />;
      default:
        return <Package className="h-5 w-5 text-gray-400" />;
    }
  };

  const getStatusColor = (status?: string | null) => {
    switch (status?.toLowerCase()) {
      case "completed":
        return "bg-green-100 text-green-800 border-green-200";
      case "in_progress":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "pending":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "paused":
        return "bg-orange-100 text-orange-800 border-orange-200";
      case "cancelled":
        return "bg-red-100 text-red-800 border-red-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const formatDate = (dateString?: string | Date | null) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatCurrency = (amount?: string | number | null) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(Number(amount ?? 0));
  };

  if (orders.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        <Package className="h-12 w-12 mx-auto mb-4 text-gray-300" />
        <p>No orders found</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {orders.map((order, index) => (
        <div key={order.id} className="relative">
          {/* Timeline Line */}
          {index < orders.length - 1 && (
            <div className="absolute left-6 top-16 w-0.5 h-20 bg-gray-200" />
          )}
          
          {/* Timeline Item */}
          <div className="flex items-start space-x-4">
            {/* Timeline Icon */}
            <div className="flex-shrink-0 w-12 h-12 rounded-full bg-white border-2 border-gray-200 flex items-center justify-center shadow-sm">
              {getStatusIcon(order.status)}
            </div>
            
            {/* Timeline Content */}
            <Card className="flex-1 shadow-sm hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <h3 className="font-semibold text-lg text-gray-900 mb-1">
                      {order.title}
                    </h3>
                    <div className="flex items-center gap-3">
                      <Badge 
                        className={`${getStatusColor(order.status)} font-medium`}
                        data-testid={`timeline-status-${order.id}`}
                      >
                        {order.status?.replace("_", " ").toUpperCase()}
                      </Badge>
                      <span className="text-sm text-gray-500">
                        Order #{order.id}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold text-green-600">
                      {formatCurrency(order.finalPrice || order.budget)}
                    </div>
                    {order.finalPrice && order.finalPrice !== order.budget && (
                      <div className="text-sm text-gray-500 line-through">
                        Budget: {formatCurrency(order.budget)}
                      </div>
                    )}
                  </div>
                </div>

                {/* Order Details Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-gray-400" />
                    <div>
                      <p className="text-xs text-gray-500">Created</p>
                      <p className="text-sm font-medium">
                        {formatDate(order.createdAt)}
                      </p>
                    </div>
                  </div>
                  
                  {order.builderName && (
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4 text-gray-400" />
                      <div>
                        <p className="text-xs text-gray-500">Builder</p>
                        <p className="text-sm font-medium">{order.builderName}</p>
                      </div>
                    </div>
                  )}
                  
                  {order.targetCompletion && (
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-gray-400" />
                      <div>
                        <p className="text-xs text-gray-500">Target Date</p>
                        <p className="text-sm font-medium">
                          {formatDate(order.targetCompletion)}
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Order Description */}
                {order.description && (
                  <>
                    <Separator className="my-4" />
                    <div>
                      <p className="text-sm text-gray-700 leading-relaxed">
                        {order.description}
                      </p>
                    </div>
                  </>
                )}

                {/* Order Progress Indicator */}
                <div className="mt-4 pt-4 border-t border-gray-100">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">
                      Status: {order.status?.replace("_", " ")}
                    </span>
                    <div className="flex items-center gap-1">
                      <DollarSign className="h-4 w-4 text-gray-400" />
                      <span className="text-gray-600">
                        {order.finalPrice ? "Final" : "Estimated"} Price: {formatCurrency(order.finalPrice || order.budget)}
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      ))}
    </div>
  );
}