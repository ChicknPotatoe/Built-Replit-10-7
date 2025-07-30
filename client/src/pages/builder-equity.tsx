import React, { useState, useEffect } from 'react';
import { LineChart, Line, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Calendar, DollarSign, TrendingUp, Award, Clock, AlertCircle, CheckCircle, Users, FileText, ArrowLeft } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Header } from "@/components/header";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";

const BuilderEquityDashboard = () => {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState('overview');
  const [showBuybackModal, setShowBuybackModal] = useState(false);
  const [buybackAmount, setBuybackAmount] = useState('');

  // Fetch builder's points summary and equity data
  const { data: builderData, isLoading } = useQuery({
    queryKey: ['/api/builder/equity'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/builder/equity');
      return await response.json();
    }
  });

  // Fetch builder's points transactions
  const { data: transactions } = useQuery({
    queryKey: ['/api/builder/points/history'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/builder/points/history');
      return await response.json();
    }
  });

  // Fetch vesting assignments
  const { data: vestingAssignments } = useQuery({
    queryKey: ['/api/builder/vesting'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/builder/vesting');
      return await response.json();
    }
  });

  // Fetch dividend history
  const { data: dividendHistory } = useQuery({
    queryKey: ['/api/builder/dividends'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/builder/dividends');
      return await response.json();
    }
  });

  // Buyback mutation
  const buybackMutation = useMutation({
    mutationFn: async ({ points }: { points: number }) => {
      const response = await apiRequest('POST', '/api/builder/buyback', { points });
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/builder/equity'] });
      toast({
        title: "Buyback Request Submitted",
        description: "Your buyback request has been submitted for processing.",
      });
      setShowBuybackModal(false);
      setBuybackAmount('');
    },
    onError: () => {
      toast({
        title: "Buyback Failed",
        description: "Failed to submit buyback request. Please try again.",
        variant: "destructive",
      });
    },
  });

  const categoryColors = {
    sales: '#10b981',
    development: '#3b82f6',
    marketing: '#f59e0b',
    bonus: '#8b5cf6',
    commission: '#10b981',
    referral: '#f59e0b',
    completion: '#3b82f6'
  };

  const handleBuyback = () => {
    const points = parseFloat(buybackAmount);
    if (points > 0 && points <= (builderData?.balance?.vestedPoints || 0)) {
      buybackMutation.mutate({ points });
    } else {
      toast({
        title: "Invalid Amount",
        description: "Please enter a valid amount within your vested points balance.",
        variant: "destructive",
      });
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
        </div>
      </div>
    );
  }

  const OverviewTab = () => (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-neutral-light">Total Points</p>
                <p className="text-2xl font-bold">{builderData?.balance?.totalPoints?.toLocaleString() || '0'}</p>
                <p className="text-sm text-green-600 mt-1">
                  {(builderData?.balance?.equityPercentage || 0).toFixed(3)}% equity
                </p>
              </div>
              <Award className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-neutral-light">Vested Points</p>
                <p className="text-2xl font-bold">{builderData?.balance?.vestedPoints?.toLocaleString() || '0'}</p>
                <p className="text-sm text-green-600 mt-1">
                  ${((builderData?.balance?.vestedPoints || 0) * (builderData?.pointValue || 10)).toLocaleString()}
                </p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-neutral-light">Unvested Points</p>
                <p className="text-2xl font-bold">{builderData?.balance?.unvestedPoints?.toLocaleString() || '0'}</p>
                <p className="text-sm text-neutral-light mt-1">
                  Next vest: {builderData?.nextVestingDate ? new Date(builderData.nextVestingDate).toLocaleDateString() : 'N/A'}
                </p>
              </div>
              <Clock className="h-8 w-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-neutral-light">Point Value</p>
                <p className="text-2xl font-bold">${(builderData?.pointValue || 10).toFixed(2)}</p>
                <p className="text-sm text-neutral-light mt-1">
                  Based on {((builderData?.companyValuation || 10000000) / 1000000).toFixed(1)}M valuation
                </p>
              </div>
              <DollarSign className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Earnings Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Monthly Points Earned</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={builderData?.monthlyEarnings || []}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Area type="monotone" dataKey="points" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.6} />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Recent Transactions */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Transactions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2 px-4">Date</th>
                  <th className="text-left py-2 px-4">Description</th>
                  <th className="text-left py-2 px-4">Category</th>
                  <th className="text-right py-2 px-4">Points</th>
                  <th className="text-right py-2 px-4">Value</th>
                </tr>
              </thead>
              <tbody>
                {transactions?.slice(0, 10).map((transaction: any) => (
                  <tr key={transaction.id} className="border-b">
                    <td className="py-2 px-4">{new Date(transaction.createdAt).toLocaleDateString()}</td>
                    <td className="py-2 px-4">{transaction.description}</td>
                    <td className="py-2 px-4">
                      <Badge 
                        variant="outline"
                        className="text-xs"
                        style={{
                          backgroundColor: `${categoryColors[transaction.pointType as keyof typeof categoryColors] || '#6b7280'}20`,
                          color: categoryColors[transaction.pointType as keyof typeof categoryColors] || '#6b7280'
                        }}
                      >
                        {transaction.pointType}
                      </Badge>
                    </td>
                    <td className="py-2 px-4 text-right font-medium">
                      {transaction.points > 0 ? '+' : ''}{transaction.points}
                    </td>
                    <td className="py-2 px-4 text-right text-green-600">
                      ${(transaction.points * (builderData?.pointValue || 10)).toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const VestingTab = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex justify-between items-center p-4 bg-green-50 rounded-lg">
              <div>
                <p className="font-medium">Vested Points</p>
                <p className="text-sm text-neutral-light">Available for dividends and buyback</p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-green-600">
                  {builderData?.balance?.vestedPoints?.toLocaleString() || '0'}
                </p>
                <p className="text-sm text-neutral-light">
                  ${((builderData?.balance?.vestedPoints || 0) * (builderData?.pointValue || 10)).toLocaleString()}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex justify-between items-center p-4 bg-yellow-50 rounded-lg">
              <div>
                <p className="font-medium">Unvested Points</p>
                <p className="text-sm text-neutral-light">Vesting over time</p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-yellow-600">
                  {builderData?.balance?.unvestedPoints?.toLocaleString() || '0'}
                </p>
                <p className="text-sm text-neutral-light">
                  ${((builderData?.balance?.unvestedPoints || 0) * (builderData?.pointValue || 10)).toLocaleString()}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Upcoming Vesting Events</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {vestingAssignments?.map((assignment: any, index: number) => (
              <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center space-x-3">
                  <Calendar className="h-5 w-5 text-neutral-light" />
                  <div>
                    <p className="font-medium">{assignment.scheduleName}</p>
                    <p className="text-sm text-neutral-light">
                      Started: {new Date(assignment.startDate).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold">{assignment.totalPointsAllocated.toLocaleString()} points total</p>
                  <p className="text-sm text-green-600">
                    {assignment.vestedPoints.toLocaleString()} vested
                  </p>
                </div>
              </div>
            ))}
            {(!vestingAssignments || vestingAssignments.length === 0) && (
              <div className="text-center py-8 text-neutral-light">
                No vesting schedules assigned
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold">Request Buyback</h3>
              <p className="text-sm text-neutral-light">Convert vested points to cash</p>
            </div>
            <Button 
              onClick={() => setShowBuybackModal(true)}
              disabled={!builderData?.balance?.vestedPoints || builderData.balance.vestedPoints <= 0}
            >
              Request Buyback
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const DividendsTab = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-neutral-light">Total Dividends Received</p>
            <p className="text-2xl font-bold mt-1">
              ${dividendHistory?.reduce((sum: number, d: any) => sum + (d.netAmount || 0), 0).toFixed(2) || '0.00'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-neutral-light">Last Dividend Payment</p>
            <p className="text-2xl font-bold mt-1">
              ${dividendHistory?.[0]?.netAmount?.toFixed(2) || '0.00'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <p className="text-sm text-neutral-light">Average Quarterly Dividend</p>
            <p className="text-2xl font-bold mt-1">
              ${dividendHistory?.length > 0 
                ? (dividendHistory.reduce((sum: number, d: any) => sum + (d.netAmount || 0), 0) / dividendHistory.length).toFixed(2)
                : '0.00'
              }
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Dividend History</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2 px-4">Distribution Date</th>
                  <th className="text-right py-2 px-4">Points Held</th>
                  <th className="text-right py-2 px-4">Gross Amount</th>
                  <th className="text-right py-2 px-4">Tax Withheld</th>
                  <th className="text-right py-2 px-4">Net Payment</th>
                </tr>
              </thead>
              <tbody>
                {dividendHistory?.map((dividend: any, index: number) => (
                  <tr key={index} className="border-b">
                    <td className="py-2 px-4">{new Date(dividend.date).toLocaleDateString()}</td>
                    <td className="py-2 px-4 text-right">{dividend.pointsHeld.toLocaleString()}</td>
                    <td className="py-2 px-4 text-right">${dividend.grossAmount.toFixed(2)}</td>
                    <td className="py-2 px-4 text-right text-red-600">${dividend.taxWithheld.toFixed(2)}</td>
                    <td className="py-2 px-4 text-right font-medium text-green-600">${dividend.netAmount.toFixed(2)}</td>
                  </tr>
                ))}
                {(!dividendHistory || dividendHistory.length === 0) && (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-neutral-light">
                      No dividend history available
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/builder-dashboard">
                <Button variant="outline" size="sm">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Dashboard
                </Button>
              </Link>
              <div>
                <h1 className="text-3xl font-bold text-neutral">Points & Equity Dashboard</h1>
                <p className="text-lg text-neutral-light">Track your points, vesting schedule, and equity value</p>
              </div>
            </div>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="overview" className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="vesting" className="flex items-center gap-2">
              <Clock className="w-4 h-4" />
              Vesting
            </TabsTrigger>
            <TabsTrigger value="dividends" className="flex items-center gap-2">
              <DollarSign className="w-4 h-4" />
              Dividends
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            <OverviewTab />
          </TabsContent>

          <TabsContent value="vesting">
            <VestingTab />
          </TabsContent>

          <TabsContent value="dividends">
            <DividendsTab />
          </TabsContent>
        </Tabs>

        {/* Buyback Modal */}
        <Dialog open={showBuybackModal} onOpenChange={setShowBuybackModal}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Request Point Buyback</DialogTitle>
              <DialogDescription>
                Convert your vested points to cash. Available balance: {builderData?.balance?.vestedPoints?.toLocaleString() || '0'} points
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4">
              <div>
                <Label htmlFor="buyback-amount">Points to Convert</Label>
                <Input
                  id="buyback-amount"
                  type="number"
                  placeholder="Enter points amount"
                  value={buybackAmount}
                  onChange={(e) => setBuybackAmount(e.target.value)}
                  max={builderData?.balance?.vestedPoints || 0}
                />
              </div>
              
              {buybackAmount && (
                <div className="p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm text-neutral-light">Estimated payout:</p>
                  <p className="text-xl font-bold">
                    ${(parseFloat(buybackAmount || '0') * (builderData?.pointValue || 10)).toFixed(2)}
                  </p>
                </div>
              )}
            </div>
            
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowBuybackModal(false)}>
                Cancel
              </Button>
              <Button 
                onClick={handleBuyback}
                disabled={!buybackAmount || buybackMutation.isPending}
              >
                {buybackMutation.isPending ? 'Processing...' : 'Submit Request'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
};

export default BuilderEquityDashboard;