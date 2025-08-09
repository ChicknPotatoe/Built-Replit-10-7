import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { 
  Play, 
  Pause, 
  CheckCircle2,
  Circle,
  Clock,
  Camera,
  Upload,
  Calendar,
  Timer,
  ImageIcon,
  FileText,
  MoreHorizontal
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { formatDistance } from 'date-fns';

interface StepTrackerProps {
  planId: number;
  isBuilder?: boolean;
}

interface DesignPlanStep {
  id: number;
  stepNumber: number;
  title: string;
  description: string;
  estimatedHours: number;
  actualHours: number;
  status: 'pending' | 'in_progress' | 'completed' | 'skipped';
  startedAt: string | null;
  completedAt: string | null;
  notes: string | null;
  photos: Array<{
    id: number;
    photoUrl: string;
    caption: string;
    uploadedAt: string;
  }>;
  activeTimeEntry?: {
    id: number;
    startTime: string;
  };
}

interface DesignPlan {
  id: number;
  title: string;
  description: string;
  status: string;
  totalEstimatedHours: number;
  totalActualHours: number;
  estimatedCompletionDate: string | null;
  steps: DesignPlanStep[];
}

export function StepTracker({ planId, isBuilder = false }: StepTrackerProps) {
  const [selectedStepId, setSelectedStepId] = useState<number | null>(null);
  const [photoUpload, setPhotoUpload] = useState<File | null>(null);
  const [photoCaption, setPhotoCaption] = useState('');
  const [stepNotes, setStepNotes] = useState('');

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: plan, isLoading } = useQuery<DesignPlan>({
    queryKey: ['/api/design-plans', planId],
  });

  const updateStepMutation = useMutation({
    mutationFn: async ({ stepId, data }: { stepId: number; data: any }) => {
      const response = await apiRequest('PATCH', `/api/design-plan-steps/${stepId}`, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/design-plans', planId] });
    }
  });

  const timeTrackingMutation = useMutation({
    mutationFn: async ({ stepId, action, description }: { stepId: number; action: 'start' | 'stop'; description?: string }) => {
      const response = await apiRequest('POST', `/api/design-plan-steps/${stepId}/time-tracking`, {
        action,
        description
      });
      return response.json();
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['/api/design-plans', planId] });
      toast({
        title: variables.action === 'start' ? 'Timer started' : 'Timer stopped',
        description: variables.action === 'start' ? 'Time tracking is now active' : `Logged ${data.duration} hours`
      });
    }
  });

  const uploadPhotoMutation = useMutation({
    mutationFn: async ({ stepId, photo, caption }: { stepId: number; photo: File; caption: string }) => {
      const formData = new FormData();
      formData.append('photo', photo);
      formData.append('caption', caption);
      
      const response = await fetch(`/api/design-plan-steps/${stepId}/photos`, {
        method: 'POST',
        body: formData,
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/design-plans', planId] });
      setPhotoUpload(null);
      setPhotoCaption('');
      toast({
        title: 'Photo uploaded',
        description: 'Progress photo added successfully'
      });
    }
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!plan) {
    return (
      <div className="text-center p-8">
        <p className="text-muted-foreground">Design plan not found</p>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'in_progress': return 'bg-blue-100 text-blue-800';
      case 'skipped': return 'bg-gray-100 text-gray-800';
      default: return 'bg-yellow-100 text-yellow-800';
    }
  };

  const getStatusIcon = (status: string, hasActiveTimer: boolean) => {
    if (hasActiveTimer) return <Timer className="w-4 h-4 animate-pulse" />;
    
    switch (status) {
      case 'completed': return <CheckCircle2 className="w-4 h-4" />;
      case 'in_progress': return <Play className="w-4 h-4" />;
      default: return <Circle className="w-4 h-4" />;
    }
  };

  const handleStatusUpdate = async (stepId: number, status: string) => {
    await updateStepMutation.mutateAsync({
      stepId,
      data: { 
        status, 
        notes: stepNotes,
        ...(status === 'completed' && { completedAt: new Date().toISOString() }),
        ...(status === 'in_progress' && { startedAt: new Date().toISOString() })
      }
    });
    setStepNotes('');
  };

  const handleTimeTracking = async (stepId: number, action: 'start' | 'stop') => {
    await timeTrackingMutation.mutateAsync({ stepId, action });
  };

  const handlePhotoUpload = async (stepId: number) => {
    if (!photoUpload) return;
    
    await uploadPhotoMutation.mutateAsync({
      stepId,
      photo: photoUpload,
      caption: photoCaption
    });
  };

  const completedSteps = plan.steps.filter(step => step.status === 'completed').length;
  const progressPercentage = (completedSteps / plan.steps.length) * 100;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Progress Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5" />
              {plan.title}
            </div>
            <Badge variant="outline" className={getStatusColor(plan.status)}>
              {plan.status.replace('_', ' ')}
            </Badge>
          </CardTitle>
          <div className="space-y-2">
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>Progress: {completedSteps} of {plan.steps.length} steps</span>
              <span>{progressPercentage.toFixed(0)}% complete</span>
            </div>
            <div className="w-full bg-secondary rounded-full h-2">
              <div 
                className="bg-primary h-2 rounded-full transition-all duration-300"
                style={{ width: `${progressPercentage}%` }}
              />
            </div>
            <div className="flex justify-between text-sm">
              <span>Estimated: {plan.totalEstimatedHours}h</span>
              <span>Actual: {plan.totalActualHours}h</span>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Steps List */}
      <div className="space-y-4">
        {plan.steps.map((step) => (
          <Card key={step.id} className="relative">
            <CardHeader className="pb-4">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 mt-1">
                    {getStatusIcon(step.status, !!step.activeTimeEntry)}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm text-muted-foreground">Step {step.stepNumber}</span>
                      <Badge className={getStatusColor(step.status)}>
                        {step.status.replace('_', ' ')}
                      </Badge>
                      {step.activeTimeEntry && (
                        <Badge variant="outline" className="animate-pulse">
                          Active Timer
                        </Badge>
                      )}
                    </div>
                    <h3 className="font-medium">{step.title}</h3>
                    <p className="text-sm text-muted-foreground mt-1">{step.description}</p>
                    
                    <div className="flex items-center gap-4 mt-3 text-sm">
                      <div className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        <span>Est: {step.estimatedHours}h</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Timer className="w-3 h-3" />
                        <span>Actual: {step.actualHours}h</span>
                      </div>
                      {step.photos.length > 0 && (
                        <div className="flex items-center gap-1">
                          <ImageIcon className="w-3 h-3" />
                          <span>{step.photos.length} photos</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Builder Actions */}
                {isBuilder && (
                  <div className="flex items-center gap-2">
                    {step.status === 'pending' && (
                      <Button
                        size="sm"
                        onClick={() => handleStatusUpdate(step.id, 'in_progress')}
                        disabled={updateStepMutation.isPending}
                      >
                        <Play className="w-3 h-3 mr-1" />
                        Start
                      </Button>
                    )}
                    
                    {step.status === 'in_progress' && (
                      <>
                        {step.activeTimeEntry ? (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleTimeTracking(step.id, 'stop')}
                            disabled={timeTrackingMutation.isPending}
                          >
                            <Pause className="w-3 h-3 mr-1" />
                            Stop Timer
                          </Button>
                        ) : (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleTimeTracking(step.id, 'start')}
                            disabled={timeTrackingMutation.isPending}
                          >
                            <Play className="w-3 h-3 mr-1" />
                            Start Timer
                          </Button>
                        )}
                        
                        <Button
                          size="sm"
                          onClick={() => handleStatusUpdate(step.id, 'completed')}
                          disabled={updateStepMutation.isPending}
                        >
                          <CheckCircle2 className="w-3 h-3 mr-1" />
                          Complete
                        </Button>
                      </>
                    )}

                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setSelectedStepId(selectedStepId === step.id ? null : step.id)}
                    >
                      <MoreHorizontal className="w-3 h-3" />
                    </Button>
                  </div>
                )}
              </div>

              {/* Time Tracking Info */}
              {(step.startedAt || step.completedAt) && (
                <div className="text-xs text-muted-foreground mt-2 pl-6">
                  {step.startedAt && (
                    <span>Started {formatDistance(new Date(step.startedAt), new Date(), { addSuffix: true })}</span>
                  )}
                  {step.completedAt && (
                    <span className="ml-4">Completed {formatDistance(new Date(step.completedAt), new Date(), { addSuffix: true })}</span>
                  )}
                </div>
              )}
            </CardHeader>

            {/* Expanded Step Details */}
            {selectedStepId === step.id && isBuilder && (
              <CardContent className="border-t space-y-4">
                {/* Photo Upload */}
                <div className="space-y-3">
                  <Label>Add Progress Photo</Label>
                  <div className="flex gap-2">
                    <Input
                      type="file"
                      accept="image/*"
                      onChange={(e) => setPhotoUpload(e.target.files?.[0] || null)}
                    />
                    <Input
                      placeholder="Photo caption..."
                      value={photoCaption}
                      onChange={(e) => setPhotoCaption(e.target.value)}
                    />
                    <Button
                      onClick={() => handlePhotoUpload(step.id)}
                      disabled={!photoUpload || uploadPhotoMutation.isPending}
                      size="sm"
                    >
                      <Upload className="w-3 h-3 mr-1" />
                      Upload
                    </Button>
                  </div>
                </div>

                {/* Notes */}
                <div className="space-y-2">
                  <Label>Step Notes</Label>
                  <Textarea
                    value={stepNotes}
                    onChange={(e) => setStepNotes(e.target.value)}
                    placeholder="Add notes about this step..."
                    rows={2}
                  />
                </div>
              </CardContent>
            )}

            {/* Progress Photos */}
            {step.photos.length > 0 && (
              <CardContent className="border-t">
                <div className="space-y-3">
                  <Label>Progress Photos</Label>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                    {step.photos.map((photo) => (
                      <div key={photo.id} className="relative">
                        <img
                          src={photo.photoUrl}
                          alt={photo.caption}
                          className="w-full h-24 object-cover rounded-lg border"
                        />
                        {photo.caption && (
                          <div className="absolute bottom-0 left-0 right-0 bg-black/50 text-white text-xs p-1 rounded-b-lg">
                            {photo.caption}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
}