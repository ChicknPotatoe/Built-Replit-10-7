import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Header } from "@/components/header";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { 
  Search,
  CheckCircle,
  AlertCircle,
  Phone,
  MapPin,
  Instagram,
  Facebook,
  ExternalLink,
  Clock,
  Shield,
  Users
} from "lucide-react";
import { useLocation } from "wouter";

interface VerifiedBuilder {
  id: number;
  businessName: string;
  location: string;
  maturity: string;
  specialties: string[];
  rating: number;
  reviewCount: number;
  foundedYear?: number;
  instagramUrl?: string;
  verified: boolean;
  status: string;
}

export default function ClaimBuilderProfile() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedBuilder, setSelectedBuilder] = useState<VerifiedBuilder | null>(null);
  const [claimForm, setClaimForm] = useState({
    fullName: "",
    businessAddress: "",
    phoneNumber: "",
    socialMediaUrl: "",
    verificationMethod: "phone", // "phone" or "social"
    additionalInfo: ""
  });

  // Get verified builders for claiming (only verified/identified builders, not pending)
  const { data: availableBuilders, isLoading } = useQuery<VerifiedBuilder[]>({
    queryKey: ["/api/available-builder-profiles"],
  });

  // Search builders
  const filteredBuilders = availableBuilders?.filter((builder: VerifiedBuilder) => 
    builder.businessName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    builder.location.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  // Submit claim application
  const claimMutation = useMutation({
    mutationFn: async (claimData: any) => {
      return apiRequest("POST", "/api/claim-builder-profile", claimData);
    },
    onSuccess: () => {
      toast({
        title: "Claim Submitted Successfully",
        description: "We'll contact you within 24 hours to verify your identity via phone or social media.",
      });
      // Redirect to a success/pending page
      setLocation("/claim-pending");
    },
    onError: (error) => {
      toast({
        title: "Claim Failed",
        description: "There was an error submitting your claim. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleClaimSubmit = () => {
    if (!selectedBuilder) {
      toast({
        title: "No Builder Selected",
        description: "Please select a builder profile to claim.",
        variant: "destructive",
      });
      return;
    }

    if (!claimForm.fullName || !claimForm.businessAddress || !claimForm.phoneNumber) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    claimMutation.mutate({
      builderId: selectedBuilder.id,
      fullName: claimForm.fullName,
      businessAddress: claimForm.businessAddress,
      phoneNumber: claimForm.phoneNumber,
      socialMediaUrl: claimForm.socialMediaUrl,
      verificationMethod: claimForm.verificationMethod,
      additionalInfo: claimForm.additionalInfo,
    });
  };

  const getMaturityColor = (maturity: string) => {
    switch (maturity) {
      case 'Expert': return 'bg-purple-100 text-purple-800';
      case 'Professional': return 'bg-blue-100 text-blue-800';
      case 'Amateur': return 'bg-green-100 text-green-800';
      case 'Hobbyist': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-neutral mb-2">
            Claim Your Builder Profile
          </h1>
          <p className="text-lg text-neutral-light">
            Find and claim your existing business profile to start receiving orders
          </p>
        </div>

        {/* Info Card */}
        <Card className="mb-8 border-blue-200 bg-blue-50">
          <CardContent className="p-6">
            <div className="flex items-start gap-3">
              <Shield className="h-6 w-6 text-blue-600 mt-1" />
              <div>
                <h3 className="font-semibold text-blue-900 mb-2">Verification Process</h3>
                <p className="text-blue-800 text-sm mb-3">
                  To ensure quality and trust, all builder profiles require verification. After claiming, we'll:
                </p>
                <ul className="text-blue-800 text-sm space-y-1">
                  <li>• Contact you within 24 hours via phone or social media</li>
                  <li>• Verify your business name, address, and credentials</li>
                  <li>• Activate your profile once verified</li>
                  <li>• Provide access to the builder dashboard and order system</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {!selectedBuilder ? (
          // Search and Select Builder
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Search className="h-5 w-5" />
                Find Your Business Profile
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="mb-6">
                <Label htmlFor="search">Search by business name or location</Label>
                <Input
                  id="search"
                  placeholder="e.g., Custom Woodworks, Seattle WA"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="mt-2"
                />
              </div>

              {isLoading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="animate-pulse">
                      <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                      <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                    </div>
                  ))}
                </div>
              ) : filteredBuilders.length > 0 ? (
                <div className="space-y-4">
                  {filteredBuilders.map((builder: VerifiedBuilder) => (
                    <Card 
                      key={builder.id} 
                      className="border border-gray-200 hover:border-primary cursor-pointer transition-colors"
                      onClick={() => setSelectedBuilder(builder)}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-3">
                            <h4 className="font-semibold">{builder.businessName}</h4>
                            <Badge className={getMaturityColor(builder.maturity)}>
                              {builder.maturity}
                            </Badge>
                            {builder.verified && (
                              <Badge variant="secondary" className="bg-green-100 text-green-800">
                                <CheckCircle className="h-3 w-3 mr-1" />
                                Verified
                              </Badge>
                            )}
                          </div>
                          <div className="flex items-center gap-1">
                            <Users className="h-4 w-4 text-gray-500" />
                            <span className="text-sm text-gray-600">
                              {builder.rating} ({builder.reviewCount})
                            </span>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-4 text-sm text-gray-600 mb-2">
                          <div className="flex items-center gap-1">
                            <MapPin className="h-4 w-4" />
                            {builder.location}
                          </div>
                          {builder.foundedYear && (
                            <div className="flex items-center gap-1">
                              <Clock className="h-4 w-4" />
                              Est. {builder.foundedYear}
                            </div>
                          )}
                          {builder.instagramUrl && (
                            <div className="flex items-center gap-1">
                              <Instagram className="h-4 w-4" />
                              Instagram
                            </div>
                          )}
                        </div>
                        
                        {builder.specialties.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {builder.specialties.slice(0, 3).map((specialty, index) => (
                              <Badge key={index} variant="outline" className="text-xs">
                                {specialty}
                              </Badge>
                            ))}
                            {builder.specialties.length > 3 && (
                              <Badge variant="outline" className="text-xs">
                                +{builder.specialties.length - 3} more
                              </Badge>
                            )}
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Search className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    {searchQuery ? "No profiles found" : "Search for your business"}
                  </h3>
                  <p className="text-gray-600">
                    {searchQuery 
                      ? "Try a different business name or location" 
                      : "Enter your business name or location to find your profile"
                    }
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        ) : (
          // Claim Form
          <div className="space-y-6">
            {/* Selected Builder */}
            <Card className="border-primary">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-semibold">{selectedBuilder.businessName}</h4>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setSelectedBuilder(null)}
                  >
                    Change
                  </Button>
                </div>
                <div className="flex items-center gap-4 text-sm text-gray-600">
                  <div className="flex items-center gap-1">
                    <MapPin className="h-4 w-4" />
                    {selectedBuilder.location}
                  </div>
                  <Badge className={getMaturityColor(selectedBuilder.maturity)}>
                    {selectedBuilder.maturity}
                  </Badge>
                </div>
              </CardContent>
            </Card>

            {/* Claim Form */}
            <Card>
              <CardHeader>
                <CardTitle>Verification Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="fullName">Full Name *</Label>
                    <Input
                      id="fullName"
                      placeholder="Your legal name"
                      value={claimForm.fullName}
                      onChange={(e) => setClaimForm({...claimForm, fullName: e.target.value})}
                    />
                  </div>
                  <div>
                    <Label htmlFor="phoneNumber">Phone Number *</Label>
                    <Input
                      id="phoneNumber"
                      placeholder="(555) 123-4567"
                      value={claimForm.phoneNumber}
                      onChange={(e) => setClaimForm({...claimForm, phoneNumber: e.target.value})}
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="businessAddress">Business Address *</Label>
                  <Textarea
                    id="businessAddress"
                    placeholder="Full business address including street, city, state, ZIP"
                    value={claimForm.businessAddress}
                    onChange={(e) => setClaimForm({...claimForm, businessAddress: e.target.value})}
                  />
                </div>

                <div>
                  <Label htmlFor="socialMediaUrl">Social Media or Website URL</Label>
                  <Input
                    id="socialMediaUrl"
                    placeholder="Instagram, Facebook, or business website"
                    value={claimForm.socialMediaUrl}
                    onChange={(e) => setClaimForm({...claimForm, socialMediaUrl: e.target.value})}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    We'll use this to verify your business authenticity
                  </p>
                </div>

                <div>
                  <Label>Preferred Verification Method</Label>
                  <div className="flex gap-4 mt-2">
                    <label className="flex items-center gap-2">
                      <input
                        type="radio"
                        value="phone"
                        checked={claimForm.verificationMethod === "phone"}
                        onChange={(e) => setClaimForm({...claimForm, verificationMethod: e.target.value})}
                      />
                      <Phone className="h-4 w-4" />
                      Phone Call
                    </label>
                    <label className="flex items-center gap-2">
                      <input
                        type="radio"
                        value="social"
                        checked={claimForm.verificationMethod === "social"}
                        onChange={(e) => setClaimForm({...claimForm, verificationMethod: e.target.value})}
                      />
                      <Instagram className="h-4 w-4" />
                      Social Media
                    </label>
                  </div>
                </div>

                <div>
                  <Label htmlFor="additionalInfo">Additional Information (optional)</Label>
                  <Textarea
                    id="additionalInfo"
                    placeholder="Any additional information to help verify your business"
                    value={claimForm.additionalInfo}
                    onChange={(e) => setClaimForm({...claimForm, additionalInfo: e.target.value})}
                  />
                </div>

                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="h-5 w-5 text-yellow-600 mt-0.5" />
                    <div>
                      <h4 className="font-medium text-yellow-800 mb-1">Verification Timeline</h4>
                      <p className="text-yellow-700 text-sm">
                        After submitting, our team will contact you within 24 hours via your preferred method 
                        to verify your identity and business ownership. Once verified, you'll have full access 
                        to your builder dashboard and can start receiving orders.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex gap-3">
                  <Button 
                    onClick={handleClaimSubmit}
                    disabled={claimMutation.isPending}
                    className="flex-1"
                  >
                    {claimMutation.isPending ? "Submitting..." : "Submit Claim"}
                  </Button>
                  <Button 
                    variant="outline" 
                    onClick={() => setSelectedBuilder(null)}
                  >
                    Back
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}