import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CheckCircle, XCircle, Clock, AlertCircle, User, Building, Phone, Mail, MapPin, Calendar, DollarSign, Star, Image as ImageIcon } from "lucide-react";
import { getQueryFn } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";
import { Redirect, Link } from "wouter";

interface ApplicationStatusResponse {
  hasApplication: boolean;
  application?: any;
}

function BuilderVerificationStatus() {
  const { user } = useAuth();

  // Fetch application status
  const { data: applicationStatus, isLoading } = useQuery<ApplicationStatusResponse>({
    queryKey: ["/api/builder-verification/status"],
    queryFn: getQueryFn({ on401: "returnNull" }),
    enabled: !!user
  });

  if (!user) {
    return <Redirect to="/auth" />;
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-4">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-gray-200 rounded w-1/3"></div>
            <div className="h-32 bg-gray-200 rounded"></div>
            <div className="h-48 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!applicationStatus?.hasApplication) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-4">
          <div className="text-center">
            <Building className="mx-auto h-16 w-16 text-gray-400 mb-6" />
            <h1 className="text-3xl font-bold text-gray-900 mb-4" data-testid="heading-no-application">
              No Verification Application
            </h1>
            <p className="text-lg text-gray-600 mb-8 max-w-2xl mx-auto">
              You haven't submitted a builder verification application yet. Start the process to become a verified builder on Built In By For.
            </p>
            <Link href="/builder-verification/apply">
              <Button size="lg" data-testid="button-start-application">
                Start Verification Application
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const application = applicationStatus.application;
  const portfolioItems = application.portfolioItems || [];
  const referrals = application.referrals || [];

  // Calculate progress
  const getProgress = () => {
    let progress = 30; // Base application
    progress += Math.min(portfolioItems.length * 4, 40); // Up to 40% for portfolio (10 pieces)
    progress += Math.min(referrals.length * 10, 30); // Up to 30% for referrals (3 pieces)
    return Math.min(progress, 100);
  };

  // Get status configuration
  const getStatusConfig = (status: string) => {
    const configs = {
      pending: {
        icon: Clock,
        color: "text-yellow-600",
        bgColor: "bg-yellow-50",
        borderColor: "border-yellow-200",
        badge: "outline" as const,
        title: "Under Review",
        description: "Your application is being reviewed by our team. We'll contact you if we need additional information."
      },
      under_review: {
        icon: AlertCircle,
        color: "text-blue-600",
        bgColor: "bg-blue-50",
        borderColor: "border-blue-200",
        badge: "secondary" as const,
        title: "In-Depth Review",
        description: "Your application has passed initial screening and is undergoing detailed review."
      },
      approved: {
        icon: CheckCircle,
        color: "text-green-600",
        bgColor: "bg-green-50",
        borderColor: "border-green-200",
        badge: "default" as const,
        title: "Approved!",
        description: "Congratulations! You are now a verified builder. Your profile has been created and you can start receiving orders."
      },
      rejected: {
        icon: XCircle,
        color: "text-red-600",
        bgColor: "bg-red-50",
        borderColor: "border-red-200",
        badge: "destructive" as const,
        title: "Application Rejected",
        description: "Your application was not approved. Please review the feedback below and consider reapplying."
      }
    };
    
    return configs[status as keyof typeof configs] || configs.pending;
  };

  const statusConfig = getStatusConfig(application.status);
  const StatusIcon = statusConfig.icon;

  // Check requirements completion
  const requirements = {
    application: true,
    portfolio: portfolioItems.length >= 10,
    referrals: referrals.length >= 3,
    verified: referrals.filter((r: any) => r.verified).length >= 2
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4" data-testid="heading-verification-status">
            Builder Verification Status
          </h1>
          <p className="text-lg text-gray-600">
            Track your verification application progress
          </p>
          
          <div className="mt-6">
            <Progress value={getProgress()} className="w-full max-w-md mx-auto" data-testid="progress-application" />
            <p className="text-sm text-gray-500 mt-2">{Math.round(getProgress())}% Complete</p>
          </div>
        </div>

        {/* Application Status Card */}
        <Card className={`mb-8 ${statusConfig.bgColor} ${statusConfig.borderColor} border-2`}>
          <CardHeader>
            <div className="flex items-center gap-4">
              <div className={`w-12 h-12 rounded-full ${statusConfig.bgColor} ${statusConfig.borderColor} border-2 flex items-center justify-center`}>
                <StatusIcon className={`h-6 w-6 ${statusConfig.color}`} />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <CardTitle className="text-xl">{statusConfig.title}</CardTitle>
                  <Badge variant={statusConfig.badge} data-testid="badge-application-status">
                    {application.status.replace('_', ' ').toUpperCase()}
                  </Badge>
                </div>
                <CardDescription className={statusConfig.color}>
                  {statusConfig.description}
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-600"><strong>Application ID:</strong> #{application.id}</p>
                <p className="text-sm text-gray-600"><strong>Submitted:</strong> {new Date(application.createdAt).toLocaleDateString()}</p>
                {application.reviewedAt && (
                  <p className="text-sm text-gray-600"><strong>Reviewed:</strong> {new Date(application.reviewedAt).toLocaleDateString()}</p>
                )}
              </div>
              <div>
                <p className="text-sm text-gray-600"><strong>Business:</strong> {application.businessName}</p>
                <p className="text-sm text-gray-600"><strong>Location:</strong> {application.location}, {application.zipCode}</p>
                <p className="text-sm text-gray-600"><strong>Experience:</strong> {application.maturity}</p>
              </div>
            </div>
            
            {application.adminNotes && (
              <div className="mt-4 p-3 bg-white rounded border">
                <h4 className="font-medium text-sm mb-2">Admin Notes:</h4>
                <p className="text-sm text-gray-700">{application.adminNotes}</p>
              </div>
            )}
            
            {application.rejectionReason && (
              <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded">
                <h4 className="font-medium text-sm mb-2 text-red-800">Rejection Reason:</h4>
                <p className="text-sm text-red-700">{application.rejectionReason}</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Requirements Status */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Verification Requirements</CardTitle>
            <CardDescription>Track completion of all verification requirements</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className={`flex items-center p-4 rounded-lg border-2 ${requirements.application ? 'border-green-200 bg-green-50' : 'border-gray-200'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center mr-3 ${requirements.application ? 'bg-green-500 text-white' : 'bg-gray-300'}`}>
                  <CheckCircle className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-sm">Application</h3>
                  <p className="text-xs text-gray-600">Complete</p>
                </div>
              </div>
              
              <div className={`flex items-center p-4 rounded-lg border-2 ${requirements.portfolio ? 'border-green-200 bg-green-50' : 'border-gray-200'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center mr-3 ${requirements.portfolio ? 'bg-green-500 text-white' : 'bg-gray-300'}`}>
                  {requirements.portfolio ? <CheckCircle className="h-5 w-5" /> : <ImageIcon className="h-5 w-5" />}
                </div>
                <div>
                  <h3 className="font-semibold text-sm">Portfolio</h3>
                  <p className="text-xs text-gray-600">{portfolioItems.length}/10 pieces</p>
                </div>
              </div>
              
              <div className={`flex items-center p-4 rounded-lg border-2 ${requirements.referrals ? 'border-green-200 bg-green-50' : 'border-gray-200'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center mr-3 ${requirements.referrals ? 'bg-green-500 text-white' : 'bg-gray-300'}`}>
                  {requirements.referrals ? <CheckCircle className="h-5 w-5" /> : <User className="h-5 w-5" />}
                </div>
                <div>
                  <h3 className="font-semibold text-sm">Referrals</h3>
                  <p className="text-xs text-gray-600">{referrals.length}/3 referrals</p>
                </div>
              </div>
              
              <div className={`flex items-center p-4 rounded-lg border-2 ${requirements.verified ? 'border-green-200 bg-green-50' : 'border-gray-200'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center mr-3 ${requirements.verified ? 'bg-green-500 text-white' : 'bg-gray-300'}`}>
                  {requirements.verified ? <CheckCircle className="h-5 w-5" /> : <AlertCircle className="h-5 w-5" />}
                </div>
                <div>
                  <h3 className="font-semibold text-sm">Verified</h3>
                  <p className="text-xs text-gray-600">{referrals.filter((r: any) => r.verified).length}/2 verified</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Tabs defaultValue="application" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="application" data-testid="tab-application-details">Application Details</TabsTrigger>
            <TabsTrigger value="portfolio" data-testid="tab-portfolio-items">Portfolio ({portfolioItems.length})</TabsTrigger>
            <TabsTrigger value="referrals" data-testid="tab-referrals">Referrals ({referrals.length})</TabsTrigger>
          </TabsList>

          {/* Application Details Tab */}
          <TabsContent value="application">
            <Card>
              <CardHeader>
                <CardTitle>Application Information</CardTitle>
                <CardDescription>Your submitted application details</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-gray-700">Business Name</label>
                      <p className="text-sm text-gray-900">{application.businessName}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-700">Location</label>
                      <p className="text-sm text-gray-900">{application.location}, {application.zipCode}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-700">Business Phone</label>
                      <p className="text-sm text-gray-900">{application.businessPhone}</p>
                    </div>
                    {application.businessAddress && (
                      <div>
                        <label className="text-sm font-medium text-gray-700">Business Address</label>
                        <p className="text-sm text-gray-900">{application.businessAddress}</p>
                      </div>
                    )}
                  </div>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-gray-700">Experience Level</label>
                      <p className="text-sm text-gray-900">{application.maturity}</p>
                    </div>
                    {application.foundedYear && (
                      <div>
                        <label className="text-sm font-medium text-gray-700">Founded Year</label>
                        <p className="text-sm text-gray-900">{application.foundedYear}</p>
                      </div>
                    )}
                    {application.hourlyRate && (
                      <div>
                        <label className="text-sm font-medium text-gray-700">Hourly Rate</label>
                        <p className="text-sm text-gray-900">${application.hourlyRate}/hour</p>
                      </div>
                    )}
                    {application.websiteUrl && (
                      <div>
                        <label className="text-sm font-medium text-gray-700">Website</label>
                        <a href={application.websiteUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-blue-600 hover:underline">
                          {application.websiteUrl}
                        </a>
                      </div>
                    )}
                  </div>
                </div>
                
                <div>
                  <label className="text-sm font-medium text-gray-700">Business Bio</label>
                  <p className="text-sm text-gray-900 mt-1">{application.bio}</p>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700">Specialties</label>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {application.specialties?.map((specialty: string, index: number) => (
                      <Badge key={index} variant="secondary">{specialty}</Badge>
                    ))}
                  </div>
                </div>

                {application.additionalInfo && (
                  <div>
                    <label className="text-sm font-medium text-gray-700">Additional Information</label>
                    <p className="text-sm text-gray-900 mt-1">{application.additionalInfo}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Portfolio Tab */}
          <TabsContent value="portfolio">
            <Card>
              <CardHeader>
                <CardTitle>Portfolio Pieces</CardTitle>
                <CardDescription>
                  Your submitted furniture portfolio ({portfolioItems.length}/10 required)
                </CardDescription>
              </CardHeader>
              <CardContent>
                {portfolioItems.length === 0 ? (
                  <div className="text-center py-8">
                    <ImageIcon className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No portfolio pieces</h3>
                    <p className="text-gray-600">No portfolio pieces have been submitted yet</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {portfolioItems.map((item: any, index: number) => (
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
                            {item.materials && item.materials.length > 0 && (
                              <div className="mt-2">
                                <div className="flex flex-wrap gap-1">
                                  {item.materials.slice(0, 3).map((material: string, i: number) => (
                                    <Badge key={i} variant="outline" className="text-xs">
                                      {material}
                                    </Badge>
                                  ))}
                                  {item.materials.length > 3 && (
                                    <Badge variant="outline" className="text-xs">+{item.materials.length - 3}</Badge>
                                  )}
                                </div>
                              </div>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
                
                {portfolioItems.length < 10 && (
                  <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <div className="flex items-center">
                      <AlertCircle className="h-5 w-5 text-yellow-600 mr-3" />
                      <div>
                        <h4 className="font-medium text-yellow-800">
                          {10 - portfolioItems.length} more pieces needed
                        </h4>
                        <p className="text-sm text-yellow-700">
                          You need at least 10 portfolio pieces for verification. Portfolio cannot be edited after submission.
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Referrals Tab */}
          <TabsContent value="referrals">
            <Card>
              <CardHeader>
                <CardTitle>Customer Referrals</CardTitle>
                <CardDescription>
                  Your submitted customer referrals ({referrals.length}/3 required, {referrals.filter((r: any) => r.verified).length} verified)
                </CardDescription>
              </CardHeader>
              <CardContent>
                {referrals.length === 0 ? (
                  <div className="text-center py-8">
                    <User className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No referrals</h3>
                    <p className="text-gray-600">No customer referrals have been submitted yet</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {referrals.map((referral: any, index: number) => (
                      <Card key={index} className="border">
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between">
                            <div className="space-y-2 flex-1">
                              <div className="flex items-center gap-3">
                                <h4 className="font-medium">{referral.customerName}</h4>
                                <Badge variant={referral.verified ? "default" : referral.verified === false ? "destructive" : "outline"}>
                                  {referral.verified ? "Verified" : referral.verified === false ? "Not Verified" : "Pending"}
                                </Badge>
                              </div>
                              <div className="space-y-1 text-sm text-gray-600">
                                <div><strong>Email:</strong> {referral.customerEmail}</div>
                                {referral.customerPhone && (
                                  <div><strong>Phone:</strong> {referral.customerPhone}</div>
                                )}
                                <div><strong>Project:</strong> {referral.projectDescription}</div>
                                {referral.projectCompletionDate && (
                                  <div><strong>Completed:</strong> {new Date(referral.projectCompletionDate).toLocaleDateString()}</div>
                                )}
                                {referral.customerRating && (
                                  <div className="flex items-center gap-1">
                                    <strong>Rating:</strong>
                                    <div className="flex">
                                      {Array.from({ length: 5 }).map((_, i) => (
                                        <Star 
                                          key={i} 
                                          className={`h-4 w-4 ${i < referral.customerRating ? 'text-yellow-500 fill-current' : 'text-gray-300'}`} 
                                        />
                                      ))}
                                    </div>
                                  </div>
                                )}
                                {referral.customerTestimonial && (
                                  <div><strong>Testimonial:</strong> "{referral.customerTestimonial}"</div>
                                )}
                                {referral.verificationNotes && (
                                  <div className="mt-2 p-2 bg-gray-50 rounded text-xs">
                                    <strong>Verification Notes:</strong> {referral.verificationNotes}
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
                
                {referrals.length < 3 && (
                  <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <div className="flex items-center">
                      <AlertCircle className="h-5 w-5 text-yellow-600 mr-3" />
                      <div>
                        <h4 className="font-medium text-yellow-800">
                          {3 - referrals.length} more referrals needed
                        </h4>
                        <p className="text-sm text-yellow-700">
                          You need at least 3 customer referrals for verification. Referrals cannot be edited after submission.
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Action Buttons */}
        {application.status === 'pending' && !requirements.portfolio && !requirements.referrals && (
          <div className="text-center mt-8">
            <Link href="/builder-verification/apply">
              <Button data-testid="button-continue-application">
                Continue Application
              </Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

export default BuilderVerificationStatus;