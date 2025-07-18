import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Header } from "@/components/header";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { Hammer, Star, MapPin, DollarSign, Camera, CheckCircle, Search, User } from "lucide-react";
import { useLocation } from "wouter";

const builderSignupSchema = z.object({
  businessName: z.string().min(2, "Business name must be at least 2 characters"),
  bio: z.string().min(50, "Please provide a detailed bio (at least 50 characters)"),
  location: z.string().min(2, "Location is required"),
  zipCode: z.string().min(5, "Valid ZIP code required"),
  hourlyRate: z.string().min(1, "Hourly rate is required"),
  specialties: z.array(z.string()).min(1, "Select at least one specialty"),
  maturity: z.enum(["Hobbyist", "Amateur", "Professional", "Expert"]),
  instagramUrl: z.string().optional(),
});

type BuilderSignupData = z.infer<typeof builderSignupSchema>;

const specialtyOptions = [
  "Custom Furniture",
  "Woodworking",
  "Cabinetry",
  "Tables & Desks",
  "Chairs & Seating",
  "Storage Solutions",
  "Kitchen Cabinets",
  "Bedroom Furniture",
  "Living Room Furniture",
  "Office Furniture",
  "Outdoor Furniture",
  "Restoration",
  "Carving",
  "Design",
  "Upholstery"
];

export default function BuilderSignup() {
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [selectedSpecialties, setSelectedSpecialties] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [showCreateNew, setShowCreateNew] = useState(false);
  const [selectedProfile, setSelectedProfile] = useState<any>(null);

  // Get available profiles for claiming
  const { data: availableProfiles } = useQuery({
    queryKey: ["/api/builders/available-profiles"],
    queryFn: async () => {
      const response = await fetch("/api/builders/available-profiles");
      if (!response.ok) throw new Error("Failed to fetch available profiles");
      return response.json();
    },
    enabled: isAuthenticated,
  });

  // If user is not authenticated, prompt them to log in
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="max-w-md mx-auto text-center">
          <Hammer className="h-16 w-16 text-wood mx-auto mb-6" />
          <h1 className="text-2xl font-bold text-neutral mb-4">Join Our Builder Community</h1>
          <p className="text-neutral-light mb-6">
            Sign in to create your builder profile and start connecting with customers looking for custom furniture.
          </p>
          <Button
            onClick={() => window.location.href = "/api/login"}
            className="bg-primary hover:bg-primary/90"
          >
            Sign In to Get Started
          </Button>
        </div>
      </div>
    );
  }

  const form = useForm<BuilderSignupData>({
    resolver: zodResolver(builderSignupSchema),
    defaultValues: {
      businessName: "",
      bio: "",
      location: "",
      zipCode: "",
      hourlyRate: "",
      specialties: [],
      maturity: "Amateur",
      instagramUrl: "",
    },
  });

  const createBuilderMutation = useMutation({
    mutationFn: async (data: BuilderSignupData) => {
      return apiRequest("POST", "/api/builders", {
        ...data,
        specialties: selectedSpecialties,
      });
    },
    onSuccess: () => {
      toast({
        title: "Builder Profile Created!",
        description: "Welcome to Built In By For. Your builder profile is now live.",
      });
      setLocation("/dashboard");
    },
    onError: (error) => {
      toast({
        title: "Error Creating Profile",
        description: error.message || "Failed to create builder profile",
        variant: "destructive",
      });
    },
  });

  const claimProfileMutation = useMutation({
    mutationFn: async (profileId: number) => {
      return apiRequest("POST", `/api/builders/${profileId}/claim`, {});
    },
    onSuccess: () => {
      toast({
        title: "Profile Claimed Successfully!",
        description: "Welcome to Built In By For. Your profile is now verified and active.",
      });
      setLocation("/dashboard");
    },
    onError: (error) => {
      toast({
        title: "Error Claiming Profile",
        description: error.message || "Failed to claim profile",
        variant: "destructive",
      });
    },
  });

  const toggleSpecialty = (specialty: string) => {
    setSelectedSpecialties(prev => 
      prev.includes(specialty) 
        ? prev.filter(s => s !== specialty)
        : [...prev, specialty]
    );
  };

  const onSubmit = (data: BuilderSignupData) => {
    createBuilderMutation.mutate({ ...data, specialties: selectedSpecialties });
  };

  const filteredProfiles = availableProfiles?.filter((profile: any) => {
    if (!searchQuery) return true;
    return (
      profile.businessName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      profile.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
      profile.specialties.some((s: string) => s.toLowerCase().includes(searchQuery.toLowerCase()))
    );
  });

  // Main profile claiming interface
  if (!showCreateNew) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center mb-8">
            <Hammer className="h-16 w-16 text-wood mx-auto mb-4" />
            <h1 className="text-3xl font-bold text-neutral mb-2">Claim Your Builder Profile</h1>
            <p className="text-neutral-light max-w-2xl mx-auto">
              We've created profiles for skilled builders across the country. Find yours and claim it to start 
              connecting with customers looking for custom furniture.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 mb-8">
            <div className="flex-1">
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
              onClick={() => setShowCreateNew(true)}
              variant="outline"
              className="flex items-center gap-2"
            >
              <User className="h-4 w-4" />
              Create New Profile
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProfiles?.map((profile: any) => (
              <Card key={profile.id} className="relative overflow-hidden group hover:shadow-lg transition-shadow">
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{profile.businessName}</CardTitle>
                    <Badge variant={
                      profile.maturity === 'Expert' ? 'default' :
                      profile.maturity === 'Professional' ? 'secondary' :
                      'outline'
                    }>
                      {profile.maturity}
                    </Badge>
                  </div>
                  <div className="flex items-center space-x-4 text-sm text-neutral-light">
                    <span className="flex items-center">
                      <MapPin className="h-4 w-4 mr-1" />
                      {profile.location}
                    </span>
                    <span className="flex items-center">
                      <DollarSign className="h-4 w-4 mr-1" />
                      ${profile.hourlyRate}/hr
                    </span>
                    <span className="flex items-center">
                      <Star className="h-4 w-4 mr-1 text-yellow-500" />
                      {profile.rating}
                    </span>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-neutral-light mb-4 line-clamp-3">{profile.bio}</p>
                  <div className="flex flex-wrap gap-1 mb-4">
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
                    onClick={() => claimProfileMutation.mutate(profile.id)}
                    disabled={claimProfileMutation.isPending}
                    className="w-full bg-primary hover:bg-primary/90"
                  >
                    {claimProfileMutation.isPending ? (
                      "Claiming..."
                    ) : (
                      <>
                        <CheckCircle className="h-4 w-4 mr-2" />
                        Claim This Profile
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
                onClick={() => setShowCreateNew(true)}
                className="bg-primary hover:bg-primary/90"
              >
                Create New Profile
              </Button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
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
          <h1 className="text-3xl font-bold text-neutral mb-2">Create New Builder Profile</h1>
          <p className="text-lg text-neutral-light">
            Create a fresh profile from scratch if you couldn't find an existing one to claim.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Benefits Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Star className="h-5 w-5 mr-2 text-yellow-500" />
                  Why Join Built In By For?
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-start space-x-3">
                  <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
                  <div>
                    <p className="font-semibold text-sm">Direct Customer Access</p>
                    <p className="text-sm text-neutral-light">Connect with customers looking for custom furniture</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
                  <div>
                    <p className="font-semibold text-sm">Secure Payments</p>
                    <p className="text-sm text-neutral-light">Get paid securely through our platform</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
                  <div>
                    <p className="font-semibold text-sm">Portfolio Showcase</p>
                    <p className="text-sm text-neutral-light">Display your work to attract more customers</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
                  <div>
                    <p className="font-semibold text-sm">Project Management</p>
                    <p className="text-sm text-neutral-light">Track orders and communicate with customers</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Experience Levels</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex items-center space-x-2">
                  <Badge variant="outline">Hobbyist</Badge>
                  <span className="text-sm text-neutral-light">Casual maker</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Badge variant="secondary">Amateur</Badge>
                  <span className="text-sm text-neutral-light">Skilled hobbyist</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Badge variant="default">Professional</Badge>
                  <span className="text-sm text-neutral-light">Business owner</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Badge className="bg-green-600">Expert</Badge>
                  <span className="text-sm text-neutral-light">Master craftsperson</span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Form */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Create Your Builder Profile</CardTitle>
                <CardDescription>
                  Tell us about your business and skills to help customers find you
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="businessName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Business Name</FormLabel>
                            <FormControl>
                              <Input placeholder="e.g., Custom Woodworks LLC" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="maturity"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Experience Level</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select your experience level" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="Hobbyist">Hobbyist</SelectItem>
                                <SelectItem value="Amateur">Amateur</SelectItem>
                                <SelectItem value="Professional">Professional</SelectItem>
                                <SelectItem value="Expert">Expert</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <FormField
                      control={form.control}
                      name="bio"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>About Your Business</FormLabel>
                          <FormControl>
                            <Textarea
                              placeholder="Tell customers about your background, experience, and what makes your work special..."
                              className="min-h-32"
                              {...field}
                            />
                          </FormControl>
                          <FormDescription>
                            This will be displayed on your profile. Include your experience, specialties, and what makes your work unique.
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="location"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Location</FormLabel>
                            <FormControl>
                              <Input placeholder="e.g., Portland, OR" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="zipCode"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>ZIP Code</FormLabel>
                            <FormControl>
                              <Input placeholder="e.g., 97201" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="hourlyRate"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Hourly Rate (USD)</FormLabel>
                            <FormControl>
                              <Input placeholder="e.g., 75" type="number" {...field} />
                            </FormControl>
                            <FormDescription>
                              This helps customers understand your pricing
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="instagramUrl"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Instagram URL (Optional)</FormLabel>
                            <FormControl>
                              <Input placeholder="https://instagram.com/yourwoodshop" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div>
                      <FormLabel>Specialties</FormLabel>
                      <FormDescription className="mb-3">
                        Select all types of furniture you make (choose at least one)
                      </FormDescription>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                        {specialtyOptions.map((specialty) => (
                          <div
                            key={specialty}
                            className={`p-2 border rounded-lg cursor-pointer transition-colors ${
                              selectedSpecialties.includes(specialty)
                                ? "border-primary bg-primary/10 text-primary"
                                : "border-gray-200 hover:border-gray-300"
                            }`}
                            onClick={() => toggleSpecialty(specialty)}
                          >
                            <span className="text-sm font-medium">{specialty}</span>
                          </div>
                        ))}
                      </div>
                      {selectedSpecialties.length === 0 && (
                        <p className="text-sm text-red-500 mt-2">Please select at least one specialty</p>
                      )}
                    </div>

                    <div className="flex justify-end space-x-4">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setLocation("/builders")}
                      >
                        Cancel
                      </Button>
                      <Button
                        type="submit"
                        disabled={createBuilderMutation.isPending || selectedSpecialties.length === 0}
                        className="bg-primary hover:bg-primary/90"
                      >
                        {createBuilderMutation.isPending ? "Creating Profile..." : "Create Builder Profile"}
                      </Button>
                    </div>
                  </form>
                </Form>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}