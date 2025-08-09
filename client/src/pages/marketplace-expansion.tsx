import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { HomeRenovationServices } from '@/components/marketplace/home-renovation-services';
import { InteriorDesignConsultation } from '@/components/marketplace/interior-design-consultation';
import { 
  Home, 
  Palette, 
  Wrench, 
  Shield,
  TrendingUp,
  Users,
  Star
} from 'lucide-react';

export default function MarketplaceExpansion() {
  const [activeTab, setActiveTab] = useState('renovation');

  const expansionCategories = [
    {
      id: 'renovation',
      title: 'Home Renovation Services',
      description: 'Professional contractors and specialists beyond furniture',
      icon: <Home className="w-6 h-6" />,
      badge: 'New Category',
      stats: { providers: 156, completed: 1240, rating: 4.8 }
    },
    {
      id: 'design',
      title: 'Interior Design Consultation',
      description: 'Expert design guidance and professional consultation',
      icon: <Palette className="w-6 h-6" />,
      badge: 'Professional',
      stats: { providers: 89, completed: 890, rating: 4.9 }
    },
    {
      id: 'repair',
      title: 'Furniture Repair & Restoration',
      description: 'Restore and repair existing furniture pieces',
      icon: <Wrench className="w-6 h-6" />,
      badge: 'Coming Soon',
      stats: { providers: 45, completed: 320, rating: 4.7 }
    },
    {
      id: 'hardware',
      title: 'Custom Hardware & Fixtures',
      description: 'Specialized hardware, handles, and custom fixtures',
      icon: <Shield className="w-6 h-6" />,
      badge: 'Specialized',
      stats: { providers: 67, completed: 450, rating: 4.8 }
    }
  ];

  const renderOverviewCard = (category: any) => (
    <Card 
      key={category.id} 
      className={`cursor-pointer transition-all hover:shadow-lg ${
        activeTab === category.id ? 'border-primary bg-primary/5' : ''
      }`}
      onClick={() => setActiveTab(category.id)}
    >
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-primary/10 rounded-xl">
              {category.icon}
            </div>
            <div>
              <CardTitle className="text-lg">{category.title}</CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                {category.description}
              </p>
            </div>
          </div>
          <Badge 
            variant={category.badge === 'Coming Soon' ? 'outline' : 'secondary'}
            className={category.badge === 'New Category' ? 'bg-green-100 text-green-800' : ''}
          >
            {category.badge}
          </Badge>
        </div>
      </CardHeader>
      
      <CardContent>
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <div className="flex items-center justify-center gap-1">
              <Users className="w-4 h-4 text-primary" />
              <span className="font-semibold">{category.stats.providers}</span>
            </div>
            <p className="text-xs text-muted-foreground">Providers</p>
          </div>
          <div>
            <div className="flex items-center justify-center gap-1">
              <TrendingUp className="w-4 h-4 text-primary" />
              <span className="font-semibold">{category.stats.completed}</span>
            </div>
            <p className="text-xs text-muted-foreground">Completed</p>
          </div>
          <div>
            <div className="flex items-center justify-center gap-1">
              <Star className="w-4 h-4 text-yellow-500" />
              <span className="font-semibold">{category.stats.rating}</span>
            </div>
            <p className="text-xs text-muted-foreground">Rating</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  const renderComingSoon = (category: any) => (
    <div className="text-center py-16 space-y-6">
      <div className="flex justify-center">
        <div className="p-6 bg-primary/10 rounded-2xl">
          {category.icon}
        </div>
      </div>
      
      <div className="space-y-2">
        <h2 className="text-2xl font-bold">{category.title}</h2>
        <p className="text-muted-foreground max-w-md mx-auto">
          {category.description}
        </p>
        <Badge variant="outline" className="mt-4">
          Coming Soon
        </Badge>
      </div>
      
      <Card className="max-w-md mx-auto">
        <CardContent className="p-6 text-center">
          <h4 className="font-semibold mb-2">Get Notified</h4>
          <p className="text-sm text-muted-foreground mb-4">
            Be the first to know when this service becomes available
          </p>
          <div className="space-y-2">
            <input 
              type="email" 
              placeholder="Enter your email"
              className="w-full px-3 py-2 border rounded-lg"
            />
            <button className="w-full bg-primary text-white py-2 rounded-lg font-medium hover:bg-primary/90 transition-colors">
              Notify Me
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="p-3 bg-primary/10 rounded-xl">
              <TrendingUp className="w-8 h-8 text-primary" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                Marketplace Expansion
              </h1>
              <p className="text-gray-600 dark:text-gray-400">
                Expanding beyond custom furniture to comprehensive home services
              </p>
            </div>
          </div>
        </div>

        {/* Category Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {expansionCategories.map(renderOverviewCard)}
        </div>

        {/* Main Content */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="renovation" className="flex items-center gap-2">
              <Home className="w-4 h-4" />
              <span className="hidden sm:inline">Renovation</span>
            </TabsTrigger>
            <TabsTrigger value="design" className="flex items-center gap-2">
              <Palette className="w-4 h-4" />
              <span className="hidden sm:inline">Design</span>
            </TabsTrigger>
            <TabsTrigger value="repair" className="flex items-center gap-2">
              <Wrench className="w-4 h-4" />
              <span className="hidden sm:inline">Repair</span>
            </TabsTrigger>
            <TabsTrigger value="hardware" className="flex items-center gap-2">
              <Shield className="w-4 h-4" />
              <span className="hidden sm:inline">Hardware</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="renovation" className="space-y-6">
            <HomeRenovationServices />
          </TabsContent>

          <TabsContent value="design" className="space-y-6">
            <InteriorDesignConsultation />
          </TabsContent>

          <TabsContent value="repair" className="space-y-6">
            {renderComingSoon(expansionCategories.find(c => c.id === 'repair'))}
          </TabsContent>

          <TabsContent value="hardware" className="space-y-6">
            {renderComingSoon(expansionCategories.find(c => c.id === 'hardware'))}
          </TabsContent>
        </Tabs>

        {/* Platform Stats */}
        <Card className="bg-gradient-to-r from-primary/10 to-secondary/10">
          <CardContent className="p-8">
            <div className="text-center space-y-4">
              <h3 className="text-2xl font-bold">Growing Platform</h3>
              <p className="text-muted-foreground">
                Built In By For continues to expand beyond furniture into comprehensive home services
              </p>
              
              <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mt-8">
                <div className="text-center">
                  <div className="text-3xl font-bold text-primary mb-2">357</div>
                  <div className="text-sm text-muted-foreground">Total Providers</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-primary mb-2">2,900</div>
                  <div className="text-sm text-muted-foreground">Projects Completed</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-primary mb-2">4.8</div>
                  <div className="text-sm text-muted-foreground">Average Rating</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-primary mb-2">$2.1M</div>
                  <div className="text-sm text-muted-foreground">Platform Volume</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}