import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import { 
  Search, 
  MapPin, 
  Clock, 
  DollarSign,
  Wrench,
  Building2,
  Star,
  Phone,
  Globe,
  Users,
  Zap,
  Shield,
  Package,
  CheckCircle2,
  ExternalLink,
  Plus
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';

interface MakerspaceSearchProps {
  onMakerspaceSelect?: (makerspace: any) => void;
  showJoinOptions?: boolean;
  builderView?: boolean;
}

interface Makerspace {
  id: number;
  facilityName: string;
  city: string;
  state: string;
  address: string;
  website?: string;
  phone?: string;
  monthlyCostMin?: number;
  monthlyCostMax?: number;
  hourlyRate?: number;
  dailyRate?: number;
  hoursOperation?: string;
  foundedYear?: number;
  spaceSqFt?: number;
  woodworkingFocus: 'low' | 'medium' | 'high' | 'very_high';
  cncAvailable: boolean;
  access24_7: boolean;
  storageAvailable?: string;
  safetyTrainingRequired: boolean;
  classesOffered?: string;
  specialization?: string;
  equipment: Record<string, boolean>;
  isActive: boolean;
  isVerified: boolean;
  tags?: string[];
  distance?: number;
  builderIsMember?: boolean;
}

export function MakerspaceSearch({ 
  onMakerspaceSelect, 
  showJoinOptions = false,
  builderView = false 
}: MakerspaceSearchProps) {
  const [searchFilters, setSearchFilters] = useState({
    state: '',
    city: '',
    woodworkingFocus: '',
    maxMonthlyCost: '',
    cncRequired: false,
    access24_7Required: false,
    latitude: '',
    longitude: '',
    radiusMiles: '50'
  });

  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: makerspaces = [], isLoading } = useQuery<Makerspace[]>({
    queryKey: ['/api/makerspaces/search', searchFilters],
    enabled: true
  });

  const { data: builderMemberships = [] } = useQuery<any[]>({
    queryKey: ['/api/builder/makerspaces'],
    enabled: builderView
  });

  const joinMakerspaceMutation = useMutation({
    mutationFn: async ({ makerspaceId, membershipData }: { makerspaceId: number, membershipData: any }) => {
      const response = await apiRequest('POST', `/api/makerspaces/${makerspaceId}/join`, membershipData);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Successfully joined makerspace",
        description: "You can now use this makerspace for your projects"
      });
      queryClient.invalidateQueries({ queryKey: ['/api/builder/makerspaces'] });
    },
    onError: () => {
      toast({
        title: "Failed to join makerspace",
        description: "Please try again or contact the makerspace directly",
        variant: "destructive"
      });
    }
  });

  const handleSearch = () => {
    queryClient.invalidateQueries({ queryKey: ['/api/makerspaces/search'] });
  };

  const handleJoinMakerspace = async (makerspace: Makerspace) => {
    await joinMakerspaceMutation.mutateAsync({
      makerspaceId: makerspace.id,
      membershipData: {
        membershipType: 'Basic',
        accessLevel: 'basic',
        notes: `Joined through Built In By For platform`
      }
    });
  };

  const getWoodworkingFocusColor = (focus: string) => {
    switch (focus) {
      case 'very_high': return 'bg-green-100 text-green-800';
      case 'high': return 'bg-blue-100 text-blue-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatCostRange = (min?: number, max?: number) => {
    if (min && max) {
      return `$${min}-${max}/month`;
    } else if (min) {
      return `$${min}+/month`;
    } else if (max) {
      return `Up to $${max}/month`;
    }
    return 'Contact for pricing';
  };

  const isMember = (makerspaceId: number) => {
    return builderMemberships.some((membership: any) => 
      membership.makerspaceId === makerspaceId && membership.membershipStatus === 'active'
    );
  };

  return (
    <div className="space-y-6">
      {/* Search Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="w-5 h-5" />
            Find Makerspaces
          </CardTitle>
          <p className="text-muted-foreground">
            Search verified makerspaces with woodworking facilities across the US
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="state">State</Label>
              <Select 
                value={searchFilters.state} 
                onValueChange={(value) => setSearchFilters(prev => ({ ...prev, state: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select state" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="CA">California</SelectItem>
                  <SelectItem value="TX">Texas</SelectItem>
                  <SelectItem value="NY">New York</SelectItem>
                  <SelectItem value="MA">Massachusetts</SelectItem>
                  <SelectItem value="IL">Illinois</SelectItem>
                  <SelectItem value="WA">Washington</SelectItem>
                  <SelectItem value="OR">Oregon</SelectItem>
                  <SelectItem value="NC">North Carolina</SelectItem>
                  <SelectItem value="VA">Virginia</SelectItem>
                  <SelectItem value="GA">Georgia</SelectItem>
                  <SelectItem value="FL">Florida</SelectItem>
                  <SelectItem value="OH">Ohio</SelectItem>
                  <SelectItem value="PA">Pennsylvania</SelectItem>
                  {/* Add more states as needed */}
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label htmlFor="city">City</Label>
              <Input
                id="city"
                value={searchFilters.city}
                onChange={(e) => setSearchFilters(prev => ({ ...prev, city: e.target.value }))}
                placeholder="Enter city name"
              />
            </div>

            <div>
              <Label htmlFor="woodworking-focus">Woodworking Focus</Label>
              <Select 
                value={searchFilters.woodworkingFocus} 
                onValueChange={(value) => setSearchFilters(prev => ({ ...prev, woodworkingFocus: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Any level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="very_high">Very High (Furniture Focused)</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="low">Low</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Advanced Filters Toggle */}
          <div className="flex items-center justify-between">
            <Button
              variant="ghost"
              onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
              className="text-sm"
            >
              {showAdvancedFilters ? 'Hide' : 'Show'} Advanced Filters
            </Button>
            
            <Button onClick={handleSearch} className="flex items-center gap-2">
              <Search className="w-4 h-4" />
              Search Makerspaces
            </Button>
          </div>

          {/* Advanced Filters */}
          {showAdvancedFilters && (
            <div className="border-t pt-4 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="max-cost">Max Monthly Cost</Label>
                  <Input
                    id="max-cost"
                    type="number"
                    value={searchFilters.maxMonthlyCost}
                    onChange={(e) => setSearchFilters(prev => ({ ...prev, maxMonthlyCost: e.target.value }))}
                    placeholder="e.g., 200"
                  />
                </div>
                
                <div>
                  <Label htmlFor="radius">Search Radius (miles)</Label>
                  <Input
                    id="radius"
                    type="number"
                    value={searchFilters.radiusMiles}
                    onChange={(e) => setSearchFilters(prev => ({ ...prev, radiusMiles: e.target.value }))}
                    placeholder="50"
                  />
                </div>
              </div>
              
              <div className="flex flex-wrap gap-4">
                <div className="flex items-center space-x-2">
                  <Switch
                    id="cnc-required"
                    checked={searchFilters.cncRequired}
                    onCheckedChange={(checked) => setSearchFilters(prev => ({ ...prev, cncRequired: checked }))}
                  />
                  <Label htmlFor="cnc-required">CNC Required</Label>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Switch
                    id="24-7-access"
                    checked={searchFilters.access24_7Required}
                    onCheckedChange={(checked) => setSearchFilters(prev => ({ ...prev, access24_7Required: checked }))}
                  />
                  <Label htmlFor="24-7-access">24/7 Access Required</Label>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Search Results */}
      <div className="space-y-4">
        {isLoading ? (
          <div className="flex items-center justify-center p-8">
            <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
          </div>
        ) : makerspaces.length === 0 ? (
          <Card>
            <CardContent className="text-center p-8">
              <Building2 className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">No makerspaces found</h3>
              <p className="text-muted-foreground">
                Try adjusting your search filters or expanding your search radius
              </p>
            </CardContent>
          </Card>
        ) : (
          makerspaces.map((makerspace: Makerspace) => (
            <Card key={makerspace.id} className="relative">
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="text-lg font-semibold">{makerspace.facilityName}</h3>
                      {makerspace.isVerified && (
                        <Badge variant="outline" className="flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" />
                          Verified
                        </Badge>
                      )}
                      {isMember(makerspace.id) && (
                        <Badge className="bg-green-100 text-green-800">
                          Member
                        </Badge>
                      )}
                    </div>
                    
                    <div className="flex items-center gap-4 text-sm text-muted-foreground mb-3">
                      <div className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {makerspace.city}, {makerspace.state}
                      </div>
                      {makerspace.distance && (
                        <div className="flex items-center gap-1">
                          <span>{makerspace.distance.toFixed(1)} miles away</span>
                        </div>
                      )}
                      {makerspace.foundedYear && (
                        <div>Founded {makerspace.foundedYear}</div>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-2 mb-4">
                      <Badge className={getWoodworkingFocusColor(makerspace.woodworkingFocus)}>
                        {makerspace.woodworkingFocus.replace('_', ' ')} woodworking focus
                      </Badge>
                      {makerspace.cncAvailable && (
                        <Badge variant="outline">CNC Available</Badge>
                      )}
                      {makerspace.access24_7 && (
                        <Badge variant="outline">24/7 Access</Badge>
                      )}
                      {makerspace.safetyTrainingRequired && (
                        <Badge variant="outline">Safety Training Required</Badge>
                      )}
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-lg font-semibold">
                      {formatCostRange(makerspace.monthlyCostMin, makerspace.monthlyCostMax)}
                    </div>
                    {makerspace.hourlyRate && (
                      <div className="text-sm text-muted-foreground">
                        ${makerspace.hourlyRate}/hour day pass
                      </div>
                    )}
                  </div>
                </div>

                {/* Facility Details */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                  <div className="flex items-center gap-2 text-sm">
                    <Building2 className="w-4 h-4 text-muted-foreground" />
                    <span>{makerspace.spaceSqFt?.toLocaleString()} sq ft</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Clock className="w-4 h-4 text-muted-foreground" />
                    <span>{makerspace.hoursOperation || 'Varies'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Package className="w-4 h-4 text-muted-foreground" />
                    <span>{makerspace.storageAvailable || 'No storage'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Users className="w-4 h-4 text-muted-foreground" />
                    <span>{makerspace.classesOffered || 'No classes'}</span>
                  </div>
                </div>

                {/* Equipment Available */}
                {makerspace.equipment && Object.keys(makerspace.equipment).length > 0 && (
                  <div className="mb-4">
                    <h4 className="text-sm font-medium mb-2">Available Equipment:</h4>
                    <div className="flex flex-wrap gap-1">
                      {Object.entries(makerspace.equipment)
                        .filter(([_, available]) => available)
                        .slice(0, 6)
                        .map(([equipment, _]) => (
                          <Badge key={equipment} variant="secondary" className="text-xs">
                            {equipment.replace(/([A-Z])/g, ' $1').toLowerCase()}
                          </Badge>
                        ))}
                      {Object.entries(makerspace.equipment).filter(([_, available]) => available).length > 6 && (
                        <Badge variant="secondary" className="text-xs">
                          +{Object.entries(makerspace.equipment).filter(([_, available]) => available).length - 6} more
                        </Badge>
                      )}
                    </div>
                  </div>
                )}

                {/* Specialization */}
                {makerspace.specialization && (
                  <div className="mb-4">
                    <span className="text-sm font-medium">Specialization: </span>
                    <span className="text-sm text-muted-foreground">{makerspace.specialization}</span>
                  </div>
                )}

                <Separator className="my-4" />

                {/* Actions */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    {makerspace.website && (
                      <a 
                        href={makerspace.website} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="flex items-center gap-1 text-sm text-blue-600 hover:underline"
                      >
                        <Globe className="w-3 h-3" />
                        Website
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                    {makerspace.phone && (
                      <a 
                        href={`tel:${makerspace.phone}`}
                        className="flex items-center gap-1 text-sm text-blue-600 hover:underline"
                      >
                        <Phone className="w-3 h-3" />
                        {makerspace.phone}
                      </a>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {onMakerspaceSelect && (
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => onMakerspaceSelect(makerspace)}
                      >
                        Select for Project
                      </Button>
                    )}
                    
                    {showJoinOptions && !isMember(makerspace.id) && (
                      <Button 
                        size="sm"
                        onClick={() => handleJoinMakerspace(makerspace)}
                        disabled={joinMakerspaceMutation.isPending}
                        className="flex items-center gap-1"
                      >
                        {joinMakerspaceMutation.isPending ? (
                          <div className="animate-spin w-3 h-3 border-2 border-white border-t-transparent rounded-full" />
                        ) : (
                          <Plus className="w-3 h-3" />
                        )}
                        Join Makerspace
                      </Button>
                    )}
                    
                    {isMember(makerspace.id) && (
                      <Badge className="bg-green-100 text-green-800">
                        <CheckCircle2 className="w-3 h-3 mr-1" />
                        Member
                      </Badge>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}