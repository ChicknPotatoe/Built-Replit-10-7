import { useEffect, useRef } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, Star, DollarSign } from "lucide-react";
import type { Builder } from "@shared/schema";

interface BuilderMapProps {
  builders: Builder[];
}

export function BuilderMap({ builders }: BuilderMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // This is a placeholder for the actual map implementation
    // In a real application, you would integrate with React-Leaflet or Google Maps
    console.log("Map component mounted with builders:", builders);
  }, [builders]);

  return (
    <div className="space-y-6">
      {/* Map Container */}
      <Card>
        <CardContent className="p-0">
          <div 
            ref={mapRef}
            className="h-96 bg-gray-200 relative rounded-lg overflow-hidden"
          >
            {/* Placeholder for map */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center">
                <MapPin className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600 text-lg font-medium">Interactive Map</p>
                <p className="text-gray-500 text-sm mt-2">
                  This will show builders on a map with React-Leaflet integration
                </p>
              </div>
            </div>
            
            {/* Sample markers to show concept */}
            <div className="absolute top-20 left-20 bg-primary text-white rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold shadow-lg cursor-pointer">
              <MapPin className="h-4 w-4" />
            </div>
            <div className="absolute top-32 left-40 bg-primary text-white rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold shadow-lg cursor-pointer">
              <MapPin className="h-4 w-4" />
            </div>
            <div className="absolute top-28 left-60 bg-primary text-white rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold shadow-lg cursor-pointer">
              <MapPin className="h-4 w-4" />
            </div>
          </div>
        </CardContent>
      </Card>
      
      {/* Map Controls */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between text-sm text-neutral-light">
            <span>{builders.length} builders found in your area</span>
            <div className="flex items-center space-x-4">
              <button className="flex items-center hover:text-neutral transition-colors">
                <Star className="h-4 w-4 mr-1" />
                Top Rated
              </button>
              <button className="flex items-center hover:text-neutral transition-colors">
                <MapPin className="h-4 w-4 mr-1" />
                Nearest
              </button>
              <button className="flex items-center hover:text-neutral transition-colors">
                <DollarSign className="h-4 w-4 mr-1" />
                Price
              </button>
            </div>
          </div>
        </CardContent>
      </Card>
      
      {/* Builder List Below Map */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {builders.map((builder) => (
          <Card key={builder.id} className="hover:shadow-md transition-shadow cursor-pointer">
            <CardContent className="p-4">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <h3 className="font-semibold text-neutral">
                    {builder.businessName || `${builder.user?.firstName} ${builder.user?.lastName}`}
                  </h3>
                  <p className="text-sm text-neutral-light">{builder.location}</p>
                </div>
                <div className="flex items-center">
                  <Star className="h-4 w-4 text-yellow-400 fill-current" />
                  <span className="ml-1 text-sm text-neutral-light">
                    {parseFloat(builder.rating || "0").toFixed(1)}
                  </span>
                </div>
              </div>
              
              <p className="text-sm text-neutral-light mb-3">
                {builder.specialties?.join(" • ") || "Custom Furniture"}
              </p>
              
              <div className="flex items-center justify-between">
                {builder.hourlyRate && (
                  <span className="text-sm font-semibold text-neutral">
                    ${builder.hourlyRate}/hr
                  </span>
                )}
                <Badge variant="secondary" className="text-xs">
                  {builder.reviewCount || 0} reviews
                </Badge>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
