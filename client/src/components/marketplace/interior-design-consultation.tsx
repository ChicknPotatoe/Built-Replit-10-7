import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Palette, 
  Home, 
  Star, 
  MapPin, 
  Clock, 
  Video, 
  Phone,
  Calendar,
  Award,
  CheckCircle,
  Lightbulb,
  Ruler,
  Camera
} from 'lucide-react';

interface DesignConsultant {
  id: string;
  name: string;
  avatar: string;
  specialty: string;
  rating: number;
  reviewCount: number;
  experience: number; // years
  location: string;
  verified: boolean;
  availability: 'immediate' | 'within_week' | 'booked';
  pricing: {
    consultation: number;
    hourly: number;
    package?: {
      name: string;
      price: number;
      description: string;
    }[];
  };
  services: string[];
  portfolio: {
    id: string;
    title: string;
    image: string;
    style: string;
  }[];
  certifications: string[];
  about: string;
}

export function InteriorDesignConsultation() {
  const [selectedDesigner, setSelectedDesigner] = useState<DesignConsultant | null>(null);
  const [activeTab, setActiveTab] = useState('browse');

  // Mock data for interior designers
  const designers: DesignConsultant[] = [
    {
      id: '1',
      name: 'Sarah Chen',
      avatar: '/avatars/sarah-chen.jpg',
      specialty: 'Modern Minimalist',
      rating: 4.9,
      reviewCount: 89,
      experience: 12,
      location: 'Downtown District',
      verified: true,
      availability: 'within_week',
      pricing: {
        consultation: 150,
        hourly: 125,
        package: [
          {
            name: 'Room Refresh',
            price: 899,
            description: 'Complete design plan for one room including 3D renderings'
          },
          {
            name: 'Home Transformation',
            price: 2499,
            description: 'Full home design package with furniture selection and styling'
          }
        ]
      },
      services: ['Space Planning', '3D Visualization', 'Furniture Selection', 'Color Consultation'],
      portfolio: [
        {
          id: '1',
          title: 'Modern Living Room',
          image: '/portfolio/modern-living.jpg',
          style: 'Modern'
        },
        {
          id: '2',
          title: 'Minimalist Kitchen',
          image: '/portfolio/minimal-kitchen.jpg',
          style: 'Minimalist'
        }
      ],
      certifications: ['NCIDQ Certified', 'LEED AP Interior Design'],
      about: 'Passionate about creating functional, beautiful spaces that reflect your personality. Specialized in sustainable design practices and modern aesthetics.'
    },
    {
      id: '2',
      name: 'Michael Rodriguez',
      avatar: '/avatars/michael-rodriguez.jpg',
      specialty: 'Traditional & Classic',
      rating: 4.8,
      reviewCount: 156,
      experience: 18,
      location: 'Westside Area',
      verified: true,
      availability: 'immediate',
      pricing: {
        consultation: 200,
        hourly: 175,
        package: [
          {
            name: 'Classic Elegance',
            price: 1299,
            description: 'Traditional design approach with timeless furniture pieces'
          },
          {
            name: 'Luxury Suite',
            price: 3999,
            description: 'High-end design service with premium materials and custom pieces'
          }
        ]
      },
      services: ['Traditional Design', 'Antique Integration', 'Custom Millwork', 'Luxury Finishes'],
      portfolio: [
        {
          id: '3',
          title: 'Classic Dining Room',
          image: '/portfolio/classic-dining.jpg',
          style: 'Traditional'
        },
        {
          id: '4',
          title: 'Elegant Bedroom',
          image: '/portfolio/elegant-bedroom.jpg',
          style: 'Classic'
        }
      ],
      certifications: ['ASID Professional', 'Certified Aging-in-Place Specialist'],
      about: 'Creating timeless interiors that honor classical design principles while meeting modern living needs. Expert in luxury materials and traditional craftsmanship.'
    },
    {
      id: '3',
      name: 'Emma Thompson',
      avatar: '/avatars/emma-thompson.jpg',
      specialty: 'Scandinavian & Cozy',
      rating: 5.0,
      reviewCount: 67,
      experience: 8,
      location: 'North Hills',
      verified: true,
      availability: 'booked',
      pricing: {
        consultation: 125,
        hourly: 95,
        package: [
          {
            name: 'Hygge Home',
            price: 799,
            description: 'Scandinavian-inspired cozy design with natural materials'
          }
        ]
      },
      services: ['Scandinavian Design', 'Sustainable Materials', 'Cozy Styling', 'Natural Lighting'],
      portfolio: [
        {
          id: '5',
          title: 'Scandinavian Living',
          image: '/portfolio/scandi-living.jpg',
          style: 'Scandinavian'
        }
      ],
      certifications: ['Sustainable Design Specialist', 'Biophilic Design Certified'],
      about: 'Bringing the warmth and simplicity of Scandinavian design to create peaceful, functional homes that connect with nature.'
    }
  ];

  const consultationTypes = [
    {
      id: 'virtual',
      name: 'Virtual Consultation',
      icon: <Video className="w-5 h-5" />,
      duration: '60 minutes',
      description: 'Video call consultation with screen sharing and digital mood boards'
    },
    {
      id: 'phone',
      name: 'Phone Consultation',
      icon: <Phone className="w-5 h-5" />,
      duration: '45 minutes',
      description: 'In-depth phone discussion about your design needs and vision'
    },
    {
      id: 'in_person',
      name: 'In-Person Visit',
      icon: <Home className="w-5 h-5" />,
      duration: '90 minutes',
      description: 'On-site consultation with space measurement and assessment'
    }
  ];

  const getAvailabilityBadge = (availability: string) => {
    switch (availability) {
      case 'immediate': return <Badge className="bg-green-100 text-green-800">Available Now</Badge>;
      case 'within_week': return <Badge variant="secondary">Available This Week</Badge>;
      case 'booked': return <Badge variant="outline">Currently Booked</Badge>;
      default: return <Badge variant="outline">Contact for Availability</Badge>;
    }
  };

  const renderDesignerCard = (designer: DesignConsultant) => (
    <Card key={designer.id} className="h-full hover:shadow-lg transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-4">
          <Avatar className="h-16 w-16">
            <AvatarImage src={designer.avatar} alt={designer.name} />
            <AvatarFallback>{designer.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
          </Avatar>
          
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <CardTitle className="text-lg">{designer.name}</CardTitle>
              {designer.verified && <CheckCircle className="w-4 h-4 text-green-600" />}
            </div>
            
            <p className="text-sm text-muted-foreground">{designer.specialty}</p>
            
            <div className="flex items-center gap-4 mt-1">
              <div className="flex items-center gap-1">
                <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                <span className="text-sm font-medium">{designer.rating}</span>
                <span className="text-xs text-muted-foreground">({designer.reviewCount})</span>
              </div>
              
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Award className="w-3 h-3" />
                {designer.experience} years
              </div>
            </div>
          </div>
        </div>
        
        <div className="flex items-center justify-between mt-3">
          <div className="flex items-center gap-1 text-sm text-muted-foreground">
            <MapPin className="w-4 h-4" />
            {designer.location}
          </div>
          {getAvailabilityBadge(designer.availability)}
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground line-clamp-2">
          {designer.about}
        </p>

        {/* Services */}
        <div>
          <h5 className="text-sm font-medium mb-2">Specialties:</h5>
          <div className="flex flex-wrap gap-1">
            {designer.services.slice(0, 3).map((service, index) => (
              <Badge key={index} variant="outline" className="text-xs">
                {service}
              </Badge>
            ))}
            {designer.services.length > 3 && (
              <Badge variant="outline" className="text-xs">
                +{designer.services.length - 3} more
              </Badge>
            )}
          </div>
        </div>

        {/* Pricing */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Consultation:</span>
            <span className="font-semibold">${designer.pricing.consultation}</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Hourly Rate:</span>
            <span className="font-semibold">${designer.pricing.hourly}/hr</span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          <Button 
            size="sm" 
            className="flex-1"
            onClick={() => {
              setSelectedDesigner(designer);
              setActiveTab('details');
            }}
            data-testid={`button-view-profile-${designer.id}`}
          >
            View Profile
          </Button>
          <Button 
            size="sm" 
            variant="outline"
            disabled={designer.availability === 'booked'}
            data-testid={`button-book-consultation-${designer.id}`}
          >
            Book Now
          </Button>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="w-full space-y-6">
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <div className="text-center space-y-4 mb-6">
          <div className="flex items-center justify-center gap-3">
            <div className="p-3 bg-primary/10 rounded-xl">
              <Palette className="w-8 h-8 text-primary" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">Interior Design Consultation</h1>
              <p className="text-muted-foreground">Professional design guidance for your perfect space</p>
            </div>
          </div>
        </div>

        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="browse">Browse Designers</TabsTrigger>
          <TabsTrigger value="consultation-types">Consultation Types</TabsTrigger>
          <TabsTrigger value="details" disabled={!selectedDesigner}>Designer Details</TabsTrigger>
        </TabsList>

        <TabsContent value="browse" className="space-y-6">
          {/* Filters */}
          <Card>
            <CardContent className="p-4">
              <div className="flex flex-wrap gap-4">
                <div className="flex items-center gap-2">
                  <Badge variant="outline">Available Now</Badge>
                  <Badge variant="outline">This Week</Badge>
                  <Badge variant="outline">All Designers</Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Designers Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {designers.map(renderDesignerCard)}
          </div>
        </TabsContent>

        <TabsContent value="consultation-types" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {consultationTypes.map(type => (
              <Card key={type.id} className="text-center hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex justify-center mb-4">
                    <div className="p-4 bg-primary/10 rounded-xl">
                      {type.icon}
                    </div>
                  </div>
                  <CardTitle>{type.name}</CardTitle>
                  <div className="flex items-center justify-center gap-1 text-sm text-muted-foreground">
                    <Clock className="w-4 h-4" />
                    {type.duration}
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4">
                    {type.description}
                  </p>
                  <Button className="w-full" data-testid={`button-select-${type.id}`}>
                    Choose This Type
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Benefits */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lightbulb className="w-5 h-5" />
                What to Expect
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <Ruler className="w-5 h-5 text-primary mt-0.5" />
                    <div>
                      <h4 className="font-medium">Space Assessment</h4>
                      <p className="text-sm text-muted-foreground">Professional evaluation of your space's potential</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-3">
                    <Palette className="w-5 h-5 text-primary mt-0.5" />
                    <div>
                      <h4 className="font-medium">Design Recommendations</h4>
                      <p className="text-sm text-muted-foreground">Personalized style and color suggestions</p>
                    </div>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <Calendar className="w-5 h-5 text-primary mt-0.5" />
                    <div>
                      <h4 className="font-medium">Project Planning</h4>
                      <p className="text-sm text-muted-foreground">Timeline and budget guidance</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-3">
                    <Camera className="w-5 h-5 text-primary mt-0.5" />
                    <div>
                      <h4 className="font-medium">Visual Mockups</h4>
                      <p className="text-sm text-muted-foreground">3D renderings and mood boards</p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="details" className="space-y-6">
          {selectedDesigner && (
            <>
              {/* Designer Profile */}
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-4">
                    <Avatar className="h-20 w-20">
                      <AvatarImage src={selectedDesigner.avatar} alt={selectedDesigner.name} />
                      <AvatarFallback>{selectedDesigner.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                    </Avatar>
                    
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h2 className="text-2xl font-bold">{selectedDesigner.name}</h2>
                        {selectedDesigner.verified && <CheckCircle className="w-5 h-5 text-green-600" />}
                      </div>
                      
                      <p className="text-lg text-muted-foreground mb-2">{selectedDesigner.specialty}</p>
                      
                      <div className="flex items-center gap-6">
                        <div className="flex items-center gap-1">
                          <Star className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                          <span className="font-medium">{selectedDesigner.rating}</span>
                          <span className="text-muted-foreground">({selectedDesigner.reviewCount} reviews)</span>
                        </div>
                        
                        <div className="flex items-center gap-1 text-muted-foreground">
                          <Award className="w-4 h-4" />
                          {selectedDesigner.experience} years experience
                        </div>
                        
                        <div className="flex items-center gap-1 text-muted-foreground">
                          <MapPin className="w-4 h-4" />
                          {selectedDesigner.location}
                        </div>
                      </div>
                    </div>
                    
                    <div className="text-right">
                      {getAvailabilityBadge(selectedDesigner.availability)}
                      <div className="mt-2">
                        <Button size="lg" disabled={selectedDesigner.availability === 'booked'}>
                          Book Consultation
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                
                <CardContent className="space-y-6">
                  <p className="text-muted-foreground">{selectedDesigner.about}</p>

                  {/* Services & Certifications */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="font-semibold mb-3">Services Offered</h4>
                      <div className="space-y-2">
                        {selectedDesigner.services.map((service, index) => (
                          <div key={index} className="flex items-center gap-2">
                            <CheckCircle className="w-4 h-4 text-green-600" />
                            <span className="text-sm">{service}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    
                    <div>
                      <h4 className="font-semibold mb-3">Certifications</h4>
                      <div className="space-y-2">
                        {selectedDesigner.certifications.map((cert, index) => (
                          <div key={index} className="flex items-center gap-2">
                            <Award className="w-4 h-4 text-primary" />
                            <span className="text-sm">{cert}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Package Options */}
                  {selectedDesigner.pricing.package && (
                    <div>
                      <h4 className="font-semibold mb-3">Package Options</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {selectedDesigner.pricing.package.map((pkg, index) => (
                          <Card key={index} className="border-2">
                            <CardContent className="p-4">
                              <div className="flex justify-between items-start mb-2">
                                <h5 className="font-medium">{pkg.name}</h5>
                                <span className="text-lg font-bold text-primary">${pkg.price}</span>
                              </div>
                              <p className="text-sm text-muted-foreground mb-3">{pkg.description}</p>
                              <Button size="sm" className="w-full">Select Package</Button>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}