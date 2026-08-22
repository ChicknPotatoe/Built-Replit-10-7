import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { 
  Award, 
  Star, 
  TrendingUp, 
  Trophy, 
  Gift, 
  Vote, 
  Shield, 
  CreditCard,
  Clock,
  CheckCircle,
  AlertCircle,
  Upload,
  History,
  Target
} from "lucide-react";

const idVerificationSchema = z.object({
  documentType: z.string().min(1, "Document type is required"),
  documentNumber: z.string().min(1, "Document number is required"),
  fullName: z.string().min(1, "Full name is required"),
  dateOfBirth: z.string().min(1, "Date of birth is required"),
  address: z.string().min(1, "Address is required"),
  businessLegalName: z.string().optional(),
  taxId: z.string().optional(),
});

type IdVerificationForm = z.infer<typeof idVerificationSchema>;

interface PointsSummary {
  currentTier: string;
  lifetimePoints: string;
  availablePoints: string;
  votingPower: string;
  piecesBuilt: number;
  revenueGenerated: string;
  activeMonths: number;
}

interface IdVerificationStatus {
  verificationStatus: string;
}

interface PointsHistoryEntry {
  id: number;
  description: string;
  awardedAt: string;
  points: string;
  pointType: string;
  reversedAt?: string | null;
  calculationMethod?: string | null;
  multiplier?: string | null;
}

interface PointsReward {
  id: number;
  title: string;
  category: string;
  description: string;
  pointsCost: string;
  tierRequirement?: string | null;
  rewardType?: string;
}

interface BuilderVote {
  id: number;
  title: string;
  description: string;
  hasVoted: boolean;
  endDate: string;
  minimumTier: string;
  options: string;
  userVote?: { selectedOption?: string; comment?: string } | null;
}

interface BuilderRedemption {
  id: number;
  redemptionCode: string;
  pointsSpent: string;
  createdAt: string;
  status: string;
}

const tierColors = {
  Bronze: "bg-amber-600",
  Silver: "bg-gray-400", 
  Gold: "bg-yellow-500",
  Platinum: "bg-purple-500",
  Diamond: "bg-blue-500"
};

const tierRequirements = {
  Bronze: 0,
  Silver: 5000,
  Gold: 10000,
  Platinum: 25000,
  Diamond: 50000
};

export default function BuilderPointsPage() {
  const { toast } = useToast();
  const [selectedReward, setSelectedReward] = useState<any>(null);
  const [idVerificationOpen, setIdVerificationOpen] = useState(false);

  // Fetch points summary
  const { data: pointsSummary, isLoading: summaryLoading, error: summaryError } = useQuery<PointsSummary>({
    queryKey: ["/api/builder-points-summary"],
    retry: false,
  });

  // Fetch ID verification status
  const { data: idVerification } = useQuery<IdVerificationStatus>({
    queryKey: ["/api/builder-id-verification"],
    retry: false,
  });

  // Fetch points history
  const { data: pointsHistory } = useQuery<PointsHistoryEntry[]>({
    queryKey: ["/api/builder-points-history"],
    enabled: !!pointsSummary,
  });

  // Fetch rewards
  const { data: rewards } = useQuery<PointsReward[]>({
    queryKey: ["/api/points-rewards"],
    enabled: !!pointsSummary,
  });

  // Fetch votes
  const { data: votes } = useQuery<BuilderVote[]>({
    queryKey: ["/api/builder-votes"],
    enabled: !!pointsSummary,
  });

  // Fetch redemptions
  const { data: redemptions } = useQuery<BuilderRedemption[]>({
    queryKey: ["/api/builder-redemptions"],
    enabled: !!pointsSummary,
  });

  const idVerificationForm = useForm<IdVerificationForm>({
    resolver: zodResolver(idVerificationSchema),
  });

  // ID Verification mutation
  const idVerificationMutation = useMutation({
    mutationFn: async (data: IdVerificationForm) => {
      const response = await apiRequest("POST", "/api/builder-id-verification", data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "ID Verification Submitted",
        description: "Your verification request has been submitted for review.",
      });
      setIdVerificationOpen(false);
      queryClient.invalidateQueries({ queryKey: ["/api/builder-id-verification"] });
    },
    onError: (error: any) => {
      toast({
        title: "Submission Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Redeem points mutation
  const redeemPointsMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("POST", "/api/redeem-points", data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Points Redeemed Successfully",
        description: "Your reward redemption has been processed.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/builder-points-summary"] });
      queryClient.invalidateQueries({ queryKey: ["/api/builder-redemptions"] });
      setSelectedReward(null);
    },
    onError: (error: any) => {
      toast({
        title: "Redemption Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleIdVerificationSubmit = (data: IdVerificationForm) => {
    idVerificationMutation.mutate(data);
  };

  const handleRedeemPoints = (rewardId: number, shippingAddress?: string) => {
    redeemPointsMutation.mutate({
      rewardId,
      shippingAddress,
      notes: `Redemption for reward ID: ${rewardId}`
    });
  };

  // Show "need a builder profile" state for non-builders
  if (summaryError && !(summaryError as any).message?.includes("ID verification required")) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="text-center space-y-6">
          <div className="mx-auto w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center">
            <AlertCircle className="w-10 h-10 text-gray-500" />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-bold text-gray-900" style={{ fontFamily: "Playfair Display" }}>
              Builder Profile Required
            </h1>
            <p className="text-gray-600 max-w-md mx-auto">
              The Builder Points system is available to verified builders. Sign up or claim your profile to get started.
            </p>
          </div>
          <div className="flex gap-3 justify-center">
            <a href="/become-builder">
              <Button className="bg-primary hover:bg-primary/90">Become a Builder</Button>
            </a>
            <a href="/claim-builder">
              <Button variant="outline">Claim My Profile</Button>
            </a>
          </div>
        </div>
      </div>
    );
  }

  // Show ID verification requirement
  if (summaryError && (summaryError as any).message?.includes("ID verification required")) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="text-center space-y-6">
          <div className="mx-auto w-20 h-20 bg-amber-100 rounded-full flex items-center justify-center">
            <Shield className="w-10 h-10 text-amber-600" />
          </div>
          
          <div className="space-y-2">
            <h1 className="text-3xl font-bold text-gray-900" style={{ fontFamily: "Playfair Display" }}>
              ID Verification Required
            </h1>
            <p className="text-gray-600 max-w-2xl mx-auto">
              To access the Builder Points system and start earning rewards, you need to verify your identity. 
              This ensures the security and integrity of our rewards program.
            </p>
          </div>

          <div className="bg-white border border-gray-200 rounded-xl p-6 max-w-md mx-auto">
            <h3 className="font-semibold text-gray-900 mb-4">Verification Benefits</h3>
            <div className="space-y-3 text-left">
              <div className="flex items-center gap-3">
                <CheckCircle className="w-5 h-5 text-green-500" />
                <span className="text-sm text-gray-600">Earn points for completed projects</span>
              </div>
              <div className="flex items-center gap-3">
                <CheckCircle className="w-5 h-5 text-green-500" />
                <span className="text-sm text-gray-600">Redeem rewards and tools</span>
              </div>
              <div className="flex items-center gap-3">
                <CheckCircle className="w-5 h-5 text-green-500" />
                <span className="text-sm text-gray-600">Participate in community voting</span>
              </div>
              <div className="flex items-center gap-3">
                <CheckCircle className="w-5 h-5 text-green-500" />
                <span className="text-sm text-gray-600">Access exclusive builder tiers</span>
              </div>
            </div>
          </div>

          <Dialog open={idVerificationOpen} onOpenChange={setIdVerificationOpen}>
            <DialogTrigger asChild>
              <Button size="lg" className="bg-amber-600 hover:bg-amber-700">
                <Shield className="w-5 h-5 mr-2" />
                Start ID Verification
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Identity Verification</DialogTitle>
                <DialogDescription>
                  Please provide your identification details to join the Builder Points program.
                </DialogDescription>
              </DialogHeader>
              
              <Form {...idVerificationForm}>
                <form onSubmit={idVerificationForm.handleSubmit(handleIdVerificationSubmit)} className="space-y-4">
                  <FormField
                    control={idVerificationForm.control}
                    name="documentType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Document Type</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select document type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="drivers_license">Driver's License</SelectItem>
                            <SelectItem value="passport">Passport</SelectItem>
                            <SelectItem value="business_license">Business License</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={idVerificationForm.control}
                    name="documentNumber"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Document Number</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder="Enter document number" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={idVerificationForm.control}
                    name="fullName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Full Legal Name</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder="Enter your full legal name" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={idVerificationForm.control}
                    name="dateOfBirth"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Date of Birth</FormLabel>
                        <FormControl>
                          <Input {...field} type="date" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={idVerificationForm.control}
                    name="address"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Address</FormLabel>
                        <FormControl>
                          <Textarea {...field} placeholder="Enter your full address" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="flex gap-3 pt-4">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setIdVerificationOpen(false)}
                      className="flex-1"
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      disabled={idVerificationMutation.isPending}
                      className="flex-1 bg-amber-600 hover:bg-amber-700"
                    >
                      {idVerificationMutation.isPending ? "Submitting..." : "Submit"}
                    </Button>
                  </div>
                </form>
              </Form>
            </DialogContent>
          </Dialog>

          {idVerification && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 max-w-md mx-auto">
              <div className="flex items-center gap-2 mb-2">
                <Clock className="w-5 h-5 text-blue-600" />
                <span className="font-medium text-blue-900">Verification Status</span>
              </div>
              <p className="text-sm text-blue-700">
                Status: {idVerification.verificationStatus.replace('_', ' ').toUpperCase()}
              </p>
              {idVerification.verificationStatus === 'pending' && (
                <p className="text-xs text-blue-600 mt-1">
                  Your verification is being reviewed. You'll be notified once approved.
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  if (summaryLoading) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-1/3"></div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-32 bg-gray-200 rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!pointsSummary) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <div className="text-center py-12">
          <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">Failed to load points summary</p>
        </div>
      </div>
    );
  }

  const currentTier = pointsSummary.currentTier;
  const nextTier = currentTier === 'Diamond' ? null : 
    Object.keys(tierRequirements).find(tier => 
      tierRequirements[tier as keyof typeof tierRequirements] > parseFloat(pointsSummary.lifetimePoints)
    );
  
  const nextTierRequirement = nextTier ? tierRequirements[nextTier as keyof typeof tierRequirements] : null;
  const progressToNextTier = nextTierRequirement ? 
    (parseFloat(pointsSummary.lifetimePoints) / nextTierRequirement) * 100 : 100;

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2" style={{ fontFamily: "Playfair Display" }}>
          Builder Points & Rewards
        </h1>
        <p className="text-gray-600">
          Earn points for completed projects and redeem them for tools, training, and exclusive rewards.
        </p>
      </div>

      {/* Points Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Available Points</p>
                <p className="text-2xl font-bold text-gray-900">
                  {parseInt(pointsSummary.availablePoints).toLocaleString()}
                </p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <Award className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Lifetime Points</p>
                <p className="text-2xl font-bold text-gray-900">
                  {parseInt(pointsSummary.lifetimePoints).toLocaleString()}
                </p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Current Tier</p>
                <div className="flex items-center gap-2">
                  <Badge className={`${tierColors[currentTier as keyof typeof tierColors]} text-white`}>
                    {currentTier}
                  </Badge>
                  <Star className="w-4 h-4 text-yellow-500" />
                </div>
              </div>
              <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center">
                <Trophy className="w-6 h-6 text-yellow-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Voting Power</p>
                <p className="text-2xl font-bold text-gray-900">
                  {parseInt(pointsSummary.votingPower).toLocaleString()}
                </p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                <Vote className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tier Progress */}
      {nextTier && (
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="w-5 h-5" />
              Progress to {nextTier} Tier
            </CardTitle>
            <CardDescription>
              {(nextTierRequirement! - parseFloat(pointsSummary.lifetimePoints)).toLocaleString()} more points needed
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>{parseInt(pointsSummary.lifetimePoints).toLocaleString()} points</span>
                <span>{nextTierRequirement!.toLocaleString()} points</span>
              </div>
              <Progress value={Math.min(progressToNextTier, 100)} className="h-3" />
            </div>
          </CardContent>
        </Card>
      )}

      {/* Main Content Tabs */}
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="rewards">Rewards</TabsTrigger>
          <TabsTrigger value="history">History</TabsTrigger>
          <TabsTrigger value="votes">Voting</TabsTrigger>
          <TabsTrigger value="redemptions">Redemptions</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Building Stats</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-gray-600">Pieces Built</span>
                  <span className="font-semibold">{pointsSummary.piecesBuilt}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Revenue Generated</span>
                  <span className="font-semibold">${parseInt(pointsSummary.revenueGenerated).toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Active Months</span>
                  <span className="font-semibold">{pointsSummary.activeMonths}</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
              </CardHeader>
              <CardContent>
                {pointsHistory?.slice(0, 5).map((entry: any) => (
                  <div key={entry.id} className="flex justify-between items-center py-2 border-b last:border-0">
                    <div>
                      <p className="text-sm font-medium">{entry.description}</p>
                      <p className="text-xs text-gray-500">
                        {new Date(entry.awardedAt).toLocaleDateString()}
                      </p>
                    </div>
                    <Badge variant={parseFloat(entry.points) > 0 ? "default" : "destructive"}>
                      {parseFloat(entry.points) > 0 ? '+' : ''}{parseInt(entry.points).toLocaleString()}
                    </Badge>
                  </div>
                )) || (
                  <p className="text-gray-500 text-sm">No recent activity</p>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="rewards" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {rewards?.map((reward: any) => (
              <Card key={reward.id} className="flex flex-col">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">{reward.title}</CardTitle>
                      <CardDescription>{reward.category}</CardDescription>
                    </div>
                    <Badge variant="outline">
                      {parseInt(reward.pointsCost).toLocaleString()} pts
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="flex-1">
                  <p className="text-sm text-gray-600 mb-4">{reward.description}</p>
                  {reward.tierRequirement && (
                    <Badge className={`mb-4 ${tierColors[reward.tierRequirement as keyof typeof tierColors]} text-white`}>
                      {reward.tierRequirement} Required
                    </Badge>
                  )}
                  <Button
                    onClick={() => setSelectedReward(reward)}
                    disabled={
                      parseFloat(pointsSummary.availablePoints) < parseFloat(reward.pointsCost) ||
                      (reward.tierRequirement && 
                        Object.keys(tierRequirements).indexOf(currentTier) < 
                        Object.keys(tierRequirements).indexOf(reward.tierRequirement))
                    }
                    className="w-full"
                  >
                    <Gift className="w-4 h-4 mr-2" />
                    Redeem
                  </Button>
                </CardContent>
              </Card>
            )) || (
              <p className="text-gray-500 text-center col-span-full">No rewards available</p>
            )}
          </div>
        </TabsContent>

        <TabsContent value="history" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <History className="w-5 h-5" />
                Points History
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {pointsHistory?.map((entry: any) => (
                  <div key={entry.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <Badge variant="outline" className="text-xs">
                          {entry.pointType.replace('_', ' ').toUpperCase()}
                        </Badge>
                        {entry.reversedAt && (
                          <Badge variant="destructive" className="text-xs">
                            REVERSED
                          </Badge>
                        )}
                      </div>
                      <p className="font-medium">{entry.description}</p>
                      <p className="text-sm text-gray-500">
                        {new Date(entry.awardedAt).toLocaleDateString()} at {new Date(entry.awardedAt).toLocaleTimeString()}
                      </p>
                      {entry.calculationMethod && (
                        <p className="text-xs text-gray-400 mt-1">
                          Method: {entry.calculationMethod}
                        </p>
                      )}
                    </div>
                    <div className="text-right">
                      <div className={`text-lg font-bold ${parseFloat(entry.points) > 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {parseFloat(entry.points) > 0 ? '+' : ''}{parseInt(entry.points).toLocaleString()}
                      </div>
                      <div className="text-xs text-gray-500">
                        x{parseFloat(entry.multiplier || '1').toFixed(2)}
                      </div>
                    </div>
                  </div>
                )) || (
                  <p className="text-gray-500 text-center py-8">No points history available</p>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="votes" className="space-y-6">
          <div className="space-y-6">
            {votes?.map((vote: any) => (
              <Card key={vote.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle>{vote.title}</CardTitle>
                      <CardDescription>{vote.description}</CardDescription>
                    </div>
                    <Badge variant={vote.hasVoted ? "default" : "outline"}>
                      {vote.hasVoted ? "Voted" : "Open"}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center gap-4 text-sm text-gray-600">
                      <span>Ends: {new Date(vote.endDate).toLocaleDateString()}</span>
                      <span>Min Tier: {vote.minimumTier}</span>
                      <span>Your Voting Power: {parseInt(pointsSummary.votingPower).toLocaleString()}</span>
                    </div>
                    
                    {!vote.hasVoted ? (
                      <div className="space-y-2">
                        {JSON.parse(vote.options).map((option: string, index: number) => (
                          <Button
                            key={index}
                            variant="outline"
                            className="w-full justify-start"
                            onClick={() => {
                              // Implement vote submission
                              toast({
                                title: "Vote Submitted",
                                description: `Voted for: ${option}`,
                              });
                            }}
                          >
                            {option}
                          </Button>
                        ))}
                      </div>
                    ) : (
                      <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                        <div className="flex items-center gap-2">
                          <CheckCircle className="w-5 h-5 text-green-600" />
                          <span className="font-medium text-green-900">
                            You voted for: {vote.userVote?.selectedOption}
                          </span>
                        </div>
                        {vote.userVote?.comment && (
                          <p className="text-sm text-green-700 mt-2">
                            Comment: {vote.userVote.comment}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            )) || (
              <p className="text-gray-500 text-center py-8">No active votes available</p>
            )}
          </div>
        </TabsContent>

        <TabsContent value="redemptions" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="w-5 h-5" />
                Your Redemptions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {redemptions?.map((redemption: any) => (
                  <div key={redemption.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                    <div>
                      <p className="font-medium">Redemption #{redemption.redemptionCode}</p>
                      <p className="text-sm text-gray-600">
                        {parseInt(redemption.pointsSpent).toLocaleString()} points spent
                      </p>
                      <p className="text-xs text-gray-500">
                        {new Date(redemption.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <Badge 
                      variant={
                        redemption.status === 'delivered' ? 'default' :
                        redemption.status === 'shipped' ? 'secondary' :
                        redemption.status === 'approved' ? 'outline' :
                        redemption.status === 'cancelled' ? 'destructive' : 'outline'
                      }
                    >
                      {redemption.status.toUpperCase()}
                    </Badge>
                  </div>
                )) || (
                  <p className="text-gray-500 text-center py-8">No redemptions yet</p>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Reward Redemption Dialog */}
      {selectedReward && (
        <Dialog open={!!selectedReward} onOpenChange={() => setSelectedReward(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Redeem Reward</DialogTitle>
              <DialogDescription>
                Are you sure you want to redeem "{selectedReward.title}" for {parseInt(selectedReward.pointsCost).toLocaleString()} points?
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4">
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-medium mb-2">{selectedReward.title}</h4>
                <p className="text-sm text-gray-600 mb-2">{selectedReward.description}</p>
                <div className="flex justify-between text-sm">
                  <span>Cost:</span>
                  <span className="font-medium">{parseInt(selectedReward.pointsCost).toLocaleString()} points</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Your Available Points:</span>
                  <span className="font-medium">{parseInt(pointsSummary.availablePoints).toLocaleString()} points</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>After Redemption:</span>
                  <span className="font-medium">
                    {(parseFloat(pointsSummary.availablePoints) - parseFloat(selectedReward.pointsCost)).toLocaleString()} points
                  </span>
                </div>
              </div>

              {selectedReward.rewardType === 'physical' && (
                <div className="space-y-2">
                  <label className="text-sm font-medium">Shipping Address</label>
                  <Textarea 
                    placeholder="Enter your shipping address..."
                    id="shipping-address"
                  />
                </div>
              )}
            </div>

            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => setSelectedReward(null)}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                onClick={() => {
                  const shippingAddress = selectedReward.rewardType === 'physical' 
                    ? (document.getElementById('shipping-address') as HTMLTextAreaElement)?.value
                    : undefined;
                  handleRedeemPoints(selectedReward.id, shippingAddress);
                }}
                disabled={redeemPointsMutation.isPending}
                className="flex-1"
              >
                {redeemPointsMutation.isPending ? "Processing..." : "Confirm Redemption"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}