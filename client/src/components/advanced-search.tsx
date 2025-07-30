import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Search, Filter, X, MapPin, Star, DollarSign } from "lucide-react";

interface SearchFilters {
  query: string;
  location: string;
  radius: number;
  specialties: string[];
  materials: string[];
  priceRange: [number, number];
  rating: number;
  availability: string;
  experience: string;
}

interface AdvancedSearchProps {
  onSearch: (filters: SearchFilters) => void;
  onReset: () => void;
  isSearching?: boolean;
}

const SPECIALTIES = [
  'Tables', 'Chairs', 'Sofas', 'Beds', 'Cabinets', 'Bookshelves', 
  'Desks', 'Dining Sets', 'Coffee Tables', 'Wardrobes', 'Nightstands', 'Benches'
];

const MATERIALS = [
  'Oak', 'Maple', 'Cherry', 'Walnut', 'Pine', 'Mahogany', 
  'Bamboo', 'Reclaimed Wood', 'Metal', 'Glass', 'Upholstery'
];

export function AdvancedSearch({ onSearch, onReset, isSearching = false }: AdvancedSearchProps) {
  const [filters, setFilters] = useState<SearchFilters>({
    query: '',
    location: '',
    radius: 50,
    specialties: [],
    materials: [],
    priceRange: [500, 5000],
    rating: 0,
    availability: '',
    experience: ''
  });

  const [isExpanded, setIsExpanded] = useState(false);

  const handleSearch = () => {
    onSearch(filters);
  };

  const handleReset = () => {
    setFilters({
      query: '',
      location: '',
      radius: 50,
      specialties: [],
      materials: [],
      priceRange: [500, 5000],
      rating: 0,
      availability: '',
      experience: ''
    });
    onReset();
  };

  const addSpecialty = (specialty: string) => {
    if (!filters.specialties.includes(specialty)) {
      setFilters(prev => ({
        ...prev,
        specialties: [...prev.specialties, specialty]
      }));
    }
  };

  const removeSpecialty = (specialty: string) => {
    setFilters(prev => ({
      ...prev,
      specialties: prev.specialties.filter(s => s !== specialty)
    }));
  };

  const addMaterial = (material: string) => {
    if (!filters.materials.includes(material)) {
      setFilters(prev => ({
        ...prev,
        materials: [...prev.materials, material]
      }));
    }
  };

  const removeMaterial = (material: string) => {
    setFilters(prev => ({
      ...prev,
      materials: prev.materials.filter(m => m !== material)
    }));
  };

  return (
    <Card className="w-full">
      <CardHeader className="pb-4">
        <CardTitle className="font-display text-xl text-neutral flex items-center gap-2">
          <Search className="h-5 w-5" />
          Advanced Search
        </CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* Basic Search */}
        <div className="space-y-4">
          <div className="space-y-2">
            <Label className="font-body font-medium text-neutral">Search</Label>
            <Input
              value={filters.query}
              onChange={(e) => setFilters(prev => ({ ...prev, query: e.target.value }))}
              placeholder="Search builders, specialties, or materials..."
              className="h-11"
            />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="font-body font-medium text-neutral flex items-center gap-1">
                <MapPin className="h-4 w-4" />
                Location
              </Label>
              <Input
                value={filters.location}
                onChange={(e) => setFilters(prev => ({ ...prev, location: e.target.value }))}
                placeholder="City, State or ZIP code"
                className="h-11"
              />
            </div>
            
            <div className="space-y-2">
              <Label className="font-body font-medium text-neutral">
                Radius: {filters.radius} miles
              </Label>
              <Slider
                value={[filters.radius]}
                onValueChange={(value) => setFilters(prev => ({ ...prev, radius: value[0] }))}
                max={200}
                min={10}
                step={10}
                className="mt-2"
              />
            </div>
          </div>
        </div>

        {/* Advanced Filters Toggle */}
        <Button
          onClick={() => setIsExpanded(!isExpanded)}
          variant="outline"
          className="w-full border-primary/30 text-primary hover:bg-primary/5"
        >
          <Filter className="h-4 w-4 mr-2" />
          {isExpanded ? 'Hide' : 'Show'} Advanced Filters
        </Button>

        {isExpanded && (
          <div className="space-y-6 pt-4 border-t border-gray-200">
            {/* Specialties */}
            <div className="space-y-3">
              <Label className="font-body font-medium text-neutral">Specialties</Label>
              <div className="flex flex-wrap gap-2">
                {SPECIALTIES.map(specialty => (
                  <Badge
                    key={specialty}
                    variant={filters.specialties.includes(specialty) ? "default" : "outline"}
                    className="cursor-pointer hover:bg-primary/10"
                    onClick={() => filters.specialties.includes(specialty) 
                      ? removeSpecialty(specialty) 
                      : addSpecialty(specialty)
                    }
                  >
                    {specialty}
                  </Badge>
                ))}
              </div>
              {filters.specialties.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {filters.specialties.map(specialty => (
                    <Badge key={specialty} className="bg-primary text-white">
                      {specialty}
                      <button
                        onClick={() => removeSpecialty(specialty)}
                        className="ml-1 hover:bg-primary-dark rounded-full p-0.5"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              )}
            </div>

            {/* Materials */}
            <div className="space-y-3">
              <Label className="font-body font-medium text-neutral">Preferred Materials</Label>
              <div className="flex flex-wrap gap-2">
                {MATERIALS.map(material => (
                  <Badge
                    key={material}
                    variant={filters.materials.includes(material) ? "default" : "outline"}
                    className="cursor-pointer hover:bg-primary/10"
                    onClick={() => filters.materials.includes(material) 
                      ? removeMaterial(material) 
                      : addMaterial(material)
                    }
                  >
                    {material}
                  </Badge>
                ))}
              </div>
              {filters.materials.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {filters.materials.map(material => (
                    <Badge key={material} className="bg-sage text-white">
                      {material}
                      <button
                        onClick={() => removeMaterial(material)}
                        className="ml-1 hover:bg-sage/80 rounded-full p-0.5"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              )}
            </div>

            {/* Price Range */}
            <div className="space-y-2">
              <Label className="font-body font-medium text-neutral flex items-center gap-1">
                <DollarSign className="h-4 w-4" />
                Price Range: ${filters.priceRange[0]} - ${filters.priceRange[1]}
              </Label>
              <Slider
                value={filters.priceRange}
                onValueChange={(value) => setFilters(prev => ({ ...prev, priceRange: value as [number, number] }))}
                max={10000}
                min={100}
                step={100}
                className="mt-2"
              />
            </div>

            {/* Rating & Experience */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label className="font-body font-medium text-neutral flex items-center gap-1">
                  <Star className="h-4 w-4" />
                  Minimum Rating
                </Label>
                <Select
                  value={filters.rating.toString()}
                  onValueChange={(value) => setFilters(prev => ({ ...prev, rating: parseInt(value) }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Any rating" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="0">Any rating</SelectItem>
                    <SelectItem value="3">3+ stars</SelectItem>
                    <SelectItem value="4">4+ stars</SelectItem>
                    <SelectItem value="5">5 stars only</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="font-body font-medium text-neutral">Experience Level</Label>
                <Select
                  value={filters.experience}
                  onValueChange={(value) => setFilters(prev => ({ ...prev, experience: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Any experience" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Any experience</SelectItem>
                    <SelectItem value="Amateur">Amateur</SelectItem>
                    <SelectItem value="Professional">Professional</SelectItem>
                    <SelectItem value="Expert">Expert</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="font-body font-medium text-neutral">Availability</Label>
                <Select
                  value={filters.availability}
                  onValueChange={(value) => setFilters(prev => ({ ...prev, availability: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Any availability" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Any availability</SelectItem>
                    <SelectItem value="immediate">Available now</SelectItem>
                    <SelectItem value="1month">Within 1 month</SelectItem>
                    <SelectItem value="3months">Within 3 months</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-3 pt-4 border-t border-gray-200">
          <Button
            onClick={handleSearch}
            disabled={isSearching}
            className="flex-1 bg-primary hover:bg-primary-dark text-white"
          >
            {isSearching ? 'Searching...' : 'Search Builders'}
          </Button>
          
          <Button
            onClick={handleReset}
            variant="outline"
            className="border-neutral/30 text-neutral hover:bg-neutral/5"
          >
            Reset
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}