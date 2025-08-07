import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Star, MapPin, Clock, Award, Brain, Zap, Users } from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

interface BuilderMatch {
  id: number;
  userId: string;
  businessName: string;
  location: string;
  specialties: string[];
  rating: number;
  reviewCount: number;
  completedProjects: number;
  responseTime: string;
  availability: string;
  matchScore: number;
  matchReasons: string[];
  portfolioImages: string[];
  priceRange: {
    min: number;
    max: number;
  };
  certifications: string[];
  distanceKm: number;
}

interface MatchingCriteria {
  projectDescription: string;
  category: string;
  budget: number;
  timeline: string;
  location: string;
  priorities: string[];
  style: string;
  materials: string[];
  size: string;
}

interface AIBuilderMatchingProps {
  onBuilderSelect?: (builder: BuilderMatch) => void;
  initialCriteria?: Partial<MatchingCriteria>;
  className?: string;
}

export function AIBuilderMatching({ onBuilderSelect, initialCriteria, className }: AIBuilderMatchingProps) {
  const [criteria, setCriteria] = useState<MatchingCriteria>({
    projectDescription: initialCriteria?.projectDescription || '',
    category: initialCriteria?.category || '',
    budget: initialCriteria?.budget || 0,
    timeline: initialCriteria?.timeline || '',
    location: initialCriteria?.location || '',
    priorities: initialCriteria?.priorities || [],
    style: initialCriteria?.style || '',
    materials: initialCriteria?.materials || [],
    size: initialCriteria?.size || ''
  });

  const [matches, setMatches] = useState<BuilderMatch[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const findMatchesMutation = useMutation({
    mutationFn: async (searchCriteria: MatchingCriteria) => {
      const response = await apiRequest("POST", "/api/ai/match-builders", searchCriteria);
      return response.json();
    },
    onSuccess: (data) => {
      setMatches(data.matches || []);
      setIsAnalyzing(false);
    },
    onError: (error) => {
      console.error("Error finding builder matches:", error);
      setIsAnalyzing(false);
    }
  });

  const handleFindMatches = () => {
    if (!criteria.projectDescription || !criteria.budget) {
      return;
    }

    setIsAnalyzing(true);
    findMatchesMutation.mutate(criteria);
  };

  const getMatchScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-600 bg-green-100';
    if (score >= 80) return 'text-blue-600 bg-blue-100';
    if (score >= 70) return 'text-orange-600 bg-orange-100';
    return 'text-gray-600 bg-gray-100';
  };

  const priorityOptions = [
    'Price', 'Quality', 'Speed', 'Communication', 'Experience', 'Local', 'Reviews', 'Sustainability'
  ];

  const categoryOptions = [
    'Tables', 'Chairs', 'Cabinets', 'Shelving', 'Beds', 'Desks', 'Custom', 'Other'
  ];

  const materialOptions = [
    'Oak', 'Maple', 'Walnut', 'Cherry', 'Pine', 'Mahogany', 'Bamboo', 'Reclaimed', 'Metal', 'Glass'
  ];

  return (
    <div className={`space-y-6 ${className}`}>
      {/* AI-Powered Matching Form */}
      <Card className="p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full">
            <Brain className="h-6 w-6 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-900">AI Builder Matching</h2>
            <p className="text-gray-600 text-sm">Let AI find the perfect builders for your project</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Project Description *
              </label>
              <Textarea
                placeholder="Describe your furniture project in detail..."
                value={criteria.projectDescription}
                onChange={(e) => setCriteria(prev => ({ ...prev, projectDescription: e.target.value }))}
                rows={4}
                data-testid="textarea-project-description"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                <Select
                  value={criteria.category}
                  onValueChange={(value) => setCriteria(prev => ({ ...prev, category: value }))}
                >
                  <SelectTrigger data-testid="select-category">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categoryOptions.map(option => (
                      <SelectItem key={option} value={option.toLowerCase()}>{option}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Budget *</label>
                <Input
                  type="number"
                  placeholder="$0"
                  value={criteria.budget || ''}
                  onChange={(e) => setCriteria(prev => ({ ...prev, budget: Number(e.target.value) }))}
                  data-testid="input-budget"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Timeline</label>
              <Select
                value={criteria.timeline}
                onValueChange={(value) => setCriteria(prev => ({ ...prev, timeline: value }))}
              >
                <SelectTrigger data-testid="select-timeline">
                  <SelectValue placeholder="Select timeline" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="rush">Rush (1-2 weeks)</SelectItem>
                  <SelectItem value="standard">Standard (2-6 weeks)</SelectItem>
                  <SelectItem value="flexible">Flexible (6+ weeks)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
              <Input
                placeholder="City, State or ZIP code"
                value={criteria.location}
                onChange={(e) => setCriteria(prev => ({ ...prev, location: e.target.value }))}
                data-testid="input-location"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Priorities (select up to 3)</label>
              <div className="flex flex-wrap gap-2">
                {priorityOptions.map(priority => (
                  <Badge
                    key={priority}
                    variant={criteria.priorities.includes(priority) ? "default" : "outline"}
                    className="cursor-pointer"
                    onClick={() => {
                      setCriteria(prev => ({
                        ...prev,
                        priorities: prev.priorities.includes(priority)
                          ? prev.priorities.filter(p => p !== priority)
                          : prev.priorities.length < 3 
                            ? [...prev.priorities, priority]
                            : prev.priorities
                      }));
                    }}
                    data-testid={`badge-priority-${priority.toLowerCase()}`}
                  >
                    {priority}
                  </Badge>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Preferred Materials</label>
              <div className="flex flex-wrap gap-2">
                {materialOptions.map(material => (
                  <Badge
                    key={material}
                    variant={criteria.materials.includes(material) ? "default" : "outline"}
                    className="cursor-pointer"
                    onClick={() => {
                      setCriteria(prev => ({
                        ...prev,
                        materials: prev.materials.includes(material)
                          ? prev.materials.filter(m => m !== material)
                          : [...prev.materials, material]
                      }));
                    }}
                    data-testid={`badge-material-${material.toLowerCase()}`}
                  >
                    {material}
                  </Badge>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Size</label>
              <Select
                value={criteria.size}
                onValueChange={(value) => setCriteria(prev => ({ ...prev, size: value }))}
              >
                <SelectTrigger data-testid="select-size">
                  <SelectValue placeholder="Select size" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="small">Small</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="large">Large</SelectItem>
                  <SelectItem value="custom">Custom Size</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        <div className="mt-6 flex justify-center">
          <Button
            onClick={handleFindMatches}
            disabled={!criteria.projectDescription || !criteria.budget || isAnalyzing}
            className="px-8"
            data-testid="button-find-matches"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                AI Analyzing...
              </>
            ) : (
              <>
                <Zap className="h-4 w-4 mr-2" />
                Find Perfect Matches
              </>
            )}
          </Button>
        </div>
      </Card>

      {/* AI Matching Results */}
      {matches.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">AI-Recommended Builders</h3>
            <Badge variant="outline" className="bg-gradient-to-r from-blue-50 to-purple-50">
              {matches.length} matches found
            </Badge>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {matches.map((builder, index) => (
              <Card key={builder.id} className="p-6 hover:shadow-lg transition-shadow">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-900 text-lg">{builder.businessName}</h4>
                    <div className="flex items-center gap-4 text-sm text-gray-600 mt-1">
                      <span className="flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        {builder.location} ({builder.distanceKm}km away)
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {builder.responseTime}
                      </span>
                    </div>
                  </div>
                  <Badge 
                    className={`${getMatchScoreColor(builder.matchScore)} font-semibold`}
                    data-testid={`badge-match-score-${index}`}
                  >
                    {builder.matchScore}% Match
                  </Badge>
                </div>

                <div className="flex items-center gap-4 mb-4">
                  <div className="flex items-center gap-1">
                    <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    <span className="font-medium">{builder.rating}</span>
                    <span className="text-gray-600 text-sm">({builder.reviewCount} reviews)</span>
                  </div>
                  <div className="flex items-center gap-1 text-sm text-gray-600">
                    <Award className="h-4 w-4" />
                    {builder.completedProjects} projects
                  </div>
                </div>

                <div className="mb-4">
                  <div className="flex flex-wrap gap-2 mb-2">
                    {builder.specialties.slice(0, 3).map(specialty => (
                      <Badge key={specialty} variant="secondary" className="text-xs">
                        {specialty}
                      </Badge>
                    ))}
                    {builder.specialties.length > 3 && (
                      <Badge variant="outline" className="text-xs">
                        +{builder.specialties.length - 3} more
                      </Badge>
                    )}
                  </div>

                  {builder.certifications.length > 0 && (
                    <div className="flex flex-wrap gap-1 mb-2">
                      {builder.certifications.map(cert => (
                        <Badge key={cert} variant="outline" className="text-xs bg-green-50 text-green-700">
                          ✓ {cert}
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mb-4">
                  <h5 className="font-medium text-gray-900 text-sm mb-2">Why This Match:</h5>
                  <ul className="text-sm text-gray-600 space-y-1">
                    {builder.matchReasons.slice(0, 3).map((reason, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="text-green-500 mt-0.5">•</span>
                        {reason}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex items-center justify-between pt-4 border-t">
                  <div>
                    <span className="font-medium text-gray-900">
                      ${builder.priceRange.min.toLocaleString()} - ${builder.priceRange.max.toLocaleString()}
                    </span>
                    <div className="text-xs text-gray-600">{builder.availability}</div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => window.open(`/builders/${builder.userId}`, '_blank')}
                      data-testid={`button-view-profile-${index}`}
                    >
                      View Profile
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => onBuilderSelect?.(builder)}
                      data-testid={`button-select-builder-${index}`}
                    >
                      Select Builder
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {!isAnalyzing && matches.length === 0 && criteria.projectDescription && criteria.budget > 0 && (
        <Card className="p-12 text-center">
          <Brain className="h-16 w-16 mx-auto mb-4 text-gray-300" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Ready to Find Your Perfect Builder</h3>
          <p className="text-gray-600 mb-6">Click "Find Perfect Matches" to let AI analyze and recommend the best builders for your project</p>
        </Card>
      )}
    </div>
  );
}