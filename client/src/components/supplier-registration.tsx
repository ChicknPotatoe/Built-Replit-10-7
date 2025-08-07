import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";
import { Loader2, Building, Phone, Mail, MapPin, DollarSign } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const supplierRegistrationSchema = z.object({
  businessName: z.string().min(2, "Business name must be at least 2 characters"),
  businessAddress: z.string().min(5, "Please provide a complete address"),
  businessPhone: z.string().min(10, "Please provide a valid phone number"),
  businessEmail: z.string().email("Please provide a valid email address"),
  bio: z.string().min(50, "Please provide at least 50 characters describing your business"),
  specialties: z.string().min(10, "Please list your material specialties"),
  locationRadius: z.string().min(1, "Please specify your service radius"),
  minimumOrderAmount: z.string().min(1, "Please specify minimum order amount"),
  leadTime: z.string().min(1, "Please specify lead time in days"),
  licenseNumber: z.string().optional(),
  taxId: z.string().optional(),
});

type SupplierRegistrationForm = z.infer<typeof supplierRegistrationSchema>;

interface SupplierRegistrationProps {
  onSuccess?: () => void;
}

export function SupplierRegistration({ onSuccess }: SupplierRegistrationProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [step, setStep] = useState(1);

  const form = useForm<SupplierRegistrationForm>({
    resolver: zodResolver(supplierRegistrationSchema),
    defaultValues: {
      businessName: "",
      businessAddress: "",
      businessPhone: "",
      businessEmail: user?.email || "",
      bio: "",
      specialties: "",
      locationRadius: "50",
      minimumOrderAmount: "500",
      leadTime: "7",
      licenseNumber: "",
      taxId: "",
    },
  });

  const registerMutation = useMutation({
    mutationFn: async (data: SupplierRegistrationForm) => {
      const response = await apiRequest("POST", "/api/supplier/register", {
        ...data,
        specialties: data.specialties.split(",").map(s => s.trim()),
        locationRadius: parseInt(data.locationRadius),
        minimumOrderAmount: parseFloat(data.minimumOrderAmount),
        leadTime: parseInt(data.leadTime),
      });
      return response.json();
    },
    onSuccess: (supplier) => {
      toast({
        title: "Application Submitted",
        description: "Your supplier application has been submitted for review. You'll be notified once approved.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/supplier"] });
      onSuccess?.();
    },
    onError: (error: any) => {
      toast({
        title: "Registration Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: SupplierRegistrationForm) => {
    registerMutation.mutate(data);
  };

  const nextStep = () => {
    setStep(step + 1);
  };

  const prevStep = () => {
    setStep(step - 1);
  };

  return (
    <Card className="max-w-3xl mx-auto">
      <CardHeader className="text-center">
        <CardTitle className="font-serif text-2xl">Supplier Application</CardTitle>
        <CardDescription>
          Join our network of trusted material suppliers for furniture builders
        </CardDescription>
        <div className="flex justify-center mt-4">
          <div className="flex space-x-2">
            {[1, 2, 3].map((i) => (
              <Badge key={i} variant={step >= i ? "default" : "outline"} className="w-8 h-8 rounded-full p-0 flex items-center justify-center">
                {i}
              </Badge>
            ))}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {step === 1 && (
              <div className="space-y-6">
                <div className="text-center mb-6">
                  <Building className="h-12 w-12 text-teal-600 mx-auto mb-2" />
                  <h3 className="text-lg font-medium">Business Information</h3>
                  <p className="text-sm text-slate-600">Tell us about your business</p>
                </div>
                
                <FormField
                  control={form.control}
                  name="businessName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Business Name *</FormLabel>
                      <FormControl>
                        <Input placeholder="Your Business Name" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="businessAddress"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Business Address *</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Street address, city, state, ZIP code" 
                          {...field} 
                          rows={3}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="businessPhone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Business Phone *</FormLabel>
                        <FormControl>
                          <Input placeholder="(555) 123-4567" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="businessEmail"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Business Email *</FormLabel>
                        <FormControl>
                          <Input placeholder="business@example.com" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="flex justify-end">
                  <Button type="button" onClick={nextStep}>
                    Next Step
                  </Button>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-6">
                <div className="text-center mb-6">
                  <MapPin className="h-12 w-12 text-teal-600 mx-auto mb-2" />
                  <h3 className="text-lg font-medium">Business Details</h3>
                  <p className="text-sm text-slate-600">Describe your services and capabilities</p>
                </div>

                <FormField
                  control={form.control}
                  name="bio"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Business Description *</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Describe your business, experience, and what makes you unique..."
                          {...field}
                          rows={4}
                        />
                      </FormControl>
                      <FormDescription>
                        Minimum 50 characters. Tell builders about your expertise and quality.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="specialties"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Material Specialties *</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Oak wood, pine lumber, brass hardware, upholstery fabric, etc."
                          {...field}
                          rows={3}
                        />
                      </FormControl>
                      <FormDescription>
                        List the types of materials you supply (comma-separated)
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="locationRadius"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Service Radius (miles) *</FormLabel>
                      <FormControl>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select service radius" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="25">25 miles</SelectItem>
                            <SelectItem value="50">50 miles</SelectItem>
                            <SelectItem value="100">100 miles</SelectItem>
                            <SelectItem value="200">200 miles</SelectItem>
                            <SelectItem value="500">500+ miles (nationwide)</SelectItem>
                          </SelectContent>
                        </Select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex justify-between">
                  <Button type="button" variant="outline" onClick={prevStep}>
                    Previous
                  </Button>
                  <Button type="button" onClick={nextStep}>
                    Next Step
                  </Button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-6">
                <div className="text-center mb-6">
                  <DollarSign className="h-12 w-12 text-teal-600 mx-auto mb-2" />
                  <h3 className="text-lg font-medium">Business Terms</h3>
                  <p className="text-sm text-slate-600">Set your pricing and delivery requirements</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="minimumOrderAmount"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Minimum Order Amount ($) *</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            min="0" 
                            step="0.01" 
                            placeholder="500.00" 
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="leadTime"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Default Lead Time (days) *</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            min="0" 
                            max="365" 
                            placeholder="7" 
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="licenseNumber"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Business License Number</FormLabel>
                        <FormControl>
                          <Input placeholder="Optional" {...field} />
                        </FormControl>
                        <FormDescription>
                          If applicable for your business
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="taxId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Tax ID / EIN</FormLabel>
                        <FormControl>
                          <Input placeholder="Optional" {...field} />
                        </FormControl>
                        <FormDescription>
                          For business tax purposes
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-6">
                  <h4 className="font-medium text-blue-900 mb-2">Next Steps</h4>
                  <ul className="text-sm text-blue-800 space-y-1">
                    <li>• Your application will be reviewed by our team</li>
                    <li>• We'll verify your business information</li>
                    <li>• You'll receive an email notification once approved</li>
                    <li>• Then you can start listing your materials</li>
                  </ul>
                </div>

                <div className="flex justify-between">
                  <Button type="button" variant="outline" onClick={prevStep}>
                    Previous
                  </Button>
                  <Button 
                    type="submit" 
                    disabled={registerMutation.isPending}
                    data-testid="submit-supplier-application"
                  >
                    {registerMutation.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Submitting...
                      </>
                    ) : (
                      "Submit Application"
                    )}
                  </Button>
                </div>
              </div>
            )}
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}