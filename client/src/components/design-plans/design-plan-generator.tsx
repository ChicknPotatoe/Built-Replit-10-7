import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  Wand2, 
  Image, 
  Clock, 
  CheckCircle2,
  Circle,
  Play,
  Pause,
  Camera,
  Upload,
  Calendar,
  Target,
  Lightbulb,
  Settings
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';

interface DesignPlanGeneratorProps {
  onPlanGenerated?: (planId: number) => void;
}

interface GeneratedStep {
  stepNumber: number;
  title: string;
  description: string;
  estimatedHours: number;
}

export function DesignPlanGenerator({ onPlanGenerated }: DesignPlanGeneratorProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [designImageUrl, setDesignImageUrl] = useState('');
  const [complexity, setComplexity] = useState<'simple' | 'moderate' | 'complex'>('moderate');
  const [materials, setMaterials] = useState<string[]>([]);
  const [materialInput, setMaterialInput] = useState('');
  const [specialRequirements, setSpecialRequirements] = useState('');
  const [generatedSteps, setGeneratedSteps] = useState<GeneratedStep[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const generateStepsMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest('POST', '/api/design-plans/generate-steps', data);
      return response.json();
    },
    onSuccess: (data) => {
      setGeneratedSteps(data.steps);
      toast({
        title: "Steps generated",
        description: `Created ${data.steps.length} build steps with AI assistance`
      });
    },
    onError: () => {
      toast({
        title: "Generation failed",
        description: "Unable to generate build steps. Please try again.",
        variant: "destructive"
      });
    }
  });

  const createPlanMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest('POST', '/api/design-plans', data);
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Design plan created",
        description: "Build plan saved successfully with all steps"
      });
      queryClient.invalidateQueries({ queryKey: ['/api/design-plans'] });
      onPlanGenerated?.(data.id);
      // Reset form
      setTitle('');
      setDescription('');
      setDesignImageUrl('');
      setMaterials([]);
      setSpecialRequirements('');
      setGeneratedSteps([]);
    },
    onError: () => {
      toast({
        title: "Save failed",
        description: "Unable to save design plan. Please try again.",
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

  const generateSteps = async () => {
    if (!title.trim()) {
      toast({
        title: "Missing information",
        description: "Please provide a project title",
        variant: "destructive"
      });
      return;
    }

    setIsGenerating(true);
    try {
      await generateStepsMutation.mutateAsync({
        title,
        description,
        designImageUrl,
        complexity,
        materials,
        specialRequirements
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const savePlan = async () => {
    if (generatedSteps.length === 0) {
      toast({
        title: "No steps generated",
        description: "Please generate build steps first",
        variant: "destructive"
      });
      return;
    }

    const totalEstimatedHours = generatedSteps.reduce((sum, step) => sum + step.estimatedHours, 0);
    
    await createPlanMutation.mutateAsync({
      title,
      description,
      designImageUrl,
      totalEstimatedHours,
      aiGenerated: true,
      status: 'draft',
      steps: generatedSteps
    });
  };

  const getTotalEstimatedHours = () => {
    return generatedSteps.reduce((sum, step) => sum + step.estimatedHours, 0);
  };

  const getComplexityColor = (complexity: string) => {
    switch (complexity) {
      case 'simple': return 'bg-green-100 text-green-800';
      case 'moderate': return 'bg-yellow-100 text-yellow-800';
      case 'complex': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Wand2 className="w-5 h-5" />
            AI Design Plan Generator
          </CardTitle>
          <p className="text-muted-foreground">
            Create detailed build plans with AI-generated steps, time estimates, and progress tracking
          </p>
        </CardHeader>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input Form */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lightbulb className="w-5 h-5" />
              Project Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="title">Project Title *</Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Custom Oak Dining Table"
                data-testid="input-project-title"
              />
            </div>

            <div>
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Detailed project description..."
                rows={3}
                data-testid="textarea-description"
              />
            </div>

            <div>
              <Label htmlFor="design-image">Design Image URL</Label>
              <Input
                id="design-image"
                value={designImageUrl}
                onChange={(e) => setDesignImageUrl(e.target.value)}
                placeholder="https://example.com/design.jpg"
                data-testid="input-design-image"
              />
              {designImageUrl && (
                <div className="mt-2">
                  <img 
                    src={designImageUrl} 
                    alt="Design preview" 
                    className="w-full max-w-sm h-32 object-cover rounded-lg border"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                    }}
                  />
                </div>
              )}
            </div>

            <div>
              <Label htmlFor="complexity">Project Complexity</Label>
              <Select value={complexity} onValueChange={(value: any) => setComplexity(value)}>
                <SelectTrigger data-testid="select-complexity">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="simple">Simple</SelectItem>
                  <SelectItem value="moderate">Moderate</SelectItem>
                  <SelectItem value="complex">Complex</SelectItem>
                </SelectContent>
              </Select>
              <div className="mt-1">
                <Badge className={getComplexityColor(complexity)}>
                  {complexity.charAt(0).toUpperCase() + complexity.slice(1)}
                </Badge>
              </div>
            </div>

            <div>
              <Label>Materials</Label>
              <div className="flex gap-2 mb-2">
                <Input
                  value={materialInput}
                  onChange={(e) => setMaterialInput(e.target.value)}
                  placeholder="e.g., Oak wood, Steel brackets"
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

            <div>
              <Label htmlFor="special-requirements">Special Requirements</Label>
              <Textarea
                id="special-requirements"
                value={specialRequirements}
                onChange={(e) => setSpecialRequirements(e.target.value)}
                placeholder="Any special tools, techniques, or considerations..."
                rows={2}
              />
            </div>

            <Button
              onClick={generateSteps}
              disabled={isGenerating || !title.trim()}
              className="w-full"
              data-testid="button-generate-steps"
            >
              {isGenerating ? (
                <>
                  <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2" />
                  Generating Steps...
                </>
              ) : (
                <>
                  <Wand2 className="w-4 h-4 mr-2" />
                  Generate AI Build Steps
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Generated Steps */}
        {generatedSteps.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Settings className="w-5 h-5" />
                  Generated Build Steps
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {getTotalEstimatedHours().toFixed(1)}h total
                  </Badge>
                  <Badge variant="outline">
                    {generatedSteps.length} steps
                  </Badge>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {generatedSteps.map((step, index) => (
                  <Card key={index} className="p-4">
                    <div className="flex items-start gap-3">
                      <div className="flex-shrink-0 w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                        <span className="text-sm font-medium text-primary">{step.stepNumber}</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium text-sm">{step.title}</h4>
                        <p className="text-sm text-muted-foreground mt-1">{step.description}</p>
                        <div className="flex items-center gap-2 mt-2">
                          <Badge variant="outline" className="flex items-center gap-1 text-xs">
                            <Clock className="w-3 h-3" />
                            {step.estimatedHours}h
                          </Badge>
                        </div>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>

              <Separator />

              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                  <div>
                    <h4 className="font-medium">Total Project Estimate</h4>
                    <p className="text-sm text-muted-foreground">
                      {generatedSteps.length} steps • {getTotalEstimatedHours().toFixed(1)} hours
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-semibold">{getTotalEstimatedHours().toFixed(1)}h</div>
                    <div className="text-xs text-muted-foreground">
                      ~{Math.ceil(getTotalEstimatedHours() / 8)} work days
                    </div>
                  </div>
                </div>

                <Button
                  onClick={savePlan}
                  disabled={createPlanMutation.isPending}
                  className="w-full"
                  data-testid="button-save-plan"
                >
                  {createPlanMutation.isPending ? (
                    <>
                      <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2" />
                      Saving Plan...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4 mr-2" />
                      Save Design Plan
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}