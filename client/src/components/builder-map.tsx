import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MapPin, Search, Star, DollarSign } from 'lucide-react';
import { Link } from 'wouter';

interface Builder {
  id: number;
  businessName: string;
  bio: string;
  specialties: string[];
  location: string;
  zipCode: string;
  latitude: string;
  longitude: string;
  hourlyRate: number;
  rating: number;
  reviewCount: number;
  isActive: boolean;
}

export default function BuilderMap() {
  const [searchLocation, setSearchLocation] = useState('');
  const [selectedRegion, setSelectedRegion] = useState('');
  const [filteredBuilders, setFilteredBuilders] = useState<Builder[]>([]);

  const { data: builders, isLoading } = useQuery<Builder[]>({
    queryKey: ['/api/builders'],
  });

  useEffect(() => {
    if (builders) {
      let filtered = builders;
      
      if (selectedRegion) {
        filtered = filtered.filter(builder => 
          builder.location.toLowerCase().includes(selectedRegion.toLowerCase())
        );
      }
      
      if (searchLocation) {
        filtered = filtered.filter(builder => 
          builder.location.toLowerCase().includes(searchLocation.toLowerCase()) ||
          builder.businessName.toLowerCase().includes(searchLocation.toLowerCase()) ||
          builder.specialties.some(s => s.toLowerCase().includes(searchLocation.toLowerCase()))
        );
      }
      
      setFilteredBuilders(filtered);
    }
  }, [builders, selectedRegion, searchLocation]);

  const regions = [
    { name: 'West Coast', states: ['CA', 'OR', 'WA'] },
    { name: 'Midwest', states: ['IL', 'IN', 'MI', 'MN', 'MO', 'OH', 'WI'] },
    { name: 'Northeast', states: ['MA', 'NY', 'VT', 'NH', 'CT', 'ME', 'PA', 'NJ'] },
    { name: 'Southeast', states: ['FL', 'VA', 'NC', 'SC', 'GA', 'TN', 'AL', 'KY', 'MD'] },
    { name: 'Southwest', states: ['AZ', 'NM', 'TX'] }
  ];

  const getRegionColor = (region: string) => {
    switch (region) {
      case 'West Coast': return 'bg-blue-100 text-blue-800';
      case 'Midwest': return 'bg-green-100 text-green-800';
      case 'Northeast': return 'bg-purple-100 text-purple-800';
      case 'Southeast': return 'bg-orange-100 text-orange-800';
      case 'Southwest': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getBuilderRegion = (location: string) => {
    const state = location.split(', ')[1];
    for (const region of regions) {
      if (region.states.includes(state)) {
        return region.name;
      }
    }
    return 'Other';
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Search and Filter Controls */}
      <div className="flex flex-col md:flex-row gap-4 p-4 bg-muted/30 rounded-lg">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by location, business name, or specialty..."
            value={searchLocation}
            onChange={(e) => setSearchLocation(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          <Button
            variant={selectedRegion === '' ? 'default' : 'outline'}
            onClick={() => setSelectedRegion('')}
            size="sm"
          >
            All Regions
          </Button>
          {regions.map((region) => (
            <Button
              key={region.name}
              variant={selectedRegion === region.name ? 'default' : 'outline'}
              onClick={() => setSelectedRegion(region.name)}
              size="sm"
            >
              {region.name}
            </Button>
          ))}
        </div>
      </div>

      {/* Results Summary */}
      <div className="text-sm text-muted-foreground">
        Showing {filteredBuilders.length} of {builders?.length || 0} builders
      </div>

      {/* Map View - Visual representation of builder locations */}
      <Card className="p-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5" />
            Builder Locations
          </CardTitle>
          <CardDescription>
            Discover talented furniture makers across the country
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {regions.map((region) => {
              const regionBuilders = filteredBuilders.filter(builder => 
                getBuilderRegion(builder.location) === region.name
              );
              
              return (
                <div key={region.name} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Badge className={getRegionColor(region.name)}>
                      {region.name}
                    </Badge>
                    <span className="text-sm text-muted-foreground">
                      {regionBuilders.length} builders
                    </span>
                  </div>
                  <div className="space-y-1">
                    {regionBuilders.slice(0, 3).map((builder) => (
                      <div key={builder.id} className="text-sm">
                        <div className="flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          <span className="font-medium">{builder.businessName}</span>
                        </div>
                        <div className="text-xs text-muted-foreground ml-4">
                          {builder.location}
                        </div>
                      </div>
                    ))}
                    {regionBuilders.length > 3 && (
                      <div className="text-xs text-muted-foreground ml-4">
                        +{regionBuilders.length - 3} more
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Builder Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredBuilders.map((builder) => (
          <Card key={builder.id} className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-lg">{builder.businessName}</CardTitle>
                  <CardDescription className="flex items-center gap-1 mt-1">
                    <MapPin className="h-4 w-4" />
                    {builder.location}
                  </CardDescription>
                </div>
                <Badge className={getRegionColor(getBuilderRegion(builder.location))}>
                  {getBuilderRegion(builder.location)}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4 line-clamp-3">
                {builder.bio}
              </p>
              
              <div className="flex flex-wrap gap-1 mb-4">
                {builder.specialties.slice(0, 3).map((specialty, index) => (
                  <Badge key={index} variant="secondary" className="text-xs">
                    {specialty}
                  </Badge>
                ))}
                {builder.specialties.length > 3 && (
                  <Badge variant="secondary" className="text-xs">
                    +{builder.specialties.length - 3} more
                  </Badge>
                )}
              </div>

              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-1">
                  <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                  <span className="text-sm font-medium">{builder.rating}</span>
                  <span className="text-xs text-muted-foreground">
                    ({builder.reviewCount} reviews)
                  </span>
                </div>
                <div className="flex items-center gap-1 text-sm">
                  <DollarSign className="h-4 w-4" />
                  <span className="font-medium">${builder.hourlyRate}/hr</span>
                </div>
              </div>

              <Link href={`/builder/${builder.id}`}>
                <Button className="w-full">
                  View Profile
                </Button>
              </Link>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredBuilders.length === 0 && (
        <div className="text-center py-12">
          <MapPin className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium mb-2">No builders found</h3>
          <p className="text-muted-foreground">
            Try adjusting your search terms or selecting a different region.
          </p>
        </div>
      )}
    </div>
  );
}