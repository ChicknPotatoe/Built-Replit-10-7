import React from 'react';
import { ProfitabilityCalculator } from '@/components/builder/profitability-calculator';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Calculator, 
  TrendingUp, 
  Database, 
  MapPin,
  DollarSign,
  Clock,
  Package
} from 'lucide-react';

export default function BuilderProfitability() {
  const features = [
    {
      icon: <Database className="w-5 h-5" />,
      title: 'Database Pricing',
      description: 'Real material costs from supplier database when available'
    },
    {
      icon: <MapPin className="w-5 h-5" />,
      title: 'Location-Based Prediction',
      description: 'ZIP code based cost prediction when database prices unavailable'
    },
    {
      icon: <Clock className="w-5 h-5" />,
      title: 'Labor Rate Analysis',
      description: 'Regional labor rates and complexity adjustments'
    },
    {
      icon: <Package className="w-5 h-5" />,
      title: 'Delivery Cost Calculation',
      description: 'Distance-based delivery and logistics costs'
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="p-3 bg-primary/10 rounded-xl">
              <Calculator className="w-8 h-8 text-primary" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                Builder Profitability Calculator
              </h1>
              <p className="text-gray-600 dark:text-gray-400">
                Calculate project profitability using database prices and location-based predictions
              </p>
            </div>
          </div>
        </div>

        {/* Features Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {features.map((feature, index) => (
            <Card key={index}>
              <CardContent className="p-4 text-center">
                <div className="flex justify-center mb-3">
                  <div className="p-2 bg-primary/10 rounded-lg">
                    {feature.icon}
                  </div>
                </div>
                <h3 className="font-medium mb-2">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">
                  {feature.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* How It Works */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5" />
              How the Calculator Works
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-primary font-semibold">1</span>
                </div>
                <h4 className="font-medium mb-2">Data Collection</h4>
                <p className="text-sm text-muted-foreground">
                  Searches our database for current material prices in your area. If unavailable, uses location-based prediction models.
                </p>
              </div>
              
              <div className="text-center">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-primary font-semibold">2</span>
                </div>
                <h4 className="font-medium mb-2">Cost Analysis</h4>
                <p className="text-sm text-muted-foreground">
                  Calculates labor rates based on your location and project complexity, plus delivery costs and overhead.
                </p>
              </div>
              
              <div className="text-center">
                <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-primary font-semibold">3</span>
                </div>
                <h4 className="font-medium mb-2">Profit Projection</h4>
                <p className="text-sm text-muted-foreground">
                  Provides detailed breakdown and recommendations to optimize your project profitability.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Calculator Component */}
        <ProfitabilityCalculator />

        {/* Tips */}
        <Card>
          <CardHeader>
            <CardTitle>Profitability Tips</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <h4 className="font-medium text-green-700 dark:text-green-400">Good Profit Margins</h4>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-start gap-2">
                    <Badge variant="outline" className="bg-green-100 text-green-800 text-xs">40%+</Badge>
                    <span>Excellent - Premium positioning with high value delivery</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Badge variant="outline" className="bg-yellow-100 text-yellow-800 text-xs">25-39%</Badge>
                    <span>Good - Healthy margins for sustainable business</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Badge variant="outline" className="bg-orange-100 text-orange-800 text-xs">15-24%</Badge>
                    <span>Fair - Acceptable but room for improvement</span>
                  </li>
                </ul>
              </div>
              
              <div className="space-y-3">
                <h4 className="font-medium text-blue-700 dark:text-blue-400">Optimization Strategies</h4>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li>• Source materials locally to reduce delivery costs</li>
                  <li>• Build relationships with suppliers for better pricing</li>
                  <li>• Factor complexity accurately - underestimating hurts margins</li>
                  <li>• Consider minimum project sizes for profitability</li>
                  <li>• Track actual vs. estimated costs to improve accuracy</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}