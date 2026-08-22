import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import { 
  Calculator, 
  TrendingUp, 
  Clock, 
  DollarSign,
  Brain,
  Target,
  History,
  Settings,
  Users,
  CheckCircle2,
  AlertTriangle,
  Info,
  BarChart3,
  Zap
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';

interface HistoricalEstimateGeneratorProps {
  onEstimateGenerated?: (estimateId: number) => void;
}

interface HistoricalPlan {
  id: number;
  title?: string;
  projectType?: string;
}

interface RateCard {
  baseHourlyRate: number;
  complexityMultipliers?: Record<string, number>;
  designFee?: number;
  bookingDepositPercent?: number;
}

interface HistoricalMatch {
  planId: number;
  title: string;
  projectType: string;
  complexity: string;
  materials: string[];
  totalEstimatedHours: number;
  totalActualHours: number;
  completedSteps: number;
  totalSteps: number;
  similarity: number;
  accuracyRatio: number; // actual vs estimated
}

interface GeneratedEstimate {
  id: number;
  projectTitle: string;
  projectType: string;
  complexity: string;
  estimatedHours: number;
  estimatedCost: number;
  confidence: number;
  builderHourlyRate: number;
  historicalMatches: HistoricalMatch[];
  stepBreakdown: Array<{
    title: string;
    estimatedHours: number;
    basedOnStep: string;
  }>;
}

export function HistoricalEstimateGenerator({ onEstimateGenerated }: HistoricalEstimateGeneratorProps) {
  const [projectTitle, setProjectTitle] = useState('');
  const [projectDescription, setProjectDescription] = useState('');
  const [projectType, setProjectType] = useState('');
  const [complexity, setComplexity] = useState<'simple' | 'moderate' | 'complex'>('moderate');
  const [materials, setMaterials] = useState<string[]>([]);
  const [materialInput, setMaterialInput] = useState('');
  const [customFeatures, setCustomFeatures] = useState<string[]>([]);
  const [featureInput, setFeatureInput] = useState('');
  const [rushOrder, setRushOrder] = useState(false);
  const [buyerId, setBuyerId] = useState('');
  
  const [generatedEstimate, setGeneratedEstimate] = useState<GeneratedEstimate | null>(null);
  const [builderAdjustments, setBuilderAdjustments] = useState({
    hours: 0,
    cost: 0,
    notes: ''
  });

  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Get builder's completed design plans for historical data
  const { data: historicalPlans = [] } = useQuery<HistoricalPlan[]>({
    queryKey: ['/api/design-plans/completed'],
  });

  // Get builder's rate card
  const { data: rateCard } = useQuery<RateCard>({
    queryKey: ['/api/builder/rate-card'],
  });

  const generateEstimateMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest('POST', '/api/estimates/generate-from-history', data);
      return response.json();
    },
    onSuccess: (data) => {
      setGeneratedEstimate(data);
      setBuilderAdjustments({
        hours: data.estimatedHours,
        cost: data.estimatedCost,
        notes: ''
      });
      toast({
        title: "Estimate generated",
        description: `Based on ${data.historicalMatches.length} similar projects from your build history`
      });
    },
    onError: () => {
      toast({
        title: "Generation failed",
        description: "Unable to generate estimate. Please try again.",
        variant: "destructive"
      });
    }
  });

  const sendEstimateMutation = useMutation({
    mutationFn: async ({ estimateId, adjustments }: { estimateId: number, adjustments: any }) => {
      const response = await apiRequest('POST', `/api/estimates/${estimateId}/send`, adjustments);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Estimate sent",
        description: "Your estimate has been sent to the buyer"
      });
      queryClient.invalidateQueries({ queryKey: ['/api/estimates'] });
      onEstimateGenerated?.(generatedEstimate!.id);
      resetForm();
    },
    onError: () => {
      toast({
        title: "Send failed",
        description: "Unable to send estimate. Please try again.",
        variant: "destructive"
      });
    }
  });

  const addMaterial = () => {
    if (materialInput.trim() && !materials.includes(materialInput.trim())) {
      setMaterials([...materials, materialInput.trim()]);
      setMaterialInput('');
    }
  };

  const removeMaterial = (material: string) => {
    setMaterials(materials.filter(m => m !== material));
  };

  const addFeature = () => {
    if (featureInput.trim() && !customFeatures.includes(featureInput.trim())) {
      setCustomFeatures([...customFeatures, featureInput.trim()]);
      setFeatureInput('');
    }
  };

  const removeFeature = (feature: string) => {
    setCustomFeatures(customFeatures.filter(f => f !== feature));
  };

  const generateEstimate = async () => {
    if (!projectTitle.trim() || !projectType) {
      toast({
        title: "Missing information",
        description: "Please provide project title and type",
        variant: "destructive"
      });
      return;
    }

    await generateEstimateMutation.mutateAsync({
      projectTitle,
      projectDescription,
      projectType,
      complexity,
      materials,
      customFeatures,
      rushOrder,
      buyerId: buyerId || undefined
    });
  };

  const sendEstimate = async () => {
    if (!generatedEstimate) return;

    await sendEstimateMutation.mutateAsync({
      estimateId: generatedEstimate.id,
      adjustments: {
        builderEstimatedHours: builderAdjustments.hours,
        builderEstimatedCost: builderAdjustments.cost,
        builderNotes: builderAdjustments.notes,
        validUntil: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString()
      }
    });
  };

  const resetForm = () => {
    setProjectTitle('');
    setProjectDescription('');
    setProjectType('');
    setMaterials([]);
    setCustomFeatures([]);
    setRushOrder(false);
    setBuyerId('');
    setGeneratedEstimate(null);
    setBuilderAdjustments({ hours: 0, cost: 0, notes: '' });
  };

  const getComplexityColor = (complexity: string) => {
    switch (complexity) {
      case 'simple': return 'bg-green-100 text-green-800';
      case 'moderate': return 'bg-yellow-100 text-yellow-800';
      case 'complex': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.8) return 'bg-green-100 text-green-800';
    if (confidence >= 0.6) return 'bg-yellow-100 text-yellow-800';
    return 'bg-red-100 text-red-800';
  };

  const getAccuracyColor = (ratio: number) => {
    if (ratio >= 0.9 && ratio <= 1.1) return 'bg-green-100 text-green-800';
    if (ratio >= 0.8 && ratio <= 1.2) return 'bg-yellow-100 text-yellow-800';
    return 'bg-red-100 text-red-800';
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5" />
            Historical Data Estimator
          </CardTitle>
          <p className="text-muted-foreground">
            Generate accurate estimates based on your completed design plans and actual build times
          </p>
          {historicalPlans.length > 0 && (
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="flex items-center gap-1">
                <History className="w-3 h-3" />
                {historicalPlans.length} Completed Projects Available
              </Badge>
              <Badge variant="outline" className="flex items-center gap-1">
                <Zap className="w-3 h-3" />
                Real Build Data
              </Badge>
            </div>
          )}
        </CardHeader>
      </Card>

      {historicalPlans.length === 0 && (
        <Card>
          <CardContent className="text-center p-8">
            <History className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">No Historical Data Available</h3>
            <p className="text-muted-foreground mb-4">
              Complete some design plans with step tracking to build your estimation database.
            </p>
            <Button variant="outline">
              <Target className="w-4 h-4 mr-2" />
              Create Design Plan
            </Button>
          </CardContent>
        </Card>
      )}

      {historicalPlans.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Input Form */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="w-5 h-5" />
                Project Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="title">Project Title *</Label>
                  <Input
                    id="title"
                    value={projectTitle}
                    onChange={(e) => setProjectTitle(e.target.value)}
                    placeholder="e.g., Custom Oak Dining Table"
                    data-testid="input-project-title"
                  />
                </div>
                
                <div>
                  <Label htmlFor="project-type">Project Type *</Label>
                  <Select value={projectType} onValueChange={setProjectType}>
                    <SelectTrigger data-testid="select-project-type">
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="dining_table">Dining Table</SelectItem>
                      <SelectItem value="coffee_table">Coffee Table</SelectItem>
                      <SelectItem value="bookshelf">Bookshelf</SelectItem>
                      <SelectItem value="chair">Chair</SelectItem>
                      <SelectItem value="desk">Desk</SelectItem>
                      <SelectItem value="cabinet">Cabinet</SelectItem>
                      <SelectItem value="bed_frame">Bed Frame</SelectItem>
                      <SelectItem value="custom">Custom Piece</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={projectDescription}
                  onChange={(e) => setProjectDescription(e.target.value)}
                  placeholder="Detailed project description..."
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="complexity">Complexity</Label>
                  <Select value={complexity} onValueChange={(value: any) => setComplexity(value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="simple">Simple</SelectItem>
                      <SelectItem value="moderate">Moderate</SelectItem>
                      <SelectItem value="complex">Complex</SelectItem>
                    </SelectContent>
                  </Select>
                  <Badge className={`mt-1 ${getComplexityColor(complexity)}`}>
                    {complexity.charAt(0).toUpperCase() + complexity.slice(1)}
                  </Badge>
                </div>
                
                <div>
                  <Label htmlFor="buyer-id">Buyer ID (Optional)</Label>
                  <Input
                    id="buyer-id"
                    value={buyerId}
                    onChange={(e) => setBuyerId(e.target.value)}
                    placeholder="For specific buyer estimate"
                  />
                </div>
              </div>

              {/* Materials */}
              <div>
                <Label>Materials</Label>
                <div className="flex gap-2 mb-2">
                  <Input
                    value={materialInput}
                    onChange={(e) => setMaterialInput(e.target.value)}
                    placeholder="e.g., Oak wood, Steel"
                    onKeyPress={(e) => e.key === 'Enter' && addMaterial()}
                  />
                  <Button type="button" variant="outline" onClick={addMaterial}>
                    Add
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {materials.map((material, index) => (
                    <Badge
                      key={index}
                      variant="secondary"
                      className="cursor-pointer hover:bg-destructive hover:text-destructive-foreground"
                      onClick={() => removeMaterial(material)}
                    >
                      {material} ×
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Custom Features */}
              <div>
                <Label>Custom Features</Label>
                <div className="flex gap-2 mb-2">
                  <Input
                    value={featureInput}
                    onChange={(e) => setFeatureInput(e.target.value)}
                    placeholder="e.g., Carved details, Inlays"
                    onKeyPress={(e) => e.key === 'Enter' && addFeature()}
                  />
                  <Button type="button" variant="outline" onClick={addFeature}>
                    Add
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {customFeatures.map((feature, index) => (
                    <Badge
                      key={index}
                      variant="secondary"
                      className="cursor-pointer hover:bg-destructive hover:text-destructive-foreground"
                      onClick={() => removeFeature(feature)}
                    >
                      {feature} ×
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Rush Order */}
              <div className="flex items-center justify-between">
                <Label htmlFor="rush-order">Rush Order</Label>
                <Switch
                  id="rush-order"
                  checked={rushOrder}
                  onCheckedChange={setRushOrder}
                />
              </div>

              <Button
                onClick={generateEstimate}
                disabled={generateEstimateMutation.isPending || !projectTitle.trim() || !projectType}
                className="w-full"
                data-testid="button-generate-estimate"
              >
                {generateEstimateMutation.isPending ? (
                  <>
                    <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2" />
                    Analyzing Build History...
                  </>
                ) : (
                  <>
                    <BarChart3 className="w-4 h-4 mr-2" />
                    Generate Estimate from History
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          {/* Generated Estimate */}
          {generatedEstimate && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5" />
                  Historical Estimate
                </CardTitle>
                <div className="flex items-center gap-2">
                  <Badge className={getConfidenceColor(generatedEstimate.confidence)}>
                    {Math.round(generatedEstimate.confidence * 100)}% Confidence
                  </Badge>
                  <Badge variant="outline">
                    {generatedEstimate.historicalMatches.length} Similar Builds
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Historical Estimate */}
                <div className="p-4 bg-muted rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <History className="w-4 h-4" />
                    <h4 className="font-medium">History-Based Estimate</h4>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <div className="text-2xl font-bold flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        {generatedEstimate.estimatedHours}h
                      </div>
                      <p className="text-sm text-muted-foreground">Estimated Hours</p>
                    </div>
                    <div>
                      <div className="text-2xl font-bold flex items-center gap-1">
                        <DollarSign className="w-4 h-4" />
                        ${generatedEstimate.estimatedCost.toLocaleString()}
                      </div>
                      <p className="text-sm text-muted-foreground">Estimated Cost</p>
                    </div>
                  </div>
                </div>

                {/* Step Breakdown */}
                {generatedEstimate.stepBreakdown && generatedEstimate.stepBreakdown.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="font-medium flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4" />
                      Step Breakdown
                    </h4>
                    <div className="space-y-1 max-h-32 overflow-y-auto">
                      {generatedEstimate.stepBreakdown.map((step, index) => (
                        <div key={index} className="flex items-center justify-between p-2 bg-secondary/50 rounded text-sm">
                          <span className="flex-1">{step.title}</span>
                          <Badge variant="outline">{step.estimatedHours}h</Badge>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Historical Matches */}
                {generatedEstimate.historicalMatches.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="font-medium flex items-center gap-2">
                      <History className="w-4 h-4" />
                      Similar Projects Used
                    </h4>
                    {generatedEstimate.historicalMatches.slice(0, 3).map((match, index) => (
                      <div key={index} className="p-2 bg-secondary/50 rounded">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-medium text-sm">{match.title}</span>
                          <Badge variant="outline">{match.similarity.toFixed(0)}% match</Badge>
                        </div>
                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                          <span>Est: {match.totalEstimatedHours}h → Actual: {match.totalActualHours}h</span>
                          <Badge className={getAccuracyColor(match.accuracyRatio)} variant="outline">
                            {match.accuracyRatio > 1 ? '+' : ''}{((match.accuracyRatio - 1) * 100).toFixed(0)}%
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <Separator />

                {/* Builder Adjustments */}
                <div className="space-y-4">
                  <h4 className="font-medium flex items-center gap-2">
                    <Settings className="w-4 h-4" />
                    Your Adjustments
                  </h4>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="adj-hours">Hours</Label>
                      <Input
                        id="adj-hours"
                        type="number"
                        step="0.5"
                        value={builderAdjustments.hours}
                        onChange={(e) => setBuilderAdjustments(prev => ({ 
                          ...prev, 
                          hours: parseFloat(e.target.value) || 0 
                        }))}
                      />
                    </div>
                    <div>
                      <Label htmlFor="adj-cost">Cost ($)</Label>
                      <Input
                        id="adj-cost"
                        type="number"
                        step="0.01"
                        value={builderAdjustments.cost}
                        onChange={(e) => setBuilderAdjustments(prev => ({ 
                          ...prev, 
                          cost: parseFloat(e.target.value) || 0 
                        }))}
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="adj-notes">Notes to Buyer</Label>
                    <Textarea
                      id="adj-notes"
                      value={builderAdjustments.notes}
                      onChange={(e) => setBuilderAdjustments(prev => ({ 
                        ...prev, 
                        notes: e.target.value 
                      }))}
                      placeholder="Any additional notes or clarifications..."
                      rows={3}
                    />
                  </div>

                  {/* Final Estimate Preview */}
                  <div className="p-4 bg-primary/5 border border-primary/20 rounded-lg">
                    <h4 className="font-medium mb-2">Final Estimate</h4>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <div className="text-lg font-semibold">
                          {builderAdjustments.hours}h
                        </div>
                        <p className="text-sm text-muted-foreground">Total Hours</p>
                      </div>
                      <div>
                        <div className="text-lg font-semibold">
                          ${builderAdjustments.cost.toLocaleString()}
                        </div>
                        <p className="text-sm text-muted-foreground">Total Cost</p>
                      </div>
                    </div>
                    {rushOrder && (
                      <div className="mt-2 flex items-center gap-2 text-sm text-orange-600">
                        <AlertTriangle className="w-3 h-3" />
                        Rush order premium applied
                      </div>
                    )}
                  </div>

                  <Button
                    onClick={sendEstimate}
                    disabled={sendEstimateMutation.isPending || builderAdjustments.cost <= 0}
                    className="w-full"
                    data-testid="button-send-estimate"
                  >
                    {sendEstimateMutation.isPending ? (
                      <>
                        <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2" />
                        Sending Estimate...
                      </>
                    ) : (
                      <>
                        <Users className="w-4 h-4 mr-2" />
                        Send Estimate to Buyer
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Rate Card Info */}
      {rateCard && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Info className="w-5 h-5" />
              Your Rate Card
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <div className="font-medium">${rateCard.baseHourlyRate}/hr</div>
                <div className="text-muted-foreground">Base Rate</div>
              </div>
              <div>
                <div className="font-medium">{rateCard.complexityMultipliers?.[complexity] || 1.0}x</div>
                <div className="text-muted-foreground">Complexity Multiplier</div>
              </div>
              <div>
                <div className="font-medium">${rateCard.designFee || 0}</div>
                <div className="text-muted-foreground">Design Fee</div>
              </div>
              <div>
                <div className="font-medium">{rateCard.bookingDepositPercent || 0}%</div>
                <div className="text-muted-foreground">Deposit Required</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}