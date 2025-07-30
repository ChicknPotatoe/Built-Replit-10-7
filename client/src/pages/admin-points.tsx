import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AlertCircle, CheckCircle2, Clock, Eye, Shield, Trophy, Users, DollarSign, Star, Settings, Ban, FileText } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Header } from "@/components/header";

interface PointsTransaction {
  id: number;
  builderId: number;
  builderName: string;
  pointType: string;
  points: number;
  description: string;
  status: 'pending' | 'approved' | 'rejected';
  referenceId?: string;
  referenceTable?: string;
  createdAt: string;
  reviewedBy?: string;
  reviewedAt?: string;
  reviewNotes?: string;
}

interface PointsConfiguration {
  id: number;
  configKey: string;
  configValue: number;
  description: string;
  category: string;
  isActive: boolean;
}

interface BuilderPointsSummary {
  id: number;
  builderId: number;
  builderName: string;
  totalPoints: number;
  availablePoints: number;
  lifetimePoints: number;
  piecesBuilt: number;
  revenueGenerated: number;
  currentTier: string;
  activeMonths: number;
  verificationStatus: string;
}

export default function AdminPoints() {
  const { toast } = useToast();
  const [selectedTab, setSelectedTab] = useState("transactions");
  const [reviewDialog, setReviewDialog] = useState<{ open: boolean; transaction?: PointsTransaction }>({ open: false });
  const [configDialog, setConfigDialog] = useState<{ open: boolean; config?: PointsConfiguration }>({ open: false });
  const [filterStatus, setFilterStatus] = useState<string>("all");

  // Fetch pending transactions
  const { data: transactions, isLoading: transactionsLoading } = useQuery({
    queryKey: ['/api/admin/points/transactions', filterStatus],
    queryFn: async () => {
      const response = await apiRequest('GET', `/api/admin/points/transactions?status=${filterStatus}`);
      return await response.json();
    }
  });

  // Fetch points configuration
  const { data: configurations, isLoading: configLoading } = useQuery({
    queryKey: ['/api/admin/points/configuration'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/admin/points/configuration');
      return await response.json();
    }
  });

  // Fetch builder summaries
  const { data: builderSummaries, isLoading: summariesLoading } = useQuery({
    queryKey: ['/api/admin/points/builders'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/admin/points/builders');
      return await response.json();
    }
  });

  // Review transaction mutation
  const reviewTransactionMutation = useMutation({
    mutationFn: async ({ transactionId, status, notes }: { transactionId: number; status: 'approved' | 'rejected'; notes?: string }) => {
      const response = await apiRequest('POST', `/api/admin/points/transactions/${transactionId}/review`, {
        status,
        notes
      });
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/points/transactions'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/points/builders'] });
      setReviewDialog({ open: false });
      toast({
        title: "Transaction Reviewed",
        description: "Points transaction has been processed successfully.",
      });
    },
    onError: (error) => {
      toast({
        title: "Review Failed",
        description: "Failed to process transaction review.",
        variant: "destructive",
      });
    },
  });

  // Update configuration mutation
  const updateConfigMutation = useMutation({
    mutationFn: async (config: Partial<PointsConfiguration>) => {
      const response = await apiRequest('PUT', `/api/admin/points/configuration/${config.id}`, config);
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/points/configuration'] });
      setConfigDialog({ open: false });
      toast({
        title: "Configuration Updated",
        description: "Points system configuration has been updated.",
      });
    },
    onError: (error) => {
      toast({
        title: "Update Failed",
        description: "Failed to update configuration.",
        variant: "destructive",
      });
    },
  });

  // Manual points adjustment
  const adjustPointsMutation = useMutation({
    mutationFn: async ({ builderId, points, reason }: { builderId: number; points: number; reason: string }) => {
      const response = await apiRequest('POST', '/api/admin/points/adjust', {
        builderId,
        points,
        reason
      });
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/points/builders'] });
      toast({
        title: "Points Adjusted",
        description: "Builder points have been manually adjusted.",
      });
    },
    onError: (error) => {
      toast({
        title: "Adjustment Failed",
        description: "Failed to adjust builder points.",
        variant: "destructive",
      });
    },
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="outline" className="text-yellow-600 border-yellow-600"><Clock className="w-3 h-3 mr-1" />Pending</Badge>;
      case 'approved':
        return <Badge variant="outline" className="text-green-600 border-green-600"><CheckCircle2 className="w-3 h-3 mr-1" />Approved</Badge>;
      case 'rejected':
        return <Badge variant="outline" className="text-red-600 border-red-600"><Ban className="w-3 h-3 mr-1" />Rejected</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getTierBadge = (tier: string) => {
    const colors = {
      'Bronze': 'bg-orange-100 text-orange-800 border-orange-200',
      'Silver': 'bg-gray-100 text-gray-800 border-gray-200',
      'Gold': 'bg-yellow-100 text-yellow-800 border-yellow-200',
      'Platinum': 'bg-purple-100 text-purple-800 border-purple-200',
      'Diamond': 'bg-blue-100 text-blue-800 border-blue-200'
    };
    return <Badge className={colors[tier as keyof typeof colors] || 'bg-gray-100 text-gray-800'}>{tier}</Badge>;
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <Shield className="w-8 h-8 text-primary" />
            <div>
              <h1 className="text-3xl font-bold text-neutral">Points Administration</h1>
              <p className="text-lg text-neutral-light">Manage builder points system and approve transactions</p>
            </div>
          </div>
        </div>

        <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="transactions" className="flex items-center gap-2">
              <FileText className="w-4 h-4" />
              Transactions
            </TabsTrigger>
            <TabsTrigger value="builders" className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              Builder Points
            </TabsTrigger>
            <TabsTrigger value="configuration" className="flex items-center gap-2">
              <Settings className="w-4 h-4" />
              Configuration
            </TabsTrigger>
            <TabsTrigger value="analytics" className="flex items-center gap-2">
              <Trophy className="w-4 h-4" />
              Analytics
            </TabsTrigger>
          </TabsList>

          {/* Transactions Tab */}
          <TabsContent value="transactions" className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Points Transactions</h2>
              <div className="flex items-center gap-4">
                <Select value={filterStatus} onValueChange={setFilterStatus}>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="Filter by status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="approved">Approved</SelectItem>
                    <SelectItem value="rejected">Rejected</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {transactionsLoading ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
              </div>
            ) : (
              <div className="grid gap-4">
                {transactions?.map((transaction: PointsTransaction) => (
                  <Card key={transaction.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-4 mb-2">
                            <h3 className="font-semibold">{transaction.builderName}</h3>
                            {getStatusBadge(transaction.status)}
                            <Badge variant="outline" className="text-xs">
                              {transaction.pointType.replace('_', ' ').toUpperCase()}
                            </Badge>
                          </div>
                          <p className="text-sm text-neutral-light mb-2">{transaction.description}</p>
                          <div className="flex items-center gap-4 text-sm text-neutral-light">
                            <span className="flex items-center gap-1">
                              <DollarSign className="w-3 h-3" />
                              {transaction.points > 0 ? '+' : ''}{transaction.points} points
                            </span>
                            <span>{new Date(transaction.createdAt).toLocaleDateString()}</span>
                            {transaction.referenceId && (
                              <span>Ref: {transaction.referenceId}</span>
                            )}
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          {transaction.status === 'pending' && (
                            <Button 
                              onClick={() => setReviewDialog({ open: true, transaction })}
                              variant="outline"
                              size="sm"
                            >
                              <Eye className="w-4 h-4 mr-1" />
                              Review
                            </Button>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Builders Tab */}
          <TabsContent value="builders" className="space-y-6">
            <h2 className="text-xl font-semibold">Builder Points Summary</h2>
            
            {summariesLoading ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
              </div>
            ) : (
              <div className="grid gap-4">
                {builderSummaries?.map((builder: BuilderPointsSummary) => (
                  <Card key={builder.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-4 mb-2">
                            <h3 className="font-semibold">{builder.builderName}</h3>
                            {getTierBadge(builder.currentTier)}
                            <Badge variant="outline" className={
                              builder.verificationStatus === 'verified' ? 'text-green-600 border-green-600' : 'text-yellow-600 border-yellow-600'
                            }>
                              <Shield className="w-3 h-3 mr-1" />
                              {builder.verificationStatus || 'Unverified'}
                            </Badge>
                          </div>
                          
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                            <div>
                              <span className="text-neutral-light">Available Points</span>
                              <p className="font-semibold text-primary">{builder.availablePoints.toLocaleString()}</p>
                            </div>
                            <div>
                              <span className="text-neutral-light">Lifetime Points</span>
                              <p className="font-semibold">{builder.lifetimePoints.toLocaleString()}</p>
                            </div>
                            <div>
                              <span className="text-neutral-light">Pieces Built</span>
                              <p className="font-semibold">{builder.piecesBuilt}</p>
                            </div>
                            <div>
                              <span className="text-neutral-light">Revenue</span>
                              <p className="font-semibold">${builder.revenueGenerated.toLocaleString()}</p>
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button variant="outline" size="sm">
                                <Settings className="w-4 h-4 mr-1" />
                                Adjust
                              </Button>
                            </DialogTrigger>
                            <DialogContent>
                              <DialogHeader>
                                <DialogTitle>Adjust Points - {builder.builderName}</DialogTitle>
                                <DialogDescription>
                                  Manually adjust this builder's points. Use positive numbers to add points, negative to remove.
                                </DialogDescription>
                              </DialogHeader>
                              <form onSubmit={(e) => {
                                e.preventDefault();
                                const formData = new FormData(e.currentTarget);
                                adjustPointsMutation.mutate({
                                  builderId: builder.builderId,
                                  points: parseInt(formData.get('points') as string),
                                  reason: formData.get('reason') as string
                                });
                              }}>
                                <div className="space-y-4">
                                  <div>
                                    <Label htmlFor="points">Points Adjustment</Label>
                                    <Input 
                                      id="points" 
                                      name="points" 
                                      type="number" 
                                      placeholder="e.g., 500 or -200"
                                      required 
                                    />
                                  </div>
                                  <div>
                                    <Label htmlFor="reason">Reason</Label>
                                    <Textarea 
                                      id="reason" 
                                      name="reason" 
                                      placeholder="Explain the reason for this adjustment"
                                      required 
                                    />
                                  </div>
                                </div>
                                <DialogFooter className="mt-6">
                                  <Button type="submit" disabled={adjustPointsMutation.isPending}>
                                    {adjustPointsMutation.isPending ? 'Processing...' : 'Apply Adjustment'}
                                  </Button>
                                </DialogFooter>
                              </form>
                            </DialogContent>
                          </Dialog>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Configuration Tab */}
          <TabsContent value="configuration" className="space-y-6">
            <h2 className="text-xl font-semibold">Points System Configuration</h2>
            
            {configLoading ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
              </div>
            ) : (
              <div className="grid gap-4">
                {configurations?.map((config: PointsConfiguration) => (
                  <Card key={config.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-4 mb-2">
                            <h3 className="font-semibold">{config.configKey.replace(/_/g, ' ').toUpperCase()}</h3>
                            <Badge variant="outline" className="text-xs">{config.category}</Badge>
                            {config.isActive ? (
                              <Badge className="text-green-600 bg-green-50 border-green-200">Active</Badge>
                            ) : (
                              <Badge variant="outline" className="text-gray-600">Inactive</Badge>
                            )}
                          </div>
                          <p className="text-sm text-neutral-light mb-2">{config.description}</p>
                          <p className="font-mono text-lg text-primary">{config.configValue}</p>
                        </div>
                        
                        <Button 
                          onClick={() => setConfigDialog({ open: true, config })}
                          variant="outline"
                          size="sm"
                        >
                          <Settings className="w-4 h-4 mr-1" />
                          Edit
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics" className="space-y-6">
            <h2 className="text-xl font-semibold">Points System Analytics</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-neutral-light">Total Points Issued</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-primary">
                    {builderSummaries?.reduce((sum: number, b: BuilderPointsSummary) => sum + b.lifetimePoints, 0).toLocaleString() || '0'}
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-neutral-light">Active Builders</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-green-600">
                    {builderSummaries?.filter((b: BuilderPointsSummary) => b.verificationStatus === 'verified').length || 0}
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-neutral-light">Pending Reviews</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-yellow-600">
                    {transactions?.filter((t: PointsTransaction) => t.status === 'pending').length || 0}
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-neutral-light">Gold+ Builders</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-purple-600">
                    {builderSummaries?.filter((b: BuilderPointsSummary) => ['Gold', 'Platinum', 'Diamond'].includes(b.currentTier)).length || 0}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>

        {/* Review Transaction Dialog */}
        <Dialog open={reviewDialog.open} onOpenChange={(open) => setReviewDialog({ open })}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Review Points Transaction</DialogTitle>
              <DialogDescription>
                Review and approve or reject this points transaction
              </DialogDescription>
            </DialogHeader>
            
            {reviewDialog.transaction && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="font-medium">Builder:</span>
                    <p>{reviewDialog.transaction.builderName}</p>
                  </div>
                  <div>
                    <span className="font-medium">Points:</span>
                    <p className="text-lg font-semibold text-primary">
                      {reviewDialog.transaction.points > 0 ? '+' : ''}{reviewDialog.transaction.points}
                    </p>
                  </div>
                  <div>
                    <span className="font-medium">Type:</span>
                    <p>{reviewDialog.transaction.pointType.replace('_', ' ')}</p>
                  </div>
                  <div>
                    <span className="font-medium">Date:</span>
                    <p>{new Date(reviewDialog.transaction.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>
                
                <div>
                  <span className="font-medium">Description:</span>
                  <p className="text-sm text-neutral-light mt-1">{reviewDialog.transaction.description}</p>
                </div>
                
                {reviewDialog.transaction.referenceId && (
                  <div>
                    <span className="font-medium">Reference:</span>
                    <p className="text-sm text-neutral-light mt-1">
                      {reviewDialog.transaction.referenceTable}: {reviewDialog.transaction.referenceId}
                    </p>
                  </div>
                )}
                
                <div>
                  <Label htmlFor="review-notes">Review Notes (Optional)</Label>
                  <Textarea 
                    id="review-notes"
                    placeholder="Add any notes about this decision..."
                    className="mt-1"
                  />
                </div>
              </div>
            )}
            
            <DialogFooter className="gap-2">
              <Button 
                variant="outline" 
                className="text-red-600 border-red-600 hover:bg-red-50"
                onClick={() => {
                  const notes = (document.getElementById('review-notes') as HTMLTextAreaElement)?.value;
                  reviewTransactionMutation.mutate({
                    transactionId: reviewDialog.transaction!.id,
                    status: 'rejected',
                    notes
                  });
                }}
                disabled={reviewTransactionMutation.isPending}
              >
                <Ban className="w-4 h-4 mr-1" />
                Reject
              </Button>
              <Button 
                className="bg-green-600 hover:bg-green-700"
                onClick={() => {
                  const notes = (document.getElementById('review-notes') as HTMLTextAreaElement)?.value;
                  reviewTransactionMutation.mutate({
                    transactionId: reviewDialog.transaction!.id,
                    status: 'approved',
                    notes
                  });
                }}
                disabled={reviewTransactionMutation.isPending}
              >
                <CheckCircle2 className="w-4 h-4 mr-1" />
                Approve
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Configuration Edit Dialog */}
        <Dialog open={configDialog.open} onOpenChange={(open) => setConfigDialog({ open })}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit Configuration</DialogTitle>
              <DialogDescription>
                Modify points system configuration values
              </DialogDescription>
            </DialogHeader>
            
            {configDialog.config && (
              <form onSubmit={(e) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                updateConfigMutation.mutate({
                  id: configDialog.config!.id,
                  configValue: parseFloat(formData.get('configValue') as string),
                  description: formData.get('description') as string,
                  isActive: formData.get('isActive') === 'true'
                });
              }}>
                <div className="space-y-4">
                  <div>
                    <Label>Configuration Key</Label>
                    <Input value={configDialog.config.configKey} disabled />
                  </div>
                  <div>
                    <Label htmlFor="configValue">Value</Label>
                    <Input 
                      id="configValue" 
                      name="configValue" 
                      type="number" 
                      step="0.0001"
                      defaultValue={configDialog.config.configValue}
                      required 
                    />
                  </div>
                  <div>
                    <Label htmlFor="description">Description</Label>
                    <Textarea 
                      id="description" 
                      name="description" 
                      defaultValue={configDialog.config.description}
                    />
                  </div>
                  <div>
                    <Label htmlFor="isActive">Status</Label>
                    <Select name="isActive" defaultValue={configDialog.config.isActive.toString()}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="true">Active</SelectItem>
                        <SelectItem value="false">Inactive</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <DialogFooter className="mt-6">
                  <Button type="submit" disabled={updateConfigMutation.isPending}>
                    {updateConfigMutation.isPending ? 'Updating...' : 'Update Configuration'}
                  </Button>
                </DialogFooter>
              </form>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}