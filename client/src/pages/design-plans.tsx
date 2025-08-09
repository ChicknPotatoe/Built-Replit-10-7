import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  PlusCircle, 
  Wand2, 
  Clock, 
  Calendar,
  CheckCircle2,
  Circle,
  Play,
  Eye,
  Settings,
  Target
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { DesignPlanGenerator } from '@/components/design-plans/design-plan-generator';
import { StepTracker } from '@/components/design-plans/step-tracker';
import { formatDistance } from 'date-fns';

interface DesignPlan {
  id: number;
  title: string;
  description: string;
  status: 'draft' | 'pending_approval' | 'approved' | 'in_progress' | 'completed' | 'cancelled';
  totalEstimatedHours: number;
  totalActualHours: number;
  estimatedCompletionDate: string | null;
  actualCompletionDate: string | null;
  aiGenerated: boolean;
  createdAt: string;
  steps: Array<{
    id: number;
    status: string;
  }>;
}

export default function DesignPlans() {
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedPlanId, setSelectedPlanId] = useState<number | null>(null);

  const { data: plans = [], isLoading } = useQuery<DesignPlan[]>({
    queryKey: ['/api/design-plans'],
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'in_progress': return 'bg-blue-100 text-blue-800';
      case 'approved': return 'bg-purple-100 text-purple-800';
      case 'pending_approval': return 'bg-yellow-100 text-yellow-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle2 className="w-4 h-4" />;
      case 'in_progress': return <Play className="w-4 h-4" />;
      default: return <Circle className="w-4 h-4" />;
    }
  };

  const getCompletionStats = (plan: DesignPlan) => {
    const completedSteps = plan.steps.filter(step => step.status === 'completed').length;
    const totalSteps = plan.steps.length;
    const percentage = totalSteps > 0 ? (completedSteps / totalSteps) * 100 : 0;
    
    return { completedSteps, totalSteps, percentage };
  };

  if (activeTab === 'generator') {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
        <div className="mb-6">
          <Button
            variant="outline"
            onClick={() => setActiveTab('overview')}
            className="mb-4"
          >
            ← Back to Plans
          </Button>
        </div>
        <DesignPlanGenerator 
          onPlanGenerated={(planId) => {
            setSelectedPlanId(planId);
            setActiveTab('tracker');
          }} 
        />
      </div>
    );
  }

  if (activeTab === 'tracker' && selectedPlanId) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
        <div className="mb-6">
          <Button
            variant="outline"
            onClick={() => setActiveTab('overview')}
            className="mb-4"
          >
            ← Back to Plans
          </Button>
        </div>
        <StepTracker planId={selectedPlanId} isBuilder={true} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Design Plans & Build Tracking
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              AI-powered project planning with step-by-step tracking and progress monitoring
            </p>
          </div>
          
          <Button
            onClick={() => setActiveTab('generator')}
            className="flex items-center gap-2"
            data-testid="button-create-plan"
          >
            <PlusCircle className="w-4 h-4" />
            Create New Plan
          </Button>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4 text-center">
              <div className="flex justify-center mb-2">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Target className="w-5 h-5 text-blue-600" />
                </div>
              </div>
              <div className="text-2xl font-bold">{plans.length}</div>
              <p className="text-sm text-muted-foreground">Total Plans</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4 text-center">
              <div className="flex justify-center mb-2">
                <div className="p-2 bg-green-100 rounded-lg">
                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                </div>
              </div>
              <div className="text-2xl font-bold">
                {plans.filter(p => p.status === 'completed').length}
              </div>
              <p className="text-sm text-muted-foreground">Completed</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4 text-center">
              <div className="flex justify-center mb-2">
                <div className="p-2 bg-yellow-100 rounded-lg">
                  <Play className="w-5 h-5 text-yellow-600" />
                </div>
              </div>
              <div className="text-2xl font-bold">
                {plans.filter(p => p.status === 'in_progress').length}
              </div>
              <p className="text-sm text-muted-foreground">In Progress</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4 text-center">
              <div className="flex justify-center mb-2">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <Wand2 className="w-5 h-5 text-purple-600" />
                </div>
              </div>
              <div className="text-2xl font-bold">
                {plans.filter(p => p.aiGenerated).length}
              </div>
              <p className="text-sm text-muted-foreground">AI Generated</p>
            </CardContent>
          </Card>
        </div>

        {/* Plans List */}
        <Card>
          <CardHeader>
            <CardTitle>Your Design Plans</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex items-center justify-center p-8">
                <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
              </div>
            ) : plans.length === 0 ? (
              <div className="text-center p-8">
                <div className="p-4 bg-muted rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                  <Target className="w-8 h-8 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-medium mb-2">No design plans yet</h3>
                <p className="text-muted-foreground mb-4">
                  Create your first AI-powered design plan to start tracking your build projects
                </p>
                <Button onClick={() => setActiveTab('generator')}>
                  <Wand2 className="w-4 h-4 mr-2" />
                  Generate Your First Plan
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {plans.map((plan) => {
                  const { completedSteps, totalSteps, percentage } = getCompletionStats(plan);
                  
                  return (
                    <Card key={plan.id} className="relative">
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <h3 className="font-medium">{plan.title}</h3>
                              {plan.aiGenerated && (
                                <Badge variant="outline" className="flex items-center gap-1 text-xs">
                                  <Wand2 className="w-3 h-3" />
                                  AI
                                </Badge>
                              )}
                            </div>
                            <p className="text-sm text-muted-foreground line-clamp-2">
                              {plan.description}
                            </p>
                          </div>
                          <Badge className={getStatusColor(plan.status)}>
                            {plan.status.replace('_', ' ')}
                          </Badge>
                        </div>
                      </CardHeader>
                      
                      <CardContent className="space-y-4">
                        {/* Progress */}
                        <div className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span>Progress: {completedSteps}/{totalSteps} steps</span>
                            <span>{percentage.toFixed(0)}%</span>
                          </div>
                          <div className="w-full bg-secondary rounded-full h-2">
                            <div 
                              className="bg-primary h-2 rounded-full transition-all"
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                        </div>

                        {/* Time Estimates */}
                        <div className="flex justify-between text-sm">
                          <div className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            <span>Est: {plan.totalEstimatedHours}h</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Settings className="w-3 h-3" />
                            <span>Actual: {plan.totalActualHours}h</span>
                          </div>
                        </div>

                        {/* Created Date */}
                        <div className="text-xs text-muted-foreground">
                          Created {formatDistance(new Date(plan.createdAt), new Date(), { addSuffix: true })}
                        </div>

                        {/* Actions */}
                        <div className="flex gap-2 pt-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setSelectedPlanId(plan.id);
                              setActiveTab('tracker');
                            }}
                            className="flex-1"
                          >
                            <Eye className="w-3 h-3 mr-1" />
                            View Progress
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}