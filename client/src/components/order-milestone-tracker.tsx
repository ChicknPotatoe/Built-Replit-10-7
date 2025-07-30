import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { CheckCircle, Circle, Clock, DollarSign, AlertCircle } from "lucide-react";

interface Milestone {
  id: string;
  title: string;
  description: string;
  amount: number;
  status: 'pending' | 'in_progress' | 'completed' | 'paid';
  estimatedDays: number;
  actualDays?: number;
  completedAt?: Date;
}

interface OrderMilestoneTrackerProps {
  orderId: string;
  milestones: Milestone[];
  totalAmount: number;
  onPayMilestone?: (milestoneId: string) => void;
  onApproveMilestone?: (milestoneId: string) => void;
  isBuilder?: boolean;
}

export function OrderMilestoneTracker({
  orderId,
  milestones,
  totalAmount,
  onPayMilestone,
  onApproveMilestone,
  isBuilder = false
}: OrderMilestoneTrackerProps) {
  const completedMilestones = milestones.filter(m => m.status === 'completed' || m.status === 'paid').length;
  const progress = (completedMilestones / milestones.length) * 100;
  const totalPaid = milestones.filter(m => m.status === 'paid').reduce((sum, m) => sum + m.amount, 0);
  const totalCompleted = milestones.filter(m => m.status === 'completed' || m.status === 'paid').reduce((sum, m) => sum + m.amount, 0);

  const getStatusIcon = (status: Milestone['status']) => {
    switch (status) {
      case 'completed':
      case 'paid':
        return <CheckCircle className="h-5 w-5 text-green-600" />;
      case 'in_progress':
        return <Clock className="h-5 w-5 text-blue-600" />;
      default:
        return <Circle className="h-5 w-5 text-gray-400" />;
    }
  };

  const getStatusBadge = (status: Milestone['status']) => {
    switch (status) {
      case 'paid':
        return <Badge className="bg-green-100 text-green-800">Paid</Badge>;
      case 'completed':
        return <Badge className="bg-blue-100 text-blue-800">Ready for Payment</Badge>;
      case 'in_progress':
        return <Badge className="bg-yellow-100 text-yellow-800">In Progress</Badge>;
      default:
        return <Badge variant="outline">Pending</Badge>;
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="font-display text-xl text-neutral flex items-center justify-between">
          <span>Project Milestones</span>
          <div className="text-right">
            <div className="font-body text-sm text-neutral-light">Order #{orderId}</div>
            <div className="font-body text-lg text-primary">${totalPaid.toLocaleString()} / ${totalAmount.toLocaleString()}</div>
          </div>
        </CardTitle>
        
        <div className="space-y-2">
          <div className="flex justify-between font-body text-sm">
            <span>Progress: {completedMilestones} of {milestones.length} milestones</span>
            <span>{Math.round(progress)}% complete</span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <Card className="bg-blue-50 border-blue-200">
            <CardContent className="p-4 text-center">
              <DollarSign className="h-8 w-8 text-blue-600 mx-auto mb-2" />
              <div className="font-display text-2xl text-blue-900">${totalPaid.toLocaleString()}</div>
              <div className="font-body text-sm text-blue-700">Total Paid</div>
            </CardContent>
          </Card>
          
          <Card className="bg-green-50 border-green-200">
            <CardContent className="p-4 text-center">
              <CheckCircle className="h-8 w-8 text-green-600 mx-auto mb-2" />
              <div className="font-display text-2xl text-green-900">${totalCompleted.toLocaleString()}</div>
              <div className="font-body text-sm text-green-700">Work Completed</div>
            </CardContent>
          </Card>
          
          <Card className="bg-gray-50 border-gray-200">
            <CardContent className="p-4 text-center">
              <AlertCircle className="h-8 w-8 text-gray-600 mx-auto mb-2" />
              <div className="font-display text-2xl text-gray-900">${(totalAmount - totalCompleted).toLocaleString()}</div>
              <div className="font-body text-sm text-gray-700">Remaining</div>
            </CardContent>
          </Card>
        </div>

        {/* Milestone List */}
        <div className="space-y-4">
          {milestones.map((milestone, index) => (
            <Card key={milestone.id} className={`border ${
              milestone.status === 'in_progress' ? 'border-blue-200 bg-blue-50/30' :
              milestone.status === 'completed' ? 'border-green-200 bg-green-50/30' :
              milestone.status === 'paid' ? 'border-green-300 bg-green-100/30' :
              'border-gray-200'
            }`}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-3 flex-1">
                    {getStatusIcon(milestone.status)}
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-body font-semibold text-neutral">
                          {index + 1}. {milestone.title}
                        </h3>
                        {getStatusBadge(milestone.status)}
                      </div>
                      
                      <p className="font-body text-sm text-neutral-light mb-3">
                        {milestone.description}
                      </p>
                      
                      <div className="flex items-center gap-4 text-sm text-neutral-light">
                        <div className="flex items-center gap-1">
                          <DollarSign className="h-4 w-4" />
                          <span>${milestone.amount.toLocaleString()}</span>
                        </div>
                        
                        <div className="flex items-center gap-1">
                          <Clock className="h-4 w-4" />
                          <span>
                            {milestone.actualDays 
                              ? `Completed in ${milestone.actualDays} days`
                              : `Est. ${milestone.estimatedDays} days`
                            }
                          </span>
                        </div>
                        
                        {milestone.completedAt && (
                          <div className="text-green-600">
                            Completed {milestone.completedAt.toLocaleDateString()}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex flex-col gap-2 ml-4">
                    {/* Customer Actions */}
                    {!isBuilder && milestone.status === 'completed' && onPayMilestone && (
                      <Button
                        onClick={() => onPayMilestone(milestone.id)}
                        size="sm"
                        className="bg-green-600 hover:bg-green-700 text-white"
                      >
                        Pay ${milestone.amount.toLocaleString()}
                      </Button>
                    )}
                    
                    {/* Builder Actions */}
                    {isBuilder && milestone.status === 'in_progress' && onApproveMilestone && (
                      <Button
                        onClick={() => onApproveMilestone(milestone.id)}
                        size="sm"
                        className="bg-blue-600 hover:bg-blue-700 text-white"
                      >
                        Mark Complete
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Next Steps */}
        <Card className="bg-stone-50 border-stone-200">
          <CardContent className="p-4">
            <h4 className="font-body font-semibold text-neutral mb-2">Next Steps</h4>
            {(() => {
              const nextMilestone = milestones.find(m => m.status === 'pending');
              const readyForPayment = milestones.find(m => m.status === 'completed');
              
              if (readyForPayment && !isBuilder) {
                return (
                  <p className="font-body text-sm text-neutral-light">
                    <strong>{readyForPayment.title}</strong> is ready for payment. 
                    Review the completed work and approve payment to continue the project.
                  </p>
                );
              }
              
              if (nextMilestone) {
                return (
                  <p className="font-body text-sm text-neutral-light">
                    Next milestone: <strong>{nextMilestone.title}</strong> 
                    (Est. {nextMilestone.estimatedDays} days, ${nextMilestone.amount.toLocaleString()})
                  </p>
                );
              }
              
              return (
                <p className="font-body text-sm text-green-700">
                  🎉 All milestones completed! Your custom furniture is ready.
                </p>
              );
            })()}
          </CardContent>
        </Card>
      </CardContent>
    </Card>
  );
}