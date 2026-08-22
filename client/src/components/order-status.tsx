import { Badge } from "@/components/ui/badge";
import { CheckCircle, Clock, Truck, Package, Star, AlertCircle } from "lucide-react";

interface OrderStatusProps {
  status: string;
  createdAt: string;
  estimatedCompletion?: string;
  actualCompletion?: string;
}

export function OrderStatus({ status, createdAt, estimatedCompletion, actualCompletion }: OrderStatusProps) {
  const statusSteps = [
    {
      key: 'pending',
      label: 'Order Placed',
      description: 'Your request has been submitted',
      icon: Package,
      date: createdAt
    },
    {
      key: 'quoted',
      label: 'Quote Received',
      description: 'Builder has provided a quote',
      icon: Clock,
      date: null
    },
    {
      key: 'accepted',
      label: 'Order Accepted',
      description: 'Quote accepted, materials being ordered',
      icon: CheckCircle,
      date: null
    },
    {
      key: 'in_progress',
      label: 'In Progress',
      description: 'Builder is working on your project',
      icon: Clock,
      date: null
    },
    {
      key: 'completed',
      label: 'Completed',
      description: 'Project finished and ready for delivery',
      icon: Truck,
      date: actualCompletion
    }
  ];

  const getStatusIndex = (currentStatus: string) => {
    const statusOrder = ['pending', 'quoted', 'accepted', 'in_progress', 'completed'];
    return statusOrder.indexOf(currentStatus);
  };

  const currentStatusIndex = getStatusIndex(status);

  return (
    <div className="space-y-6">
      {statusSteps.map((step, index) => {
        const isCompleted = index <= currentStatusIndex;
        const isCurrent = index === currentStatusIndex;
        const IconComponent = step.icon;

        return (
          <div key={step.key} className="flex items-start space-x-4">
            <div className={`
              flex items-center justify-center w-10 h-10 rounded-full border-2 
              ${isCompleted 
                ? 'bg-success text-white border-success' 
                : isCurrent 
                  ? 'bg-primary text-white border-primary'
                  : 'bg-gray-100 text-gray-400 border-gray-300'
              }
            `}>
              <IconComponent className="h-5 w-5" />
            </div>
            
            <div className="flex-1 min-w-0">
              <div className="flex items-center space-x-2 mb-1">
                <h3 className={`font-medium ${isCompleted ? 'text-neutral' : 'text-neutral-light'}`}>
                  {step.label}
                </h3>
                {isCurrent && (
                  <Badge variant="secondary" className="bg-primary text-white">
                    Current
                  </Badge>
                )}
              </div>
              
              <p className={`text-sm ${isCompleted ? 'text-neutral-light' : 'text-gray-400'}`}>
                {step.description}
              </p>
              
              {step.date && (
                <p className="text-xs text-neutral-light mt-1">
                  {new Date(step.date).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </p>
              )}
              
              {step.key === 'completed' && estimatedCompletion && !actualCompletion && (
                <p className="text-xs text-neutral-light mt-1">
                  Estimated: {new Date(estimatedCompletion).toLocaleDateString()}
                </p>
              )}
            </div>
            
            {index < statusSteps.length - 1 && (
              <div className={`
                w-0.5 h-8 ml-5 mt-2 
                ${isCompleted ? 'bg-success' : 'bg-gray-200'}
              `} />
            )}
          </div>
        );
      })}
      
      {status === 'completed' && (
        <div className="mt-6 p-4 bg-green-50 rounded-lg border border-green-200">
          <div className="flex items-center space-x-2">
            <CheckCircle className="h-5 w-5 text-green-600" />
            <span className="font-medium text-green-800">Order Completed!</span>
          </div>
          <p className="text-sm text-green-700 mt-1">
            Your custom furniture is ready. Don't forget to leave a review!
          </p>
        </div>
      )}
      
      {status === 'cancelled' && (
        <div className="mt-6 p-4 bg-red-50 rounded-lg border border-red-200">
          <div className="flex items-center space-x-2">
            <AlertCircle className="h-5 w-5 text-red-600" />
            <span className="font-medium text-red-800">Order Cancelled</span>
          </div>
          <p className="text-sm text-red-700 mt-1">
            This order has been cancelled. Contact support if you have questions.
          </p>
        </div>
      )}
    </div>
  );
}
