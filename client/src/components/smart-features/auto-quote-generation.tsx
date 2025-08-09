import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Calculator, 
  Clock, 
  DollarSign, 
  TrendingUp, 
  CheckCircle, 
  AlertTriangle,
  Zap 
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useMutation } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';

interface ProjectDetails {
  category: string;
  dimensions: string;
  materials: string[];
  complexity: 'simple' | 'moderate' | 'complex';
  customFeatures: string[];
  timeline: 'urgent' | 'normal' | 'flexible';
  budget: number;
}

interface QuoteBreakdown {
  materials: number;
  labor: number;
  design: number;
  overhead: number;
  total: number;
  timeEstimate: number; // in hours
  confidence: number; // 0-100%
}

interface AutoQuoteGenerationProps {
  projectDetails: ProjectDetails;
  builderId?: number;
  builderRate?: number;
  onQuoteGenerated?: (quote: QuoteBreakdown) => void;
}

export function AutoQuoteGeneration({ 
  projectDetails, 
  builderId, 
  builderRate = 75,
  onQuoteGenerated 
}: AutoQuoteGenerationProps) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [quote, setQuote] = useState<QuoteBreakdown | null>(null);
  const [analysisSteps, setAnalysisSteps] = useState<string[]>([]);
  
  const { toast } = useToast();

  const generateQuoteMutation = useMutation({
    mutationFn: async (details: ProjectDetails) => {
      const response = await apiRequest('POST', '/api/quotes/generate', {
        projectDetails: details,
        builderId,
        builderRate
      });
      return response.json();
    },
    onSuccess: (data) => {
      setQuote(data.quote);
      onQuoteGenerated?.(data.quote);
      
      toast({
        title: "Quote generated successfully",
        description: `Estimated total: $${data.quote.total.toLocaleString()}`
      });
    },
    onError: (error) => {
      toast({
        title: "Quote generation failed",
        description: "Please try again or contact support",
        variant: "destructive"
      });
    }
  });

  const generateQuote = async () => {
    setIsGenerating(true);
    setProgress(0);
    setAnalysisSteps([]);
    
    // Simulate analysis steps with progress
    const steps = [
      'Analyzing project requirements...',
      'Calculating material costs...',
      'Estimating labor hours...',
      'Factoring in complexity...',
      'Applying market adjustments...',
      'Finalizing quote...'
    ];
    
    for (let i = 0; i < steps.length; i++) {
      setAnalysisSteps(prev => [...prev, steps[i]]);
      setProgress((i + 1) * 100 / steps.length);
      
      // Simulate processing time
      await new Promise(resolve => setTimeout(resolve, 800));
    }
    
    // Generate the actual quote
    generateQuoteMutation.mutate(projectDetails);
    setIsGenerating(false);
  };

  const getComplexityMultiplier = (complexity: string) => {
    switch (complexity) {
      case 'simple': return 1.0;
      case 'moderate': return 1.3;
      case 'complex': return 1.7;
      default: return 1.0;
    }
  };

  const getTimelineMultiplier = (timeline: string) => {
    switch (timeline) {
      case 'urgent': return 1.5; // Rush fee
      case 'normal': return 1.0;
      case 'flexible': return 0.9; // Discount for flexible timeline
      default: return 1.0;
    }
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 80) return 'text-green-600';
    if (confidence >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  if (!quote && !isGenerating) {
    return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calculator className="w-5 h-5" />
            AI Quote Generation
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="bg-muted p-4 rounded-lg">
            <h4 className="font-medium mb-2">Project Summary</h4>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-muted-foreground">Category:</span>
                <p className="font-medium">{projectDetails.category}</p>
              </div>
              <div>
                <span className="text-muted-foreground">Complexity:</span>
                <Badge variant={projectDetails.complexity === 'complex' ? 'destructive' : 'secondary'}>
                  {projectDetails.complexity}
                </Badge>
              </div>
              <div>
                <span className="text-muted-foreground">Timeline:</span>
                <p className="font-medium capitalize">{projectDetails.timeline}</p>
              </div>
              <div>
                <span className="text-muted-foreground">Materials:</span>
                <p className="font-medium">{projectDetails.materials.join(', ')}</p>
              </div>
            </div>
          </div>
          
          <Button 
            onClick={generateQuote} 
            className="w-full"
            data-testid="button-generate-quote"
          >
            <Zap className="w-4 h-4 mr-2" />
            Generate AI Quote
          </Button>
          
          <div className="text-xs text-muted-foreground text-center">
            Quote will be generated using AI analysis of similar projects and current market rates
          </div>
        </CardContent>
      </Card>
    );
  }

  if (isGenerating) {
    return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calculator className="w-5 h-5" />
            Generating Quote...
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Progress value={progress} className="w-full" />
          
          <div className="space-y-2">
            {analysisSteps.map((step, index) => (
              <div key={index} className="flex items-center gap-2 text-sm">
                <CheckCircle className="w-4 h-4 text-green-600" />
                {step}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Calculator className="w-5 h-5" />
            AI-Generated Quote
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Confidence:</span>
            <span className={`font-medium ${getConfidenceColor(quote!.confidence)}`}>
              {quote!.confidence}%
            </span>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Total Quote */}
        <div className="bg-primary/10 border border-primary/20 rounded-lg p-6 text-center">
          <div className="text-3xl font-bold text-primary mb-2">
            ${quote!.total.toLocaleString()}
          </div>
          <div className="flex items-center justify-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-1">
              <Clock className="w-4 h-4" />
              {quote!.timeEstimate} hours
            </div>
            <div className="flex items-center gap-1">
              <TrendingUp className="w-4 h-4" />
              {Math.round(quote!.timeEstimate / 8)} days
            </div>
          </div>
        </div>

        {/* Quote Breakdown */}
        <div className="space-y-4">
          <h4 className="font-medium">Cost Breakdown</h4>
          
          <div className="space-y-3">
            <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
              <span className="font-medium">Materials</span>
              <span>${quote!.materials.toLocaleString()}</span>
            </div>
            
            <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
              <span className="font-medium">Labor ({quote!.timeEstimate}h @ ${builderRate}/h)</span>
              <span>${quote!.labor.toLocaleString()}</span>
            </div>
            
            <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
              <span className="font-medium">Design & Planning</span>
              <span>${quote!.design.toLocaleString()}</span>
            </div>
            
            <div className="flex justify-between items-center p-3 bg-muted rounded-lg">
              <span className="font-medium">Overhead & Tools</span>
              <span>${quote!.overhead.toLocaleString()}</span>
            </div>
            
            <div className="border-t pt-3">
              <div className="flex justify-between items-center font-bold text-lg">
                <span>Total Estimate</span>
                <span>${quote!.total.toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Factors Considered */}
        <div className="space-y-3">
          <h4 className="font-medium">Factors Considered</h4>
          
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="flex items-center gap-2">
              <Badge variant="secondary">
                Complexity: {projectDetails.complexity}
              </Badge>
              <span className="text-muted-foreground">
                +{Math.round((getComplexityMultiplier(projectDetails.complexity) - 1) * 100)}%
              </span>
            </div>
            
            <div className="flex items-center gap-2">
              <Badge variant="secondary">
                Timeline: {projectDetails.timeline}
              </Badge>
              <span className="text-muted-foreground">
                {getTimelineMultiplier(projectDetails.timeline) > 1 ? '+' : ''}
                {Math.round((getTimelineMultiplier(projectDetails.timeline) - 1) * 100)}%
              </span>
            </div>
          </div>
        </div>

        {/* Confidence Indicators */}
        <div className="bg-muted/50 p-4 rounded-lg">
          <div className="flex items-start gap-3">
            {quote!.confidence >= 80 ? (
              <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
            ) : (
              <AlertTriangle className="w-5 h-5 text-yellow-600 mt-0.5" />
            )}
            
            <div className="flex-1">
              <h5 className="font-medium mb-1">
                {quote!.confidence >= 80 ? 'High Confidence Quote' : 'Estimated Quote'}
              </h5>
              <p className="text-sm text-muted-foreground">
                {quote!.confidence >= 80 
                  ? 'Based on similar completed projects with strong data confidence.'
                  : 'Estimate based on available data. Final quote may vary after detailed consultation.'
                }
              </p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3">
          <Button className="flex-1" data-testid="button-accept-quote">
            <CheckCircle className="w-4 h-4 mr-2" />
            Accept Quote
          </Button>
          
          <Button variant="outline" onClick={() => setQuote(null)} data-testid="button-regenerate-quote">
            <Calculator className="w-4 h-4 mr-2" />
            Regenerate
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}