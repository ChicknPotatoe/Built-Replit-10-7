import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { 
  Calculator, 
  DollarSign, 
  TrendingUp, 
  TrendingDown,
  Plus,
  Minus,
  MapPin,
  Clock,
  Package,
  Truck,
  AlertTriangle,
  CheckCircle,
  Info
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useMutation } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';

interface Material {
  materialName: string;
  category: string;
  quantity: number;
  unit: string;
}

interface ProfitabilityResult {
  totalRevenue: number;
  costs: {
    materials: number;
    labor: number;
    delivery: number;
    overhead: number;
    total: number;
  };
  grossProfit: number;
  profitMargin: number;
  breakdown: {
    materialBreakdown: Array<{
      material: string;
      quantity: number;
      unitPrice: number;
      total: number;
      source: 'database' | 'predicted';
    }>;
    laborBreakdown: {
      hourlyRate: number;
      hours: number;
      total: number;
      source: 'database' | 'predicted';
    };
    deliveryBreakdown: {
      distance: number;
      baseRate: number;
      perMileRate: number;
      total: number;
      source: 'database' | 'predicted';
    };
  };
  recommendations: string[];
  confidence: number;
}

export function ProfitabilityCalculator() {
  const [projectName, setProjectName] = useState('');
  const [builderZip, setBuilderZip] = useState('');
  const [customerZip, setCustomerZip] = useState('');
  const [estimatedHours, setEstimatedHours] = useState<number>(0);
  const [quotedPrice, setQuotedPrice] = useState<number>(0);
  const [complexity, setComplexity] = useState<'simple' | 'moderate' | 'complex'>('moderate');
  const [rushOrder, setRushOrder] = useState(false);
  const [customDesign, setCustomDesign] = useState(false);
  const [materials, setMaterials] = useState<Material[]>([
    { materialName: '', category: 'wood', quantity: 0, unit: 'board_foot' }
  ]);
  const [result, setResult] = useState<ProfitabilityResult | null>(null);

  const { toast } = useToast();

  const calculateProfitabilityMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest('POST', '/api/builder/calculate-profitability', data);
      return response.json();
    },
    onSuccess: (data) => {
      setResult(data);
      toast({
        title: "Profitability calculated",
        description: `Profit margin: ${data.profitMargin.toFixed(1)}%`
      });
    },
    onError: (error) => {
      toast({
        title: "Calculation failed",
        description: "Please check your inputs and try again",
        variant: "destructive"
      });
    }
  });

  const addMaterial = () => {
    setMaterials([...materials, { materialName: '', category: 'wood', quantity: 0, unit: 'board_foot' }]);
  };

  const removeMaterial = (index: number) => {
    if (materials.length > 1) {
      setMaterials(materials.filter((_, i) => i !== index));
    }
  };

  const updateMaterial = (index: number, field: keyof Material, value: any) => {
    const updated = materials.map((material, i) => 
      i === index ? { ...material, [field]: value } : material
    );
    setMaterials(updated);
  };

  const calculateProfitability = () => {
    if (!projectName || !builderZip || !customerZip || !estimatedHours || !quotedPrice) {
      toast({
        title: "Missing information",
        description: "Please fill in all required fields",
        variant: "destructive"
      });
      return;
    }

    const filteredMaterials = materials.filter(m => m.materialName && m.quantity > 0);
    
    calculateProfitabilityMutation.mutate({
      projectName,
      builderZip,
      customerZip,
      estimatedHours,
      quotedPrice,
      materials: filteredMaterials,
      complexity,
      rushOrder,
      customDesign
    });
  };

  const getProfitMarginColor = (margin: number) => {
    if (margin >= 40) return 'text-green-600 bg-green-50';
    if (margin >= 25) return 'text-yellow-600 bg-yellow-50';
    return 'text-red-600 bg-red-50';
  };

  const getProfitMarginLabel = (margin: number) => {
    if (margin >= 40) return 'Excellent';
    if (margin >= 25) return 'Good';
    if (margin >= 15) return 'Fair';
    return 'Poor';
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calculator className="w-5 h-5" />
            Builder Profitability Calculator
          </CardTitle>
          <p className="text-muted-foreground">
            Calculate potential profits using database prices and location-based predictions
          </p>
        </CardHeader>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input Form */}
        <Card>
          <CardHeader>
            <CardTitle>Project Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Basic Project Info */}
            <div className="space-y-4">
              <div>
                <Label htmlFor="project-name">Project Name *</Label>
                <Input
                  id="project-name"
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  placeholder="e.g., Custom Dining Table"
                  data-testid="input-project-name"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="builder-zip">Your ZIP Code *</Label>
                  <Input
                    id="builder-zip"
                    value={builderZip}
                    onChange={(e) => setBuilderZip(e.target.value)}
                    placeholder="12345"
                    data-testid="input-builder-zip"
                  />
                </div>
                <div>
                  <Label htmlFor="customer-zip">Customer ZIP Code *</Label>
                  <Input
                    id="customer-zip"
                    value={customerZip}
                    onChange={(e) => setCustomerZip(e.target.value)}
                    placeholder="54321"
                    data-testid="input-customer-zip"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="estimated-hours">Estimated Hours *</Label>
                  <Input
                    id="estimated-hours"
                    type="number"
                    value={estimatedHours || ''}
                    onChange={(e) => setEstimatedHours(Number(e.target.value))}
                    placeholder="40"
                    data-testid="input-estimated-hours"
                  />
                </div>
                <div>
                  <Label htmlFor="quoted-price">Quoted Price *</Label>
                  <Input
                    id="quoted-price"
                    type="number"
                    value={quotedPrice || ''}
                    onChange={(e) => setQuotedPrice(Number(e.target.value))}
                    placeholder="2500"
                    data-testid="input-quoted-price"
                  />
                </div>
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
              </div>

              <div className="flex gap-4">
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rushOrder}
                    onChange={(e) => setRushOrder(e.target.checked)}
                    className="rounded"
                  />
                  <span className="text-sm">Rush Order</span>
                </label>
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={customDesign}
                    onChange={(e) => setCustomDesign(e.target.checked)}
                    className="rounded"
                  />
                  <span className="text-sm">Custom Design</span>
                </label>
              </div>
            </div>

            <Separator />

            {/* Materials */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label>Materials</Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addMaterial}
                  data-testid="button-add-material"
                >
                  <Plus className="w-4 h-4 mr-1" />
                  Add Material
                </Button>
              </div>

              {materials.map((material, index) => (
                <Card key={index} className="p-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Material {index + 1}</span>
                      {materials.length > 1 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeMaterial(index)}
                        >
                          <Minus className="w-4 h-4" />
                        </Button>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <Input
                        placeholder="Material name"
                        value={material.materialName}
                        onChange={(e) => updateMaterial(index, 'materialName', e.target.value)}
                        data-testid={`input-material-name-${index}`}
                      />
                      <Select 
                        value={material.category} 
                        onValueChange={(value) => updateMaterial(index, 'category', value)}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="wood">Wood</SelectItem>
                          <SelectItem value="hardware">Hardware</SelectItem>
                          <SelectItem value="finish">Finish</SelectItem>
                          <SelectItem value="fabric">Fabric</SelectItem>
                          <SelectItem value="metal">Metal</SelectItem>
                          <SelectItem value="glass">Glass</SelectItem>
                          <SelectItem value="other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <Input
                        type="number"
                        placeholder="Quantity"
                        value={material.quantity || ''}
                        onChange={(e) => updateMaterial(index, 'quantity', Number(e.target.value))}
                        data-testid={`input-material-quantity-${index}`}
                      />
                      <Select 
                        value={material.unit} 
                        onValueChange={(value) => updateMaterial(index, 'unit', value)}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="board_foot">Board Foot</SelectItem>
                          <SelectItem value="square_foot">Square Foot</SelectItem>
                          <SelectItem value="linear_foot">Linear Foot</SelectItem>
                          <SelectItem value="piece">Piece</SelectItem>
                          <SelectItem value="gallon">Gallon</SelectItem>
                          <SelectItem value="pound">Pound</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </Card>
              ))}
            </div>

            <Button
              onClick={calculateProfitability}
              disabled={calculateProfitabilityMutation.isPending}
              className="w-full"
              data-testid="button-calculate"
            >
              {calculateProfitabilityMutation.isPending ? (
                <>
                  <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2" />
                  Calculating...
                </>
              ) : (
                <>
                  <Calculator className="w-4 h-4 mr-2" />
                  Calculate Profitability
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Results */}
        {result && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5" />
                  Profitability Analysis
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary" className="flex items-center gap-1">
                    <Info className="w-3 h-3" />
                    {result.confidence}% Confidence
                  </Badge>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Key Metrics */}
              <div className="grid grid-cols-2 gap-4">
                <Card className="p-4">
                  <div className="text-center">
                    <DollarSign className="w-6 h-6 mx-auto mb-2 text-primary" />
                    <div className="text-2xl font-bold text-green-600">
                      ${result.grossProfit.toLocaleString()}
                    </div>
                    <p className="text-sm text-muted-foreground">Gross Profit</p>
                  </div>
                </Card>

                <Card className={`p-4 ${getProfitMarginColor(result.profitMargin)}`}>
                  <div className="text-center">
                    <div className="flex items-center justify-center mb-2">
                      {result.profitMargin >= 25 ? (
                        <TrendingUp className="w-6 h-6" />
                      ) : (
                        <TrendingDown className="w-6 h-6" />
                      )}
                    </div>
                    <div className="text-2xl font-bold">
                      {result.profitMargin.toFixed(1)}%
                    </div>
                    <p className="text-sm">
                      {getProfitMarginLabel(result.profitMargin)} Margin
                    </p>
                  </div>
                </Card>
              </div>

              {/* Cost Breakdown */}
              <div className="space-y-4">
                <h4 className="font-medium">Cost Breakdown</h4>
                
                <div className="space-y-2">
                  <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                    <div className="flex items-center gap-2">
                      <Package className="w-4 h-4" />
                      <span>Materials</span>
                      <Badge variant="outline" className="text-xs">
                        {result.breakdown.materialBreakdown.filter(m => m.source === 'database').length} DB / 
                        {result.breakdown.materialBreakdown.filter(m => m.source === 'predicted').length} Predicted
                      </Badge>
                    </div>
                    <span className="font-medium">${result.costs.materials.toLocaleString()}</span>
                  </div>

                  <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4" />
                      <span>Labor ({result.breakdown.laborBreakdown.hours}h @ ${result.breakdown.laborBreakdown.hourlyRate}/h)</span>
                      <Badge variant="outline" className="text-xs">
                        {result.breakdown.laborBreakdown.source === 'database' ? 'DB' : 'Predicted'}
                      </Badge>
                    </div>
                    <span className="font-medium">${result.costs.labor.toLocaleString()}</span>
                  </div>

                  <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                    <div className="flex items-center gap-2">
                      <Truck className="w-4 h-4" />
                      <span>Delivery ({result.breakdown.deliveryBreakdown.distance} miles)</span>
                      <Badge variant="outline" className="text-xs">
                        {result.breakdown.deliveryBreakdown.source === 'database' ? 'DB' : 'Predicted'}
                      </Badge>
                    </div>
                    <span className="font-medium">${result.costs.delivery.toLocaleString()}</span>
                  </div>

                  <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4" />
                      <span>Overhead & Tools</span>
                    </div>
                    <span className="font-medium">${result.costs.overhead.toLocaleString()}</span>
                  </div>

                  <Separator />

                  <div className="flex items-center justify-between p-3 bg-primary/10 rounded-lg font-semibold">
                    <span>Total Costs</span>
                    <span>${result.costs.total.toLocaleString()}</span>
                  </div>
                </div>
              </div>

              {/* Recommendations */}
              {result.recommendations.length > 0 && (
                <div className="space-y-3">
                  <h4 className="font-medium">Recommendations</h4>
                  <div className="space-y-2">
                    {result.recommendations.map((rec, index) => (
                      <div key={index} className="flex items-start gap-2 p-3 bg-blue-50 dark:bg-blue-950 rounded-lg">
                        <AlertTriangle className="w-4 h-4 text-blue-600 mt-0.5" />
                        <span className="text-sm text-blue-800 dark:text-blue-200">{rec}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Profit Status */}
              <Card className={result.profitMargin >= 20 ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    {result.profitMargin >= 20 ? (
                      <CheckCircle className="w-6 h-6 text-green-600" />
                    ) : (
                      <AlertTriangle className="w-6 h-6 text-red-600" />
                    )}
                    <div>
                      <h5 className="font-medium">
                        {result.profitMargin >= 20 ? 'Profitable Project' : 'Review Needed'}
                      </h5>
                      <p className="text-sm text-muted-foreground">
                        {result.profitMargin >= 20 
                          ? 'This project meets profitability targets'
                          : 'Consider adjusting pricing or reducing costs'
                        }
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}