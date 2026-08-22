import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { CheckCircle, XCircle, Plus, User, Building, Phone, Mail, MapPin, Calendar, DollarSign, Upload, Image as ImageIcon, Trash2, AlertCircle } from "lucide-react";
import { getQueryFn, queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { Redirect } from "wouter";

// Form validation schemas
const applicationSchema = z.object({
  businessName: z.string().min(2, "Business name must be at least 2 characters"),
  bio: z.string().min(50, "Bio must be at least 50 characters"),
  specialties: z.array(z.string()).min(1, "Please select at least one specialty"),
  location: z.string().min(2, "Location is required"),
  zipCode: z.string().min(5, "Valid ZIP code is required"),
  businessPhone: z.string().min(10, "Valid phone number is required"),
  businessAddress: z.string().optional(),
  websiteUrl: z.string().url().optional().or(z.literal("")),
  instagramUrl: z.string().url().optional().or(z.literal("")),
  tiktokUrl: z.string().url().optional().or(z.literal("")),
  foundedYear: z.number().min(1900).max(new Date().getFullYear()).optional(),
  hourlyRate: z.number().min(10).max(1000).optional(),
  maturity: z.enum(["Emerging", "Professional", "Master"]),
  additionalInfo: z.string().min(20, "Please provide additional information (min 20 characters)")
});

const portfolioSchema = z.object({
  title: z.string().min(2, "Title is required"),
  description: z.string().min(20, "Description must be at least 20 characters"),
  imageUrl: z.string().url("Valid image URL is required"),
  category: z.string().min(2, "Category is required"),
  materials: z.array(z.string()).min(1, "Please list at least one material"),
  completionDate: z.string(),
  clientLocation: z.string().optional(),
  approximatePrice: z.number().min(1).optional(),
  timeToComplete: z.string().optional(),
  specialTechniques: z.array(z.string()).optional()
});

const referralSchema = z.object({
  customerName: z.string().min(2, "Customer name is required"),
  customerEmail: z.string().email("Valid email is required"),
  customerPhone: z.string().min(10, "Valid phone number is required"),
  projectDescription: z.string().min(20, "Project description must be at least 20 characters"),
  customerRating: z.number().min(1).max(5).optional(),
  customerTestimonial: z.string().optional(),
  projectCompletionDate: z.string()
});

const FURNITURE_SPECIALTIES = [
  "Tables", "Chairs", "Cabinets", "Beds", "Dressers", "Bookcases", 
  "Desks", "Kitchen Islands", "Built-ins", "Outdoor Furniture",
  "Custom Millwork", "Restoration", "Upholstery", "Carving"
];

const FURNITURE_CATEGORIES = [
  "Living Room", "Bedroom", "Kitchen", "Dining Room", "Office", 
  "Outdoor", "Children's", "Storage", "Custom Built-ins", "Restoration"
];

const MATERIALS = [
  "Oak", "Maple", "Cherry", "Walnut", "Pine", "Cedar", "Mahogany",
  "Plywood", "MDF", "Metal", "Glass", "Fabric", "Leather"
];

type ApplicationData = z.infer<typeof applicationSchema>;
type PortfolioData = z.infer<typeof portfolioSchema>;
type ReferralData = z.infer<typeof referralSchema>;

function BuilderVerificationApply() {
  const [currentStep, setCurrentStep] = useState(1);
  const [applicationId, setApplicationId] = useState<number | null>(null);
  const [portfolioItems, setPortfolioItems] = useState<any[]>([]);
  const [referrals, setReferrals] = useState<any[]>([]);
  const [isPortfolioDialogOpen, setIsPortfolioDialogOpen] = useState(false);
  const [isReferralDialogOpen, setIsReferralDialogOpen] = useState(false);
  const { toast } = useToast();
  const { user } = useAuth();

  // Check if user already has an application
  const { data: applicationStatus } = useQuery<{ hasApplication?: boolean }>({
    queryKey: ["/api/builder-verification/status"],
    queryFn: getQueryFn({ on401: "returnNull" }),
    enabled: !!user
  });

  const applicationForm = useForm<ApplicationData>({
    resolver: zodResolver(applicationSchema),
    defaultValues: {
      specialties: [],
      maturity: "Professional"
    }
  });

  const portfolioForm = useForm<PortfolioData>({
    resolver: zodResolver(portfolioSchema),
    defaultValues: {
      materials: [],
      specialTechniques: []
    }
  });

  const referralForm = useForm<ReferralData>({
    resolver: zodResolver(referralSchema)
  });

  // Submit application mutation
  const submitApplicationMutation = useMutation({
    mutationFn: async (data: ApplicationData) => {
      const response = await apiRequest("POST", "/api/builder-verification/apply", data);
      return response.json();
    },
    onSuccess: (result) => {
      setApplicationId(result.application.id);
      setCurrentStep(2);
      queryClient.invalidateQueries({ queryKey: ["/api/builder-verification/status"] });
      toast({
        title: "Application submitted",
        description: "Now add your portfolio pieces to continue"
      });
    },
    onError: (error: any) => {
      toast({
        title: "Application failed",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  // Add portfolio item mutation
  const addPortfolioMutation = useMutation({
    mutationFn: async (data: PortfolioData) => {
      const response = await apiRequest("POST", `/api/builder-verification/${applicationId}/portfolio`, data);
      return response.json();
    },
    onSuccess: (result) => {
      setPortfolioItems(prev => [...prev, result.portfolioItem]);
      setIsPortfolioDialogOpen(false);
      portfolioForm.reset();
      toast({
        title: "Portfolio item added",
        description: "Portfolio piece has been added to your application"
      });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to add portfolio item",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  // Add referral mutation
  const addReferralMutation = useMutation({
    mutationFn: async (data: ReferralData) => {
      const response = await apiRequest("POST", `/api/builder-verification/${applicationId}/referrals`, data);
      return response.json();
    },
    onSuccess: (result) => {
      setReferrals(prev => [...prev, result.referral]);
      setIsReferralDialogOpen(false);
      referralForm.reset();
      toast({
        title: "Referral added",
        description: "Customer referral has been added to your application"
      });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to add referral",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  // Handle specialty selection
  const handleSpecialtyToggle = (specialty: string) => {
    const currentSpecialties = applicationForm.getValues("specialties");
    const updatedSpecialties = currentSpecialties.includes(specialty)
      ? currentSpecialties.filter(s => s !== specialty)
      : [...currentSpecialties, specialty];
    applicationForm.setValue("specialties", updatedSpecialties);
  };

  // Handle material selection in portfolio form
  const handleMaterialToggle = (material: string) => {
    const currentMaterials = portfolioForm.getValues("materials");
    const updatedMaterials = currentMaterials.includes(material)
      ? currentMaterials.filter(m => m !== material)
      : [...currentMaterials, material];
    portfolioForm.setValue("materials", updatedMaterials);
  };

  // Calculate progress
  const getProgress = () => {
    if (currentStep === 1) return 25;
    if (currentStep === 2) return 50 + Math.min(portfolioItems.length * 4, 40);
    if (currentStep === 3) return 90 + Math.min(referrals.length * 3, 10);
    return 100;
  };

  // Check requirements
  const getRequirementStatus = () => {
    return {
      application: currentStep > 1,
      portfolio: portfolioItems.length >= 10,
      referrals: referrals.length >= 3,
      canSubmit: currentStep > 1 && portfolioItems.length >= 10 && referrals.length >= 3
    };
  };

  // Redirect if user already has application
  if (applicationStatus?.hasApplication) {
    return <Redirect to="/builder-verification/status" />;
  }

  if (!user) {
    return <Redirect to="/auth" />;
  }

  const requirements = getRequirementStatus();

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4" data-testid="heading-verification-apply">
            Builder Verification Application
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Join Built In By For's network of verified builders. Complete all requirements to get verified and start building for customers.
          </p>
          
          <div className="mt-6">
            <Progress value={getProgress()} className="w-full max-w-md mx-auto" data-testid="progress-verification" />
            <p className="text-sm text-gray-500 mt-2">{Math.round(getProgress())}% Complete</p>
          </div>
        </div>

        {/* Requirements Overview */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="text-xl">Verification Requirements</CardTitle>
            <CardDescription>Complete all requirements to become a verified builder</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className={`flex items-center p-4 rounded-lg border-2 ${requirements.application ? 'border-green-200 bg-green-50' : 'border-gray-200'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center mr-3 ${requirements.application ? 'bg-green-500 text-white' : 'bg-gray-300'}`}>
                  {requirements.application ? <CheckCircle className="h-5 w-5" /> : "1"}
                </div>
                <div>
                  <h3 className="font-semibold">Application</h3>
                  <p className="text-sm text-gray-600">Basic business information</p>
                </div>
              </div>
              
              <div className={`flex items-center p-4 rounded-lg border-2 ${requirements.portfolio ? 'border-green-200 bg-green-50' : 'border-gray-200'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center mr-3 ${requirements.portfolio ? 'bg-green-500 text-white' : 'bg-gray-300'}`}>
                  {requirements.portfolio ? <CheckCircle className="h-5 w-5" /> : "2"}
                </div>
                <div>
                  <h3 className="font-semibold">10 Portfolio Pieces</h3>
                  <p className="text-sm text-gray-600">{portfolioItems.length}/10 submitted</p>
                </div>
              </div>
              
              <div className={`flex items-center p-4 rounded-lg border-2 ${requirements.referrals ? 'border-green-200 bg-green-50' : 'border-gray-200'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center mr-3 ${requirements.referrals ? 'bg-green-500 text-white' : 'bg-gray-300'}`}>
                  {requirements.referrals ? <CheckCircle className="h-5 w-5" /> : "3"}
                </div>
                <div>
                  <h3 className="font-semibold">3 Customer Referrals</h3>
                  <p className="text-sm text-gray-600">{referrals.length}/3 submitted</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Tabs value={currentStep.toString()} className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="1" disabled={currentStep < 1} data-testid="tab-application">
              Application
            </TabsTrigger>
            <TabsTrigger value="2" disabled={currentStep < 2} data-testid="tab-portfolio">
              Portfolio ({portfolioItems.length}/10)
            </TabsTrigger>
            <TabsTrigger value="3" disabled={currentStep < 3} data-testid="tab-referrals">
              Referrals ({referrals.length}/3)
            </TabsTrigger>
          </TabsList>

          {/* Step 1: Application Form */}
          <TabsContent value="1" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Business Information</CardTitle>
                <CardDescription>
                  Tell us about your furniture building business
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Form {...applicationForm}>
                  <form onSubmit={applicationForm.handleSubmit((data) => submitApplicationMutation.mutate(data))} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <FormField
                        control={applicationForm.control}
                        name="businessName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Business Name *</FormLabel>
                            <FormControl>
                              <Input {...field} placeholder="Your furniture business name" data-testid="input-business-name" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={applicationForm.control}
                        name="maturity"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Experience Level *</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger data-testid="select-maturity">
                                  <SelectValue placeholder="Select experience level" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="Emerging">Emerging (0-2 years)</SelectItem>
                                <SelectItem value="Professional">Professional (3-10 years)</SelectItem>
                                <SelectItem value="Master">Master (10+ years)</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={applicationForm.control}
                        name="location"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Location *</FormLabel>
                            <FormControl>
                              <Input {...field} placeholder="City, State" data-testid="input-location" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={applicationForm.control}
                        name="zipCode"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>ZIP Code *</FormLabel>
                            <FormControl>
                              <Input {...field} placeholder="12345" data-testid="input-zip-code" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={applicationForm.control}
                        name="businessPhone"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Business Phone *</FormLabel>
                            <FormControl>
                              <Input {...field} placeholder="(555) 123-4567" data-testid="input-business-phone" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={applicationForm.control}
                        name="hourlyRate"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Hourly Rate (Optional)</FormLabel>
                            <FormControl>
                              <Input 
                                {...field} 
                                type="number" 
                                placeholder="75"
                                onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : undefined)}
                                data-testid="input-hourly-rate"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <FormField
                      control={applicationForm.control}
                      name="businessAddress"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Business Address (Optional)</FormLabel>
                          <FormControl>
                            <Input {...field} placeholder="123 Workshop Lane, Craftsville, ST 12345" data-testid="input-business-address" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="space-y-4">
                      <FormLabel>Specialties * (Select all that apply)</FormLabel>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                        {FURNITURE_SPECIALTIES.map((specialty) => (
                          <Button
                            key={specialty}
                            type="button"
                            variant={applicationForm.watch("specialties").includes(specialty) ? "default" : "outline"}
                            size="sm"
                            onClick={() => handleSpecialtyToggle(specialty)}
                            className="justify-start"
                            data-testid={`button-specialty-${specialty.toLowerCase().replace(' ', '-')}`}
                          >
                            {specialty}
                          </Button>
                        ))}
                      </div>
                      {applicationForm.formState.errors.specialties && (
                        <p className="text-sm text-red-600">{applicationForm.formState.errors.specialties.message}</p>
                      )}
                    </div>

                    <FormField
                      control={applicationForm.control}
                      name="bio"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Business Bio *</FormLabel>
                          <FormControl>
                            <Textarea 
                              {...field} 
                              placeholder="Tell us about your furniture building experience, techniques, and what makes your work unique..."
                              className="min-h-[120px]"
                              data-testid="textarea-bio"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <FormField
                        control={applicationForm.control}
                        name="websiteUrl"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Website URL (Optional)</FormLabel>
                            <FormControl>
                              <Input {...field} placeholder="https://yourwebsite.com" data-testid="input-website-url" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={applicationForm.control}
                        name="instagramUrl"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Instagram URL (Optional)</FormLabel>
                            <FormControl>
                              <Input {...field} placeholder="https://instagram.com/yourbusiness" data-testid="input-instagram-url" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={applicationForm.control}
                        name="tiktokUrl"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>TikTok URL (Optional)</FormLabel>
                            <FormControl>
                              <Input {...field} placeholder="https://tiktok.com/@yourbusiness" data-testid="input-tiktok-url" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <FormField
                      control={applicationForm.control}
                      name="additionalInfo"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Additional Information *</FormLabel>
                          <FormControl>
                            <Textarea 
                              {...field} 
                              placeholder="Any additional information about your business, certifications, awards, or special capabilities..."
                              className="min-h-[100px]"
                              data-testid="textarea-additional-info"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <Button 
                      type="submit" 
                      className="w-full"
                      disabled={submitApplicationMutation.isPending}
                      data-testid="button-submit-application"
                    >
                      {submitApplicationMutation.isPending ? "Submitting..." : "Submit Application"}
                    </Button>
                  </form>
                </Form>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Step 2: Portfolio */}
          <TabsContent value="2" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Portfolio Pieces</CardTitle>
                    <CardDescription>
                      Add at least 10 pieces of your furniture work. High-quality photos and detailed descriptions help build trust.
                    </CardDescription>
                  </div>
                  <Dialog open={isPortfolioDialogOpen} onOpenChange={setIsPortfolioDialogOpen}>
                    <DialogTrigger asChild>
                      <Button data-testid="button-add-portfolio">
                        <Plus className="h-4 w-4 mr-2" />
                        Add Portfolio Piece
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                      <DialogHeader>
                        <DialogTitle>Add Portfolio Piece</DialogTitle>
                        <DialogDescription>
                          Add a furniture piece you've built to showcase your work
                        </DialogDescription>
                      </DialogHeader>
                      
                      <Form {...portfolioForm}>
                        <form onSubmit={portfolioForm.handleSubmit((data) => addPortfolioMutation.mutate(data))} className="space-y-4">
                          {/* Portfolio form fields */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FormField
                              control={portfolioForm.control}
                              name="title"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Title *</FormLabel>
                                  <FormControl>
                                    <Input {...field} placeholder="Custom Oak Dining Table" data-testid="input-portfolio-title" />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />

                            <FormField
                              control={portfolioForm.control}
                              name="category"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Category *</FormLabel>
                                  <Select onValueChange={field.onChange} value={field.value}>
                                    <FormControl>
                                      <SelectTrigger data-testid="select-portfolio-category">
                                        <SelectValue placeholder="Select category" />
                                      </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                      {FURNITURE_CATEGORIES.map((category) => (
                                        <SelectItem key={category} value={category}>{category}</SelectItem>
                                      ))}
                                    </SelectContent>
                                  </Select>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </div>

                          <FormField
                            control={portfolioForm.control}
                            name="description"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Description *</FormLabel>
                                <FormControl>
                                  <Textarea 
                                    {...field} 
                                    placeholder="Describe the piece, techniques used, challenges overcome..."
                                    className="min-h-[100px]"
                                    data-testid="textarea-portfolio-description"
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={portfolioForm.control}
                            name="imageUrl"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Image URL *</FormLabel>
                                <FormControl>
                                  <Input {...field} placeholder="https://example.com/image.jpg" data-testid="input-portfolio-image-url" />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <div className="space-y-2">
                            <FormLabel>Materials Used *</FormLabel>
                            <div className="grid grid-cols-3 gap-2">
                              {MATERIALS.map((material) => (
                                <Button
                                  key={material}
                                  type="button"
                                  variant={portfolioForm.watch("materials").includes(material) ? "default" : "outline"}
                                  size="sm"
                                  onClick={() => handleMaterialToggle(material)}
                                  className="justify-start"
                                  data-testid={`button-material-${material.toLowerCase()}`}
                                >
                                  {material}
                                </Button>
                              ))}
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <FormField
                              control={portfolioForm.control}
                              name="completionDate"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Completion Date *</FormLabel>
                                  <FormControl>
                                    <Input {...field} type="date" data-testid="input-completion-date" />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />

                            <FormField
                              control={portfolioForm.control}
                              name="approximatePrice"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Price (Optional)</FormLabel>
                                  <FormControl>
                                    <Input 
                                      {...field} 
                                      type="number" 
                                      placeholder="2500"
                                      onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : undefined)}
                                      data-testid="input-approximate-price"
                                    />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />

                            <FormField
                              control={portfolioForm.control}
                              name="timeToComplete"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Time to Complete</FormLabel>
                                  <FormControl>
                                    <Input {...field} placeholder="3 weeks" data-testid="input-time-to-complete" />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </div>

                          <div className="flex gap-3">
                            <Button type="submit" disabled={addPortfolioMutation.isPending} data-testid="button-save-portfolio">
                              {addPortfolioMutation.isPending ? "Adding..." : "Add Portfolio Piece"}
                            </Button>
                            <Button type="button" variant="outline" onClick={() => setIsPortfolioDialogOpen(false)}>
                              Cancel
                            </Button>
                          </div>
                        </form>
                      </Form>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardHeader>
              <CardContent>
                {portfolioItems.length === 0 ? (
                  <div className="text-center py-8">
                    <ImageIcon className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No portfolio pieces yet</h3>
                    <p className="text-gray-600 mb-4">Add your first piece to get started</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {portfolioItems.map((item, index) => (
                      <Card key={index} className="border">
                        <CardContent className="p-4">
                          <div className="aspect-video bg-gray-100 rounded mb-3 overflow-hidden">
                            <img 
                              src={item.imageUrl} 
                              alt={item.title}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = '/placeholder-furniture.jpg';
                              }}
                            />
                          </div>
                          <h4 className="font-medium text-sm mb-1">{item.title}</h4>
                          <p className="text-xs text-gray-600 mb-2">{item.category}</p>
                          <div className="flex flex-wrap gap-1">
                            {item.materials?.slice(0, 3).map((material: string, i: number) => (
                              <Badge key={i} variant="secondary" className="text-xs">
                                {material}
                              </Badge>
                            ))}
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
                
                {portfolioItems.length > 0 && portfolioItems.length < 10 && (
                  <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <div className="flex items-center">
                      <AlertCircle className="h-5 w-5 text-yellow-600 mr-3" />
                      <div>
                        <h4 className="font-medium text-yellow-800">Need {10 - portfolioItems.length} more pieces</h4>
                        <p className="text-sm text-yellow-700">Add at least 10 portfolio pieces to proceed to the next step</p>
                      </div>
                    </div>
                  </div>
                )}

                {portfolioItems.length >= 10 && (
                  <div className="mt-6 flex justify-center">
                    <Button onClick={() => setCurrentStep(3)} data-testid="button-continue-to-referrals">
                      Continue to Referrals
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Step 3: Referrals */}
          <TabsContent value="3" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Customer Referrals</CardTitle>
                    <CardDescription>
                      Provide at least 3 customer referrals from recent furniture projects. We may contact them for verification.
                    </CardDescription>
                  </div>
                  <Dialog open={isReferralDialogOpen} onOpenChange={setIsReferralDialogOpen}>
                    <DialogTrigger asChild>
                      <Button data-testid="button-add-referral">
                        <Plus className="h-4 w-4 mr-2" />
                        Add Referral
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl">
                      <DialogHeader>
                        <DialogTitle>Add Customer Referral</DialogTitle>
                        <DialogDescription>
                          Add a customer who can verify your work quality and professionalism
                        </DialogDescription>
                      </DialogHeader>
                      
                      <Form {...referralForm}>
                        <form onSubmit={referralForm.handleSubmit((data) => addReferralMutation.mutate(data))} className="space-y-4">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FormField
                              control={referralForm.control}
                              name="customerName"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Customer Name *</FormLabel>
                                  <FormControl>
                                    <Input {...field} placeholder="John Smith" data-testid="input-customer-name" />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />

                            <FormField
                              control={referralForm.control}
                              name="customerEmail"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Customer Email *</FormLabel>
                                  <FormControl>
                                    <Input {...field} type="email" placeholder="john@example.com" data-testid="input-customer-email" />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FormField
                              control={referralForm.control}
                              name="customerPhone"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Customer Phone *</FormLabel>
                                  <FormControl>
                                    <Input {...field} placeholder="(555) 123-4567" data-testid="input-customer-phone" />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />

                            <FormField
                              control={referralForm.control}
                              name="projectCompletionDate"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Project Completion Date *</FormLabel>
                                  <FormControl>
                                    <Input {...field} type="date" data-testid="input-project-completion-date" />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </div>

                          <FormField
                            control={referralForm.control}
                            name="projectDescription"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Project Description *</FormLabel>
                                <FormControl>
                                  <Textarea 
                                    {...field} 
                                    placeholder="Describe the furniture project you completed for this customer..."
                                    className="min-h-[100px]"
                                    data-testid="textarea-project-description"
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={referralForm.control}
                            name="customerTestimonial"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Customer Testimonial (Optional)</FormLabel>
                                <FormControl>
                                  <Textarea 
                                    {...field} 
                                    placeholder="Any feedback or testimonial the customer provided..."
                                    data-testid="textarea-customer-testimonial"
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <div className="flex gap-3">
                            <Button type="submit" disabled={addReferralMutation.isPending} data-testid="button-save-referral">
                              {addReferralMutation.isPending ? "Adding..." : "Add Referral"}
                            </Button>
                            <Button type="button" variant="outline" onClick={() => setIsReferralDialogOpen(false)}>
                              Cancel
                            </Button>
                          </div>
                        </form>
                      </Form>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardHeader>
              <CardContent>
                {referrals.length === 0 ? (
                  <div className="text-center py-8">
                    <User className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No referrals yet</h3>
                    <p className="text-gray-600 mb-4">Add your first customer referral to get started</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {referrals.map((referral, index) => (
                      <Card key={index} className="border">
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between">
                            <div className="space-y-2 flex-1">
                              <h4 className="font-medium">{referral.customerName}</h4>
                              <div className="space-y-1 text-sm text-gray-600">
                                <div><strong>Email:</strong> {referral.customerEmail}</div>
                                <div><strong>Phone:</strong> {referral.customerPhone}</div>
                                <div><strong>Project:</strong> {referral.projectDescription}</div>
                                {referral.customerTestimonial && (
                                  <div><strong>Testimonial:</strong> "{referral.customerTestimonial}"</div>
                                )}
                              </div>
                            </div>
                            <Badge variant="outline">Pending Verification</Badge>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
                
                {referrals.length > 0 && referrals.length < 3 && (
                  <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <div className="flex items-center">
                      <AlertCircle className="h-5 w-5 text-yellow-600 mr-3" />
                      <div>
                        <h4 className="font-medium text-yellow-800">Need {3 - referrals.length} more referrals</h4>
                        <p className="text-sm text-yellow-700">Add at least 3 customer referrals to complete your application</p>
                      </div>
                    </div>
                  </div>
                )}

                {referrals.length >= 3 && (
                  <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
                    <div className="flex items-center">
                      <CheckCircle className="h-5 w-5 text-green-600 mr-3" />
                      <div>
                        <h4 className="font-medium text-green-800">Application Complete!</h4>
                        <p className="text-sm text-green-700">
                          Your builder verification application is now complete and under review. You will be notified once it has been processed.
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

export default BuilderVerificationApply;