import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Home, 
  Wrench, 
  Paintbrush, 
  Zap, 
  Droplets, 
  Thermometer,
  Shield,
  Star,
  MapPin,
  Phone,
  ChevronRight
} from 'lucide-react';

interface RenovationService {
  id: string;
  category: 'electrical' | 'plumbing' | 'painting' | 'hvac' | 'roofing' | 'flooring' | 'kitchen' | 'bathroom';
  title: string;
  description: string;
  provider: {
    name: string;
    rating: number;
    reviewCount: number;
    certified: boolean;
    location: string;
    phone: string;
  };
  pricing: {
    type: 'hourly' | 'fixed' | 'quote';
    min: number;
    max?: number;
    unit?: string;
  };
  availability: 'immediate' | 'within_week' | 'within_month';
  features: string[];
  images: string[];
}

export function HomeRenovationServices() {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'rating' | 'price' | 'availability'>('rating');

  // Mock data for renovation services
  const services: RenovationService[] = [
    {
      id: '1',
      category: 'electrical',
      title: 'Complete Electrical Rewiring',
      description: 'Full home electrical system upgrade with modern panels and smart home integration',
      provider: {
        name: 'Elite Electric Solutions',
        rating: 4.9,
        reviewCount: 127,
        certified: true,
        location: 'Downtown Area',
        phone: '(555) 123-4567'
      },
      pricing: {
        type: 'quote',
        min: 2500,
        max: 8000
      },
      availability: 'within_week',
      features: ['Licensed & Insured', 'Smart Home Ready', '24/7 Emergency', 'Warranty Included'],
      images: ['/images/electrical-work.jpg']
    },
    {
      id: '2',
      category: 'plumbing',
      title: 'Bathroom Plumbing Renovation',
      description: 'Complete bathroom plumbing installation including fixtures, pipes, and water systems',
      provider: {
        name: 'Pro Plumbing Services',
        rating: 4.7,
        reviewCount: 89,
        certified: true,
        location: 'West Side',
        phone: '(555) 987-6543'
      },
      pricing: {
        type: 'fixed',
        min: 1800,
        max: 3500
      },
      availability: 'within_month',
      features: ['Water Quality Testing', 'Leak Detection', 'Fixture Installation', 'Pipe Replacement'],
      images: ['/images/bathroom-plumbing.jpg']
    },
    {
      id: '3',
      category: 'kitchen',
      title: 'Kitchen Renovation Package',
      description: 'Complete kitchen transformation including cabinets, countertops, and appliance installation',
      provider: {
        name: 'Dream Kitchen Designs',
        rating: 5.0,
        reviewCount: 156,
        certified: true,
        location: 'North District',
        phone: '(555) 456-7890'
      },
      pricing: {
        type: 'quote',
        min: 15000,
        max: 45000
      },
      availability: 'within_month',
      features: ['3D Design', 'Custom Cabinets', 'Stone Countertops', 'Professional Installation'],
      images: ['/images/kitchen-renovation.jpg']
    },
    {
      id: '4',
      category: 'painting',
      title: 'Interior & Exterior Painting',
      description: 'Professional painting services with premium materials and color consultation',
      provider: {
        name: 'Perfect Paint Pros',
        rating: 4.8,
        reviewCount: 203,
        certified: true,
        location: 'City Center',
        phone: '(555) 321-0987'
      },
      pricing: {
        type: 'hourly',
        min: 45,
        unit: 'per hour'
      },
      availability: 'immediate',
      features: ['Color Consultation', 'Premium Paint', 'Surface Prep', 'Clean-up Included'],
      images: ['/images/painting-service.jpg']
    }
  ];

  const categories = [
    { id: 'all', name: 'All Services', icon: <Home className="w-4 h-4" /> },
    { id: 'electrical', name: 'Electrical', icon: <Zap className="w-4 h-4" /> },
    { id: 'plumbing', name: 'Plumbing', icon: <Droplets className="w-4 h-4" /> },
    { id: 'painting', name: 'Painting', icon: <Paintbrush className="w-4 h-4" /> },
    { id: 'hvac', name: 'HVAC', icon: <Thermometer className="w-4 h-4" /> },
    { id: 'kitchen', name: 'Kitchen', icon: <Wrench className="w-4 h-4" /> },
    { id: 'bathroom', name: 'Bathroom', icon: <Wrench className="w-4 h-4" /> },
    { id: 'roofing', name: 'Roofing', icon: <Shield className="w-4 h-4" /> },
    { id: 'flooring', name: 'Flooring', icon: <Home className="w-4 h-4" /> }
  ];

  const getServiceIcon = (category: string) => {
    const categoryData = categories.find(cat => cat.id === category);
    return categoryData?.icon || <Wrench className="w-5 h-5" />;
  };

  const getAvailabilityBadge = (availability: string) => {
    switch (availability) {
      case 'immediate': return <Badge className="bg-green-100 text-green-800">Available Now</Badge>;
      case 'within_week': return <Badge variant="secondary">Within 1 Week</Badge>;
      case 'within_month': return <Badge variant="outline">Within 1 Month</Badge>;
      default: return <Badge variant="outline">Contact for Availability</Badge>;
    }
  };

  const getPricingDisplay = (pricing: RenovationService['pricing']) => {
    switch (pricing.type) {
      case 'hourly': return `$${pricing.min}/${pricing.unit}`;
      case 'fixed': return `$${pricing.min.toLocaleString()}${pricing.max ? ` - $${pricing.max.toLocaleString()}` : ''}`;
      case 'quote': return `$${pricing.min.toLocaleString()}${pricing.max ? ` - $${pricing.max.toLocaleString()}` : '+'} (Quote)`;
      default: return 'Contact for Pricing';
    }
  };

  const filteredServices = services.filter(service => {
    const matchesCategory = selectedCategory === 'all' || service.category === selectedCategory;
    const matchesSearch = searchQuery === '' || 
      service.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      service.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      service.provider.name.toLowerCase().includes(searchQuery.toLowerCase());
    
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="w-full space-y-6">
      {/* Header */}
      <div className="text-center space-y-4">
        <div className="flex items-center justify-center gap-3 mb-4">
          <div className="p-3 bg-primary/10 rounded-xl">
            <Home className="w-8 h-8 text-primary" />
          </div>
          <div>
            <h1 className="text-3xl font-bold">Home Renovation Services</h1>
            <p className="text-muted-foreground">Professional services beyond custom furniture</p>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-1">
          <Input
            placeholder="Search services, providers, or specialties..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full"
            data-testid="input-search-services"
          />
        </div>
        
        <Select value={sortBy} onValueChange={(value: any) => setSortBy(value)}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="rating">Rating</SelectItem>
            <SelectItem value="price">Price</SelectItem>
            <SelectItem value="availability">Availability</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Category Tabs */}
      <div className="flex flex-wrap gap-2">
        {categories.map(category => (
          <Button
            key={category.id}
            variant={selectedCategory === category.id ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedCategory(category.id)}
            className="flex items-center gap-2"
            data-testid={`button-category-${category.id}`}
          >
            {category.icon}
            {category.name}
          </Button>
        ))}
      </div>

      {/* Services Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredServices.length > 0 ? (
          filteredServices.map(service => (
            <Card key={service.id} className="h-full hover:shadow-lg transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      {getServiceIcon(service.category)}
                    </div>
                    <div>
                      <CardTitle className="text-lg line-clamp-2">{service.title}</CardTitle>
                      <div className="flex items-center gap-2 mt-1">
                        <div className="flex items-center gap-1">
                          <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                          <span className="text-sm font-medium">{service.provider.rating}</span>
                          <span className="text-xs text-muted-foreground">({service.provider.reviewCount})</span>
                        </div>
                        {service.provider.certified && (
                          <Badge variant="secondary" className="text-xs">Certified</Badge>
                        )}
                      </div>
                    </div>
                  </div>
                  {getAvailabilityBadge(service.availability)}
                </div>
              </CardHeader>
              
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground line-clamp-2">
                  {service.description}
                </p>

                {/* Provider Info */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm">
                    <Wrench className="w-4 h-4" />
                    <span className="font-medium">{service.provider.name}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <MapPin className="w-4 h-4" />
                    <span>{service.provider.location}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Phone className="w-4 h-4" />
                    <span>{service.provider.phone}</span>
                  </div>
                </div>

                {/* Features */}
                <div className="space-y-2">
                  <h5 className="text-sm font-medium">Key Features:</h5>
                  <div className="flex flex-wrap gap-1">
                    {service.features.slice(0, 3).map((feature, index) => (
                      <Badge key={index} variant="outline" className="text-xs">
                        {feature}
                      </Badge>
                    ))}
                    {service.features.length > 3 && (
                      <Badge variant="outline" className="text-xs">
                        +{service.features.length - 3} more
                      </Badge>
                    )}
                  </div>
                </div>

                {/* Pricing */}
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-sm text-muted-foreground">Pricing:</span>
                    <p className="font-semibold text-primary">
                      {getPricingDisplay(service.pricing)}
                    </p>
                  </div>
                  <Button size="sm" data-testid={`button-contact-${service.id}`}>
                    Contact
                    <ChevronRight className="w-4 h-4 ml-1" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        ) : (
          <div className="col-span-full text-center py-12">
            <Home className="w-16 h-16 mx-auto mb-4 text-muted-foreground/50" />
            <h3 className="text-lg font-semibold mb-2">No services found</h3>
            <p className="text-muted-foreground">
              Try adjusting your search criteria or category selection
            </p>
          </div>
        )}
      </div>

      {/* Call to Action */}
      <Card className="bg-primary/5 border-primary/20">
        <CardContent className="p-6 text-center">
          <h3 className="text-xl font-semibold mb-2">Need a Custom Service?</h3>
          <p className="text-muted-foreground mb-4">
            Don't see the renovation service you need? Contact us for custom solutions.
          </p>
          <Button size="lg" data-testid="button-request-custom">
            Request Custom Service
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}