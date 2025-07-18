import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Header } from "@/components/header";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { Hammer, Star, MapPin, DollarSign, CheckCircle, Search, User, Shield, AlertCircle } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

const verificationSchema = z.object({
  businessName: z.string().min(2, "Business name is required"),
  businessAddress: z.string().min(5, "Business address is required"),
  businessPhone: z.string().min(10, "Phone number is required"),
  instagramHandle: z.string().optional(),
  websiteUrl: z.string().optional(),
  additionalInfo: z.string().min(10, "Please provide additional verification info"),
});

type VerificationData = z.infer<typeof verificationSchema>;

export default function BuilderSignup() {
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [showCreateNew, setShowCreateNew] = useState(false);
  const [selectedProfile, setSelectedProfile] = useState<any>(null);
  const [showVerificationDialog, setShowVerificationDialog] = useState(false);

  // Get available profiles for claiming
  const { data: availableProfiles } = useQuery({
    queryKey: ["/api/builders/available-profiles"],
    queryFn: async () => {
      const response = await fetch("/api/builders/available-profiles");
      if (!response.ok) throw new Error("Failed to fetch available profiles");
      return response.json();
    },
  });

  const claimProfileMutation = useMutation({
    mutationFn: async ({ profileId, verificationData }: { profileId: number; verificationData: VerificationData }) => {
      return apiRequest("POST", `/api/builders/${profileId}/claim`, verificationData);
    },
    onSuccess: () => {
      toast({
        title: "Profile Claim Submitted!",
        description: "Your verification request has been submitted and is under review.",
      });
      setShowVerificationDialog(false);
      setSelectedProfile(null);
    },
    onError: (error) => {
      toast({
        title: "Verification Failed",
        description: error.message || "Failed to submit verification",
        variant: "destructive",
      });
    },
  });

  const createBuilderMutation = useMutation({
    mutationFn: async (data: VerificationData) => {
      return apiRequest("POST", "/api/builders/apply", data);
    },
    onSuccess: () => {
      toast({
        title: "Builder Application Submitted!",
        description: "Your application has been submitted for admin review.",
      });
      setShowCreateNew(false);
    },
    onError: (error) => {
      toast({
        title: "Error Submitting Application",
        description: error.message || "Failed to submit builder application",
        variant: "destructive",
      });
    },
  });

  const verificationForm = useForm<VerificationData>({
    resolver: zodResolver(verificationSchema),
    defaultValues: {
      businessName: "",
      businessAddress: "",
      businessPhone: "",
      instagramHandle: "",
      websiteUrl: "",
      additionalInfo: "",
    },
  });

  const handleClaimProfile = (profile: any) => {
    if (!isAuthenticated) {
      window.location.href = "/api/login";
      return;
    }
    
    setSelectedProfile(profile);
    verificationForm.setValue("businessName", profile.businessName);
    if (profile.instagramUrl) {
      verificationForm.setValue("instagramHandle", profile.instagramUrl);
    }
    setShowVerificationDialog(true);
  };

  const onVerificationSubmit = (data: VerificationData) => {
    if (selectedProfile) {
      claimProfileMutation.mutate({ 
        profileId: selectedProfile.id, 
        verificationData: data 
      });
    }
  };

  const onSubmit = (data: VerificationData) => {
    createBuilderMutation.mutate(data);
  };

  const filteredProfiles = availableProfiles?.filter((profile: any) => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      profile.businessName.toLowerCase().includes(query) ||
      profile.location.toLowerCase().includes(query) ||
      profile.specialties.some((specialty: string) => specialty.toLowerCase().includes(query))
    );
  });

  // If user wants to create a new profile, show the application form
  if (showCreateNew) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <Button 
                variant="ghost" 
                onClick={() => setShowCreateNew(false)}
                className="text-neutral-light hover:text-neutral"
              >
                ← Back to Profile Claiming
              </Button>
            </div>
            <div className="text-center">
              <Shield className="h-16 w-16 text-wood mx-auto mb-4" />
              <h1 className="text-3xl font-bold text-neutral mb-2">Apply as New Builder</h1>
              <p className="text-lg text-neutral-light">
                Submit your application to join our builder community. All applications are reviewed by our team.
              </p>
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <div className="flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-blue-600 mt-0.5" />
              <div>
                <h4 className="font-semibold text-blue-800">Application Review Process</h4>
                <p className="text-sm text-blue-700">
                  Your application will be reviewed by our admin team to ensure quality and legitimacy. 
                  You'll be notified once your application is approved.
                </p>
              </div>
            </div>
          </div>

          <Form {...verificationForm}>
            <form onSubmit={verificationForm.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={verificationForm.control}
                  name="businessName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Business Name</FormLabel>
                      <FormControl>
                        <Input placeholder="Your business name" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={verificationForm.control}
                  name="businessPhone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Business Phone</FormLabel>
                      <FormControl>
                        <Input placeholder="(555) 123-4567" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={verificationForm.control}
                name="businessAddress"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Business Address</FormLabel>
                    <FormControl>
                      <Input placeholder="123 Main St, City, State 12345" {...field} />
                    </FormControl>
                    <FormDescription>
                      Full address where your business operates
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={verificationForm.control}
                  name="instagramHandle"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Instagram Handle (Optional)</FormLabel>
                      <FormControl>
                        <Input placeholder="@yourbusiness" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={verificationForm.control}
                  name="websiteUrl"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Website URL (Optional)</FormLabel>
                      <FormControl>
                        <Input placeholder="https://yourbusiness.com" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={verificationForm.control}
                name="additionalInfo"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tell Us About Your Business</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Please describe your business, experience, specialties, and any other relevant information that helps us understand your work..."
                        className="min-h-[120px]"
                        {...field} 
                      />
                    </FormControl>
                    <FormDescription>
                      Include details about your experience, specialties, and business background
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button
                type="submit"
                disabled={createBuilderMutation.isPending}
                className="w-full bg-primary hover:bg-primary/90"
              >
                {createBuilderMutation.isPending ? (
                  "Submitting Application..."
                ) : (
                  "Submit Builder Application"
                )}
              </Button>
            </form>
          </Form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center mb-8">
          <Hammer className="h-16 w-16 text-wood mx-auto mb-4" />
          <h1 className="text-3xl font-bold text-neutral mb-2">Join Our Builder Community</h1>
          <p className="text-lg text-neutral-light">
            Claim your existing profile or create a new one to start connecting with customers.
          </p>
        </div>

        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-neutral-light" />
                <Input
                  placeholder="Search by business name, location, or specialty..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Button
              onClick={() => {
                if (!isAuthenticated) {
                  window.location.href = "/api/login";
                } else {
                  setShowCreateNew(true);
                }
              }}
              variant="outline"
              className="flex items-center gap-2"
            >
              <User className="h-4 w-4" />
              {isAuthenticated ? "Create New Profile" : "Sign In to Create Profile"}
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProfiles?.map((profile: any) => (
            <Card key={profile.id} className="overflow-hidden">
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-neutral mb-2">{profile.businessName}</h3>
                    <div className="flex items-center gap-2 text-sm text-neutral-light mb-2">
                      <MapPin className="h-4 w-4" />
                      <span>{profile.location}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-neutral-light mb-2">
                      <DollarSign className="h-4 w-4" />
                      <span>${profile.hourlyRate}/hour</span>
                    </div>
                    <div className="flex items-center gap-2 mb-3">
                      <Star className="h-4 w-4 text-yellow-500 fill-current" />
                      <span className="text-sm font-medium">{profile.rating}</span>
                      <span className="text-sm text-neutral-light">({profile.reviewCount} reviews)</span>
                    </div>
                  </div>
                  <Badge variant={profile.maturity === "Expert" ? "default" : "secondary"}>
                    {profile.maturity}
                  </Badge>
                </div>
                
                <p className="text-sm text-neutral-light mb-4 line-clamp-3">
                  {profile.bio}
                </p>
                
                <div className="flex flex-wrap gap-2 mb-4">
                  {profile.specialties.slice(0, 3).map((specialty: string) => (
                    <Badge key={specialty} variant="outline" className="text-xs">
                      {specialty}
                    </Badge>
                  ))}
                  {profile.specialties.length > 3 && (
                    <Badge variant="outline" className="text-xs">
                      +{profile.specialties.length - 3} more
                    </Badge>
                  )}
                </div>
                <Button
                  onClick={() => handleClaimProfile(profile)}
                  disabled={claimProfileMutation.isPending}
                  className="w-full bg-primary hover:bg-primary/90"
                >
                  {claimProfileMutation.isPending ? (
                    "Verifying..."
                  ) : (
                    <>
                      <Shield className="h-4 w-4 mr-2" />
                      {isAuthenticated ? "Verify & Claim" : "Sign In to Claim"}
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredProfiles?.length === 0 && (
          <div className="text-center py-12">
            <p className="text-neutral-light mb-4">
              No profiles found matching your search. Try different keywords or create a new profile.
            </p>
            <Button
              onClick={() => {
                if (!isAuthenticated) {
                  window.location.href = "/api/login";
                } else {
                  setShowCreateNew(true);
                }
              }}
              className="bg-primary hover:bg-primary/90"
            >
              {isAuthenticated ? "Create New Profile" : "Sign In to Create Profile"}
            </Button>
          </div>
        )}

        {/* Verification Dialog */}
        <Dialog open={showVerificationDialog} onOpenChange={setShowVerificationDialog}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Verify Your Identity
              </DialogTitle>
              <DialogDescription>
                To claim "{selectedProfile?.businessName}", please provide information that verifies you are the rightful owner of this business.
              </DialogDescription>
            </DialogHeader>
            
            <Form {...verificationForm}>
              <form onSubmit={verificationForm.handleSubmit(onVerificationSubmit)} className="space-y-4">
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="h-5 w-5 text-yellow-600 mt-0.5" />
                    <div>
                      <h4 className="font-semibold text-yellow-800">Identity Verification Required</h4>
                      <p className="text-sm text-yellow-700">
                        We need to verify that you are the legitimate owner of this business before transferring the profile.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={verificationForm.control}
                    name="businessName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Business Name</FormLabel>
                        <FormControl>
                          <Input placeholder="Your business name" {...field} />
                        </FormControl>
                        <FormDescription>
                          Must match the profile business name
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={verificationForm.control}
                    name="businessPhone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Business Phone</FormLabel>
                        <FormControl>
                          <Input placeholder="(555) 123-4567" {...field} />
                        </FormControl>
                        <FormDescription>
                          Publicly listed business number
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={verificationForm.control}
                  name="businessAddress"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Business Address</FormLabel>
                      <FormControl>
                        <Input placeholder="123 Main St, City, State 12345" {...field} />
                      </FormControl>
                      <FormDescription>
                        Full address where your business operates
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={verificationForm.control}
                    name="instagramHandle"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Instagram Handle (Optional)</FormLabel>
                        <FormControl>
                          <Input placeholder="@yourbusiness" {...field} />
                        </FormControl>
                        <FormDescription>
                          Instagram account for your business
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={verificationForm.control}
                    name="websiteUrl"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Website URL (Optional)</FormLabel>
                        <FormControl>
                          <Input placeholder="https://yourbusiness.com" {...field} />
                        </FormControl>
                        <FormDescription>
                          Your business website
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={verificationForm.control}
                  name="additionalInfo"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Additional Verification Information</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Please provide any additional information that helps verify your identity as the owner of this business (e.g., years in business, previous work, business license info, etc.)"
                          className="min-h-[100px]"
                          {...field} 
                        />
                      </FormControl>
                      <FormDescription>
                        Help us verify your identity with additional details
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex justify-end gap-3 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShowVerificationDialog(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={claimProfileMutation.isPending}
                    className="bg-primary hover:bg-primary/90"
                  >
                    {claimProfileMutation.isPending ? (
                      "Submitting..."
                    ) : (
                      "Submit Verification"
                    )}
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}