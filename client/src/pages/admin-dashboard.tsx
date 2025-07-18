import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Header } from "@/components/header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { Shield, CheckCircle, X, Clock, User, MapPin, Phone, Globe, Instagram, AlertCircle } from "lucide-react";

export default function AdminDashboard() {
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedApplication, setSelectedApplication] = useState<any>(null);
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const [rejectNotes, setRejectNotes] = useState("");

  // Get pending applications
  const { data: applications, isLoading } = useQuery({
    queryKey: ["/api/admin/applications"],
    queryFn: async () => {
      const response = await fetch("/api/admin/applications");
      if (!response.ok) throw new Error("Failed to fetch applications");
      return response.json();
    },
    enabled: isAuthenticated,
  });

  const approveMutation = useMutation({
    mutationFn: async (applicationId: number) => {
      return apiRequest("POST", `/api/admin/applications/${applicationId}/approve`, {});
    },
    onSuccess: () => {
      toast({
        title: "Application Approved",
        description: "Builder application has been approved successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/applications"] });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to approve application",
        variant: "destructive",
      });
    },
  });

  const rejectMutation = useMutation({
    mutationFn: async ({ applicationId, notes }: { applicationId: number; notes: string }) => {
      return apiRequest("POST", `/api/admin/applications/${applicationId}/reject`, { notes });
    },
    onSuccess: () => {
      toast({
        title: "Application Rejected",
        description: "Builder application has been rejected.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/applications"] });
      setShowRejectDialog(false);
      setRejectNotes("");
      setSelectedApplication(null);
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to reject application",
        variant: "destructive",
      });
    },
  });

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Shield className="h-16 w-16 text-wood mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-neutral mb-2">Admin Access Required</h1>
          <p className="text-neutral-light mb-4">Please sign in to access the admin dashboard.</p>
          <Button onClick={() => window.location.href = "/api/login"}>
            Sign In
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <Shield className="h-8 w-8 text-wood" />
            <h1 className="text-3xl font-bold text-neutral">Admin Dashboard</h1>
          </div>
          <p className="text-lg text-neutral-light">
            Review and manage builder applications and profile claims.
          </p>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
          </div>
        ) : (
          <div className="space-y-6">
            {applications?.length === 0 ? (
              <div className="text-center py-12">
                <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
                <h2 className="text-xl font-semibold text-neutral mb-2">All Caught Up!</h2>
                <p className="text-neutral-light">
                  No pending applications to review at this time.
                </p>
              </div>
            ) : (
              applications?.map((app: any) => (
                <Card key={app.id} className="overflow-hidden">
                  <CardHeader className="pb-4">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-primary/10 rounded-lg">
                          {app.applicationType === "claim" ? (
                            <User className="h-5 w-5 text-primary" />
                          ) : (
                            <Shield className="h-5 w-5 text-primary" />
                          )}
                        </div>
                        <div>
                          <CardTitle className="text-lg">
                            {app.applicationType === "claim" ? "Profile Claim" : "New Builder Application"}
                          </CardTitle>
                          <CardDescription>
                            {app.businessName} • Applied {new Date(app.createdAt).toLocaleDateString()}
                          </CardDescription>
                        </div>
                      </div>
                      <Badge variant="outline" className="text-yellow-600 border-yellow-200">
                        <Clock className="h-3 w-3 mr-1" />
                        Pending
                      </Badge>
                    </div>
                  </CardHeader>
                  
                  <CardContent className="space-y-4">
                    {app.applicationType === "claim" && app.builder && (
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                        <h4 className="font-semibold text-blue-800 mb-2">Claiming Profile:</h4>
                        <p className="text-sm text-blue-700">
                          {app.builder.businessName} • {app.builder.location} • {app.builder.maturity}
                        </p>
                      </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <h4 className="font-medium text-neutral">Contact Information</h4>
                        <div className="space-y-1 text-sm">
                          <div className="flex items-center gap-2">
                            <User className="h-4 w-4 text-neutral-light" />
                            <span>{app.businessName}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <MapPin className="h-4 w-4 text-neutral-light" />
                            <span>{app.businessAddress}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Phone className="h-4 w-4 text-neutral-light" />
                            <span>{app.businessPhone}</span>
                          </div>
                          {app.websiteUrl && (
                            <div className="flex items-center gap-2">
                              <Globe className="h-4 w-4 text-neutral-light" />
                              <span>{app.websiteUrl}</span>
                            </div>
                          )}
                          {app.instagramHandle && (
                            <div className="flex items-center gap-2">
                              <Instagram className="h-4 w-4 text-neutral-light" />
                              <span>{app.instagramHandle}</span>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <h4 className="font-medium text-neutral">Additional Information</h4>
                        <p className="text-sm text-neutral-light">{app.additionalInfo}</p>
                      </div>
                    </div>

                    <div className="flex gap-3 pt-4">
                      <Button
                        onClick={() => approveMutation.mutate(app.id)}
                        disabled={approveMutation.isPending || rejectMutation.isPending}
                        className="bg-green-600 hover:bg-green-700"
                      >
                        <CheckCircle className="h-4 w-4 mr-2" />
                        {approveMutation.isPending ? "Approving..." : "Approve"}
                      </Button>
                      
                      <Button
                        onClick={() => {
                          setSelectedApplication(app);
                          setShowRejectDialog(true);
                        }}
                        disabled={approveMutation.isPending || rejectMutation.isPending}
                        variant="outline"
                        className="text-red-600 border-red-200 hover:bg-red-50"
                      >
                        <X className="h-4 w-4 mr-2" />
                        Reject
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        )}

        {/* Reject Dialog */}
        <Dialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-red-600" />
                Reject Application
              </DialogTitle>
              <DialogDescription>
                Please provide a reason for rejecting this application. This will help the applicant understand the decision.
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-neutral block mb-2">
                  Rejection Reason
                </label>
                <Textarea
                  value={rejectNotes}
                  onChange={(e) => setRejectNotes(e.target.value)}
                  placeholder="Please explain why this application is being rejected..."
                  className="min-h-[100px]"
                />
              </div>
              
              <div className="flex justify-end gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setShowRejectDialog(false);
                    setRejectNotes("");
                    setSelectedApplication(null);
                  }}
                >
                  Cancel
                </Button>
                <Button
                  onClick={() => {
                    if (selectedApplication && rejectNotes.trim()) {
                      rejectMutation.mutate({
                        applicationId: selectedApplication.id,
                        notes: rejectNotes.trim(),
                      });
                    }
                  }}
                  disabled={!rejectNotes.trim() || rejectMutation.isPending}
                  className="bg-red-600 hover:bg-red-700"
                >
                  {rejectMutation.isPending ? "Rejecting..." : "Reject Application"}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}