import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { CheckCircle, XCircle, User, Building, Phone, Mail, MapPin, Calendar, DollarSign, Star, Clock, Eye } from "lucide-react";
import { getQueryFn, queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

// The admin verification API returns application records in a UI-oriented shape
// that differs from the raw DB schema (e.g. customer-facing referral fields and
// an aggregated additionalInfo). These view types describe what this page reads.
interface ApplicationPortfolioView {
  id: number;
  title: string;
  description?: string | null;
  imageUrl: string;
  category?: string | null;
  approximatePrice?: string | number | null;
  timeToComplete?: string | null;
}

interface ApplicationReferralView {
  id: number;
  customerName: string;
  customerEmail: string;
  customerPhone?: string | null;
  projectDescription: string;
  customerRating?: number | null;
  customerTestimonial?: string | null;
  verified?: boolean | null;
}

interface BuilderApplication {
  id: number;
  businessName: string;
  status: string;
  location: string;
  zipCode: string;
  businessPhone: string;
  websiteUrl?: string | null;
  hourlyRate?: string | number | null;
  bio: string;
  specialties?: string[] | null;
  additionalInfo?: string | null;
  createdAt: string;
}

type ApplicationWithDetails = BuilderApplication & {
  portfolioItems: ApplicationPortfolioView[];
  referrals: ApplicationReferralView[];
};

function BuilderVerificationAdmin() {
  const [selectedApplication, setSelectedApplication] = useState<BuilderApplication | null>(null);
  const [reviewNotes, setReviewNotes] = useState("");
  const [rejectionReason, setRejectionReason] = useState("");
  const [selectedTab, setSelectedTab] = useState("pending");
  const { toast } = useToast();

  // Fetch applications by status
  const { data: applications = [], isLoading } = useQuery<BuilderApplication[]>({
    queryKey: ["/api/admin/builder-verification", selectedTab],
    queryFn: getQueryFn<BuilderApplication[]>({ on401: "throw" })
  });

  // Fetch detailed application data
  const { data: applicationDetails } = useQuery<ApplicationWithDetails>({
    queryKey: ["/api/admin/builder-verification", selectedApplication?.id],
    queryFn: getQueryFn<ApplicationWithDetails>({ on401: "throw" }),
    enabled: !!selectedApplication?.id
  });

  // Review application mutation
  const reviewMutation = useMutation({
    mutationFn: async ({ applicationId, status, adminNotes, rejectionReason }: {
      applicationId: number;
      status: string;
      adminNotes?: string;
      rejectionReason?: string;
    }) => {
      const response = await apiRequest("PUT", `/api/admin/builder-verification/${applicationId}/review`, {
        status,
        adminNotes,
        rejectionReason
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/builder-verification"] });
      setSelectedApplication(null);
      setReviewNotes("");
      setRejectionReason("");
      toast({
        title: "Application reviewed",
        description: "Application status has been updated successfully"
      });
    },
    onError: (error: any) => {
      toast({
        title: "Review failed",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  // Verify referral mutation
  const verifyReferralMutation = useMutation({
    mutationFn: async ({ referralId, verified, verificationNotes }: {
      referralId: number;
      verified: boolean;
      verificationNotes?: string;
    }) => {
      const response = await apiRequest("PUT", `/api/admin/referrals/${referralId}/verify`, {
        verified,
        verificationNotes
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/builder-verification"] });
      toast({
        title: "Referral verified",
        description: "Referral verification status has been updated"
      });
    }
  });

  const handleApprove = () => {
    if (!selectedApplication) return;
    
    reviewMutation.mutate({
      applicationId: selectedApplication.id,
      status: "approved",
      adminNotes: reviewNotes
    });
  };

  const handleReject = () => {
    if (!selectedApplication || !rejectionReason.trim()) {
      toast({
        title: "Rejection reason required",
        description: "Please provide a reason for rejecting this application",
        variant: "destructive"
      });
      return;
    }
    
    reviewMutation.mutate({
      applicationId: selectedApplication.id,
      status: "rejected",
      adminNotes: reviewNotes,
      rejectionReason
    });
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      pending: { variant: "outline" as const, color: "text-yellow-600", label: "Pending Review" },
      under_review: { variant: "secondary" as const, color: "text-blue-600", label: "Under Review" },
      approved: { variant: "default" as const, color: "text-green-600", label: "Approved" },
      rejected: { variant: "destructive" as const, color: "text-red-600", label: "Rejected" }
    };
    
    const config = statusConfig[status as keyof typeof statusConfig];
    return (
      <Badge variant={config.variant} className={config.color}>
        {config.label}
      </Badge>
    );
  };

  const getRequirementStatus = (portfolioCount: number, referralCount: number, verifiedReferrals: number) => {
    return {
      portfolio: {
        met: portfolioCount >= 10,
        current: portfolioCount,
        required: 10,
        label: "Portfolio Pieces"
      },
      referrals: {
        met: referralCount >= 3,
        current: referralCount,
        required: 3,
        label: "Customer Referrals"
      },
      verified: {
        met: verifiedReferrals >= 2,
        current: verifiedReferrals,
        required: 2,
        label: "Verified Referrals"
      }
    };
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="h-32 bg-gray-200 rounded"></div>
          <div className="h-32 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900" data-testid="heading-builder-verification">
            Builder Verification Management
          </h1>
          <p className="text-gray-600 mt-2">
            Review and approve builder verification applications
          </p>
        </div>
      </div>

      <Tabs value={selectedTab} onValueChange={setSelectedTab} className="w-full">
        <TabsList className="grid grid-cols-4 w-fit">
          <TabsTrigger value="pending" data-testid="tab-pending">
            Pending ({applications.filter((app: any) => app.status === 'pending').length})
          </TabsTrigger>
          <TabsTrigger value="under_review" data-testid="tab-under-review">
            Under Review ({applications.filter((app: any) => app.status === 'under_review').length})
          </TabsTrigger>
          <TabsTrigger value="approved" data-testid="tab-approved">
            Approved ({applications.filter((app: any) => app.status === 'approved').length})
          </TabsTrigger>
          <TabsTrigger value="rejected" data-testid="tab-rejected">
            Rejected ({applications.filter((app: any) => app.status === 'rejected').length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value={selectedTab} className="space-y-4">
          {applications.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <Building className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  No {selectedTab} applications
                </h3>
                <p className="text-gray-600">
                  There are currently no applications with status "{selectedTab}".
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {applications.map((application: BuilderApplication) => {
                const portfolioCount = 0; // Will be populated from details
                const referralCount = 0; // Will be populated from details
                const verifiedReferrals = 0; // Will be populated from details
                const requirements = getRequirementStatus(portfolioCount, referralCount, verifiedReferrals);

                return (
                  <Card key={application.id} className="hover:shadow-md transition-shadow">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="space-y-2">
                          <div className="flex items-center gap-3">
                            <CardTitle className="text-xl" data-testid={`application-title-${application.id}`}>
                              {application.businessName}
                            </CardTitle>
                            {getStatusBadge(application.status)}
                          </div>
                          <CardDescription className="space-y-1">
                            <div className="flex items-center gap-2">
                              <MapPin className="h-4 w-4" />
                              {application.location} • {application.zipCode}
                            </div>
                            <div className="flex items-center gap-2">
                              <Phone className="h-4 w-4" />
                              {application.businessPhone}
                            </div>
                            <div className="flex items-center gap-2">
                              <Calendar className="h-4 w-4" />
                              Applied {new Date(application.createdAt).toLocaleDateString()}
                            </div>
                          </CardDescription>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setSelectedApplication(application)}
                          data-testid={`button-review-${application.id}`}
                        >
                          <Eye className="h-4 w-4 mr-2" />
                          Review
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div>
                          <h4 className="font-medium text-sm text-gray-700 mb-2">Specialties</h4>
                          <div className="flex flex-wrap gap-1">
                            {application.specialties?.map((specialty, index) => (
                              <Badge key={index} variant="secondary" className="text-xs">
                                {specialty}
                              </Badge>
                            ))}
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-3 gap-4 text-sm">
                          <div className="flex items-center gap-2">
                            <span className={`w-2 h-2 rounded-full ${requirements.portfolio.met ? 'bg-green-500' : 'bg-red-500'}`}></span>
                            Portfolio: {requirements.portfolio.current}/{requirements.portfolio.required}
                          </div>
                          <div className="flex items-center gap-2">
                            <span className={`w-2 h-2 rounded-full ${requirements.referrals.met ? 'bg-green-500' : 'bg-red-500'}`}></span>
                            Referrals: {requirements.referrals.current}/{requirements.referrals.required}
                          </div>
                          <div className="flex items-center gap-2">
                            <span className={`w-2 h-2 rounded-full ${requirements.verified.met ? 'bg-green-500' : 'bg-red-500'}`}></span>
                            Verified: {requirements.verified.current}/{requirements.verified.required}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Application Review Dialog */}
      <Dialog open={!!selectedApplication} onOpenChange={() => setSelectedApplication(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3">
              <Building className="h-6 w-6" />
              Review Application - {selectedApplication?.businessName}
            </DialogTitle>
            <DialogDescription>
              Comprehensive review of builder verification application
            </DialogDescription>
          </DialogHeader>

          {selectedApplication && applicationDetails && (
            <div className="space-y-6">
              {/* Application Summary */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Application Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium text-gray-700">Business Name</label>
                      <p className="text-sm text-gray-900">{selectedApplication.businessName}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-700">Status</label>
                      <div className="mt-1">{getStatusBadge(selectedApplication.status)}</div>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-700">Location</label>
                      <p className="text-sm text-gray-900">{selectedApplication.location}, {selectedApplication.zipCode}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-700">Business Phone</label>
                      <p className="text-sm text-gray-900">{selectedApplication.businessPhone}</p>
                    </div>
                    {selectedApplication.websiteUrl && (
                      <div>
                        <label className="text-sm font-medium text-gray-700">Website</label>
                        <a 
                          href={selectedApplication.websiteUrl} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-sm text-blue-600 hover:underline"
                        >
                          {selectedApplication.websiteUrl}
                        </a>
                      </div>
                    )}
                    {selectedApplication.hourlyRate && (
                      <div>
                        <label className="text-sm font-medium text-gray-700">Hourly Rate</label>
                        <p className="text-sm text-gray-900">${selectedApplication.hourlyRate}/hour</p>
                      </div>
                    )}
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium text-gray-700">Bio</label>
                    <p className="text-sm text-gray-900 mt-1">{selectedApplication.bio}</p>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-gray-700">Specialties</label>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {selectedApplication.specialties?.map((specialty, index) => (
                        <Badge key={index} variant="secondary">
                          {specialty}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  {selectedApplication.additionalInfo && (
                    <div>
                      <label className="text-sm font-medium text-gray-700">Additional Information</label>
                      <p className="text-sm text-gray-900 mt-1">{selectedApplication.additionalInfo}</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Portfolio Review */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    Portfolio Pieces
                    <Badge variant={applicationDetails.portfolioItems?.length >= 10 ? "default" : "destructive"}>
                      {applicationDetails.portfolioItems?.length || 0}/10 Required
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {!applicationDetails.portfolioItems?.length ? (
                    <p className="text-gray-600 text-center py-4">No portfolio pieces submitted</p>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {applicationDetails.portfolioItems.map((item) => (
                        <Card key={item.id} className="border">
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
                            <h4 className="font-medium text-sm mb-2">{item.title}</h4>
                            <p className="text-xs text-gray-600 mb-2">{item.description}</p>
                            <div className="space-y-1 text-xs">
                              <div><strong>Category:</strong> {item.category}</div>
                              {item.approximatePrice && (
                                <div><strong>Price:</strong> ${item.approximatePrice}</div>
                              )}
                              {item.timeToComplete && (
                                <div><strong>Time:</strong> {item.timeToComplete}</div>
                              )}
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Referrals Review */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    Customer Referrals
                    <Badge variant={applicationDetails.referrals?.length >= 3 ? "default" : "destructive"}>
                      {applicationDetails.referrals?.length || 0}/3 Required
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {!applicationDetails.referrals?.length ? (
                    <p className="text-gray-600 text-center py-4">No referrals submitted</p>
                  ) : (
                    <div className="space-y-4">
                      {applicationDetails.referrals.map((referral) => (
                        <Card key={referral.id} className="border">
                          <CardContent className="p-4">
                            <div className="flex items-start justify-between">
                              <div className="space-y-2 flex-1">
                                <div className="flex items-center gap-3">
                                  <h4 className="font-medium">{referral.customerName}</h4>
                                  <Badge variant={referral.verified ? "default" : "outline"}>
                                    {referral.verified ? "Verified" : "Pending"}
                                  </Badge>
                                </div>
                                <div className="space-y-1 text-sm text-gray-600">
                                  <div><strong>Email:</strong> {referral.customerEmail}</div>
                                  {referral.customerPhone && (
                                    <div><strong>Phone:</strong> {referral.customerPhone}</div>
                                  )}
                                  <div><strong>Project:</strong> {referral.projectDescription}</div>
                                  {referral.customerRating && (
                                    <div className="flex items-center gap-1">
                                      <strong>Rating:</strong>
                                      <div className="flex">
                                        {Array.from({ length: 5 }).map((_, i) => (
                                          <Star 
                                            key={i} 
                                            className={`h-4 w-4 ${i < referral.customerRating! ? 'text-yellow-500 fill-current' : 'text-gray-300'}`} 
                                          />
                                        ))}
                                      </div>
                                    </div>
                                  )}
                                  {referral.customerTestimonial && (
                                    <div><strong>Testimonial:</strong> "{referral.customerTestimonial}"</div>
                                  )}
                                </div>
                              </div>
                              <div className="flex gap-2">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => verifyReferralMutation.mutate({
                                    referralId: referral.id,
                                    verified: true,
                                    verificationNotes: "Verified via admin review"
                                  })}
                                  disabled={referral.verified ?? undefined}
                                  data-testid={`button-verify-referral-${referral.id}`}
                                >
                                  <CheckCircle className="h-4 w-4" />
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => verifyReferralMutation.mutate({
                                    referralId: referral.id,
                                    verified: false,
                                    verificationNotes: "Could not verify referral"
                                  })}
                                  disabled={referral.verified === false}
                                  data-testid={`button-reject-referral-${referral.id}`}
                                >
                                  <XCircle className="h-4 w-4" />
                                </Button>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Review Form */}
              {selectedApplication.status === 'pending' && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Admin Review</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-gray-700 mb-2 block">
                        Review Notes
                      </label>
                      <Textarea
                        value={reviewNotes}
                        onChange={(e) => setReviewNotes(e.target.value)}
                        placeholder="Add any notes about this application..."
                        className="min-h-[100px]"
                        data-testid="textarea-review-notes"
                      />
                    </div>

                    <div>
                      <label className="text-sm font-medium text-gray-700 mb-2 block">
                        Rejection Reason (if rejecting)
                      </label>
                      <Textarea
                        value={rejectionReason}
                        onChange={(e) => setRejectionReason(e.target.value)}
                        placeholder="Provide a detailed reason for rejection..."
                        className="min-h-[80px]"
                        data-testid="textarea-rejection-reason"
                      />
                    </div>

                    <div className="flex gap-3">
                      <Button
                        onClick={handleApprove}
                        disabled={reviewMutation.isPending}
                        className="flex-1"
                        data-testid="button-approve-application"
                      >
                        <CheckCircle className="h-4 w-4 mr-2" />
                        Approve Application
                      </Button>
                      <Button
                        variant="destructive"
                        onClick={handleReject}
                        disabled={reviewMutation.isPending}
                        className="flex-1"
                        data-testid="button-reject-application"
                      >
                        <XCircle className="h-4 w-4 mr-2" />
                        Reject Application
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default BuilderVerificationAdmin;