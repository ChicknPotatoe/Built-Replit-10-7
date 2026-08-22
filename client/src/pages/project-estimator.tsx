import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Calculator, 
  BarChart3,
  History,
  Clock,
  Target,
  TrendingUp,
  Settings
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { HistoricalEstimateGenerator } from '@/components/estimation/historical-estimate-generator';

interface CompletedPlan {
  id: number;
  projectType: string;
  totalActualHours: number;
  totalEstimatedHours: number;
}

interface EstimateHistory {
  id: number;
  projectTitle: string;
  projectType: string;
  estimatedHours: number;
  estimatedCost: number;
  status: string;
  confidence: number;
  sentAt: string;
  builderNotes: string;
}

export default function ProjectEstimator() {
  const [activeTab, setActiveTab] = useState('generator');
  const [selectedEstimateId, setSelectedEstimateId] = useState<number | null>(null);

  const { data: estimateHistory = [], isLoading } = useQuery<EstimateHistory[]>({
    queryKey: ['/api/estimates/history'],
  });

  const { data: completedPlans = [] } = useQuery<CompletedPlan[]>({
    queryKey: ['/api/design-plans/completed'],
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'sent_to_buyer': return 'bg-blue-100 text-blue-800';
      case 'accepted': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      case 'expired': return 'bg-gray-100 text-gray-800';
      default: return 'bg-yellow-100 text-yellow-800';
    }
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.8) return 'bg-green-100 text-green-800';
    if (confidence >= 0.6) return 'bg-yellow-100 text-yellow-800';
    return 'bg-red-100 text-red-800';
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
            ← Back to Overview
          </Button>
        </div>
        <HistoricalEstimateGenerator 
          onEstimateGenerated={(estimateId) => {
            setSelectedEstimateId(estimateId);
            setActiveTab('overview');
          }} 
        />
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
              Project Estimator
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Generate accurate estimates using your historical build data and design plans
            </p>
          </div>
          
          <Button
            onClick={() => setActiveTab('generator')}
            className="flex items-center gap-2"
            data-testid="button-create-estimate"
          >
            <Calculator className="w-4 h-4" />
            Create New Estimate
          </Button>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4 text-center">
              <div className="flex justify-center mb-2">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Calculator className="w-5 h-5 text-blue-600" />
                </div>
              </div>
              <div className="text-2xl font-bold">{estimateHistory.length}</div>
              <p className="text-sm text-muted-foreground">Total Estimates</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4 text-center">
              <div className="flex justify-center mb-2">
                <div className="p-2 bg-green-100 rounded-lg">
                  <TrendingUp className="w-5 h-5 text-green-600" />
                </div>
              </div>
              <div className="text-2xl font-bold">
                {estimateHistory.filter(e => e.status === 'accepted').length}
              </div>
              <p className="text-sm text-muted-foreground">Accepted</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4 text-center">
              <div className="flex justify-center mb-2">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <History className="w-5 h-5 text-purple-600" />
                </div>
              </div>
              <div className="text-2xl font-bold">{completedPlans.length}</div>
              <p className="text-sm text-muted-foreground">Historical Projects</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4 text-center">
              <div className="flex justify-center mb-2">
                <div className="p-2 bg-orange-100 rounded-lg">
                  <Target className="w-5 h-5 text-orange-600" />
                </div>
              </div>
              <div className="text-2xl font-bold">
                {completedPlans.length > 0 ? 
                  Math.round(estimateHistory.filter(e => e.confidence >= 0.7).length / estimateHistory.length * 100) || 0
                  : 0}%
              </div>
              <p className="text-sm text-muted-foreground">High Confidence</p>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="history">Estimate History</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Quick Start</CardTitle>
                <p className="text-muted-foreground">
                  Use your completed design plans to generate accurate project estimates
                </p>
              </CardHeader>
              <CardContent>
                {completedPlans.length === 0 ? (
                  <div className="text-center p-8">
                    <History className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-medium mb-2">No Historical Data Available</h3>
                    <p className="text-muted-foreground mb-4">
                      Complete some design plans with step tracking to build your estimation database.
                    </p>
                    <Button variant="outline">
                      <Target className="w-4 h-4 mr-2" />
                      Create Design Plan
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="p-4 border rounded-lg">
                        <div className="flex items-center gap-2 mb-2">
                          <BarChart3 className="w-5 h-5 text-blue-600" />
                          <h3 className="font-medium">Historical Estimation</h3>
                        </div>
                        <p className="text-sm text-muted-foreground mb-3">
                          Generate estimates based on your completed projects and actual build times.
                        </p>
                        <Button 
                          onClick={() => setActiveTab('generator')} 
                          className="w-full"
                          data-testid="button-historical-estimate"
                        >
                          Create Historical Estimate
                        </Button>
                      </div>
                      
                      <div className="p-4 border rounded-lg">
                        <div className="flex items-center gap-2 mb-2">
                          <Settings className="w-5 h-5 text-purple-600" />
                          <h3 className="font-medium">Rate Card Setup</h3>
                        </div>
                        <p className="text-sm text-muted-foreground mb-3">
                          Configure your hourly rates, material costs, and project multipliers.
                        </p>
                        <Button variant="outline" className="w-full">
                          Manage Rate Card
                        </Button>
                      </div>
                    </div>
                    
                    <div className="p-4 bg-muted rounded-lg">
                      <h3 className="font-medium mb-2">Your Estimation Database</h3>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <div className="font-medium">{completedPlans.length}</div>
                          <div className="text-muted-foreground">Completed Projects</div>
                        </div>
                        <div>
                          <div className="font-medium">
                            {completedPlans.reduce((sum: number, plan: any) => sum + plan.totalActualHours, 0)}h
                          </div>
                          <div className="text-muted-foreground">Total Build Time</div>
                        </div>
                        <div>
                          <div className="font-medium">
                            {Math.round(completedPlans.reduce((sum: number, plan: any) => sum + (plan.totalActualHours / plan.totalEstimatedHours), 0) / completedPlans.length * 100)}%
                          </div>
                          <div className="text-muted-foreground">Avg Accuracy</div>
                        </div>
                        <div>
                          <div className="font-medium">
                            {Array.from(new Set(completedPlans.map((plan) => plan.projectType))).length}
                          </div>
                          <div className="text-muted-foreground">Project Types</div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="history" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Estimate History</CardTitle>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="flex items-center justify-center p-8">
                    <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
                  </div>
                ) : estimateHistory.length === 0 ? (
                  <div className="text-center p-8">
                    <Calculator className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-medium mb-2">No estimates yet</h3>
                    <p className="text-muted-foreground mb-4">
                      Create your first estimate to start tracking your project proposals
                    </p>
                    <Button onClick={() => setActiveTab('generator')}>
                      <Calculator className="w-4 h-4 mr-2" />
                      Create First Estimate
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {estimateHistory.map((estimate) => (
                      <Card key={estimate.id} className="relative">
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between mb-3">
                            <div>
                              <h3 className="font-medium">{estimate.projectTitle}</h3>
                              <p className="text-sm text-muted-foreground">
                                {estimate.projectType.replace('_', ' ')}
                              </p>
                            </div>
                            <div className="flex items-center gap-2">
                              <Badge className={getStatusColor(estimate.status)}>
                                {estimate.status.replace('_', ' ')}
                              </Badge>
                              <Badge className={getConfidenceColor(estimate.confidence)} variant="outline">
                                {Math.round(estimate.confidence * 100)}% confidence
                              </Badge>
                            </div>
                          </div>
                          
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                            <div>
                              <div className="font-medium flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {estimate.estimatedHours}h
                              </div>
                              <div className="text-muted-foreground">Estimated Hours</div>
                            </div>
                            <div>
                              <div className="font-medium">
                                ${estimate.estimatedCost.toLocaleString()}
                              </div>
                              <div className="text-muted-foreground">Estimated Cost</div>
                            </div>
                            <div>
                              <div className="font-medium">
                                {new Date(estimate.sentAt).toLocaleDateString()}
                              </div>
                              <div className="text-muted-foreground">Sent Date</div>
                            </div>
                            <div>
                              <Button variant="outline" size="sm">
                                View Details
                              </Button>
                            </div>
                          </div>
                          
                          {estimate.builderNotes && (
                            <div className="mt-3 p-2 bg-secondary/50 rounded text-sm">
                              <strong>Notes:</strong> {estimate.builderNotes}
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="analytics" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Estimation Analytics</CardTitle>
                <p className="text-muted-foreground">
                  Track the accuracy and success of your project estimates
                </p>
              </CardHeader>
              <CardContent>
                <div className="text-center p-8">
                  <BarChart3 className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium mb-2">Analytics Coming Soon</h3>
                  <p className="text-muted-foreground">
                    Detailed analytics will be available once you have more estimate data
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}