import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { CheckCircle, XCircle, Clock, Play, RefreshCw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { AdminRouteGuard } from "@/components/admin/admin-route-guard";
import { apiRequest } from "@/lib/queryClient";
import { SocialShare } from "@/components/social/social-share";
import { SocialFeed } from "@/components/social/social-feed";

interface TestResult {
  id: string;
  name: string;
  category: string;
  status: 'pending' | 'running' | 'passed' | 'failed';
  duration?: number;
  error?: string;
  details?: string;
}

interface TestCategory {
  name: string;
  description: string;
  tests: TestResult[];
}

export default function RegressionTesting() {
  const { toast } = useToast();
  const [isRunning, setIsRunning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [results, setResults] = useState<TestCategory[]>([
    {
      name: "Authentication",
      description: "User registration, login, and session management",
      tests: [
        { id: "auth-register", name: "User Registration", category: "auth", status: 'pending' },
        { id: "auth-login", name: "User Login", category: "auth", status: 'pending' },
        { id: "auth-logout", name: "User Logout", category: "auth", status: 'pending' },
        { id: "auth-session", name: "Session Persistence", category: "auth", status: 'pending' },
      ]
    },
    {
      name: "Builder Management",
      description: "Builder profiles, applications, and verification",
      tests: [
        { id: "builder-create", name: "Create Builder Profile", category: "builder", status: 'pending' },
        { id: "builder-update", name: "Update Builder Profile", category: "builder", status: 'pending' },
        { id: "builder-search", name: "Builder Search & Filtering", category: "builder", status: 'pending' },
        { id: "builder-portfolio", name: "Portfolio Management", category: "builder", status: 'pending' },
      ]
    },
    {
      name: "Marketplace",
      description: "Product listings, search, and catalog management",
      tests: [
        { id: "product-create", name: "Create Product Listing", category: "marketplace", status: 'pending' },
        { id: "product-search", name: "Product Search", category: "marketplace", status: 'pending' },
        { id: "product-filter", name: "Category Filtering", category: "marketplace", status: 'pending' },
        { id: "product-images", name: "Image Upload & Display", category: "marketplace", status: 'pending' },
      ]
    },
    {
      name: "Custom Orders",
      description: "Custom furniture requests and order management",
      tests: [
        { id: "order-create", name: "Create Custom Order", category: "orders", status: 'pending' },
        { id: "order-quote", name: "Quote Generation", category: "orders", status: 'pending' },
        { id: "order-tracking", name: "Order Status Tracking", category: "orders", status: 'pending' },
        { id: "order-communication", name: "Order Communication", category: "orders", status: 'pending' },
      ]
    },
    {
      name: "Payment Processing",
      description: "Stripe payments and transaction handling",
      tests: [
        { id: "payment-setup", name: "Payment Intent Creation", category: "payments", status: 'pending' },
        { id: "payment-process", name: "Payment Processing", category: "payments", status: 'pending' },
        { id: "payment-webhooks", name: "Webhook Handling", category: "payments", status: 'pending' },
        { id: "payment-refunds", name: "Refund Processing", category: "payments", status: 'pending' },
      ]
    },
    {
      name: "AI Features",
      description: "OpenAI integration and intelligent matching",
      tests: [
        { id: "ai-matching", name: "Builder Matching Algorithm", category: "ai", status: 'pending' },
        { id: "ai-search", name: "Visual Search", category: "ai", status: 'pending' },
        { id: "ai-quotes", name: "AI Quote Generation", category: "ai", status: 'pending' },
        { id: "ai-descriptions", name: "Product Description Generation", category: "ai", status: 'pending' },
      ]
    },
    {
      name: "Communication",
      description: "Real-time messaging and notifications",
      tests: [
        { id: "msg-send", name: "Send Message", category: "messaging", status: 'pending' },
        { id: "msg-receive", name: "Receive Message", category: "messaging", status: 'pending' },
        { id: "msg-notifications", name: "Push Notifications", category: "messaging", status: 'pending' },
        { id: "msg-websocket", name: "WebSocket Connection", category: "messaging", status: 'pending' },
      ]
    },
    {
      name: "Makerspace System",
      description: "Makerspace verification and cost calculations",
      tests: [
        { id: "makerspace-search", name: "Makerspace Search", category: "makerspace", status: 'pending' },
        { id: "makerspace-verify", name: "Verification Request", category: "makerspace", status: 'pending' },
        { id: "makerspace-costs", name: "Cost Calculator", category: "makerspace", status: 'pending' },
        { id: "makerspace-admin", name: "Admin Review Process", category: "makerspace", status: 'pending' },
      ]
    },
    {
      name: "Design Plans",
      description: "Project planning and time tracking",
      tests: [
        { id: "design-create", name: "Create Design Plan", category: "design", status: 'pending' },
        { id: "design-steps", name: "Step Management", category: "design", status: 'pending' },
        { id: "design-tracking", name: "Time Tracking", category: "design", status: 'pending' },
        { id: "design-estimation", name: "Time Estimation", category: "design", status: 'pending' },
      ]
    },
    {
      name: "Admin Analytics",
      description: "Business intelligence and reporting",
      tests: [
        { id: "analytics-revenue", name: "Revenue Analytics", category: "analytics", status: 'pending' },
        { id: "analytics-users", name: "User Analytics", category: "analytics", status: 'pending' },
        { id: "analytics-orders", name: "Order Analytics", category: "analytics", status: 'pending' },
        { id: "analytics-performance", name: "Performance Metrics", category: "analytics", status: 'pending' },
      ]
    },
    {
      name: "Social Sharing & Voting",
      description: "Social media sharing and community voting system",
      tests: [
        { id: "social-share-instagram", name: "Instagram Share Integration", category: "social", status: 'pending' },
        { id: "social-share-tiktok", name: "TikTok Share Integration", category: "social", status: 'pending' },
        { id: "social-share-facebook", name: "Facebook Share Integration", category: "social", status: 'pending' },
        { id: "social-share-twitter", name: "Twitter Share Integration", category: "social", status: 'pending' },
        { id: "social-share-pinterest", name: "Pinterest Share Integration", category: "social", status: 'pending' },
        { id: "social-voting-upvote", name: "Upvote Functionality", category: "social", status: 'pending' },
        { id: "social-voting-downvote", name: "Downvote Functionality", category: "social", status: 'pending' },
        { id: "social-feed-display", name: "Social Feed Display", category: "social", status: 'pending' },
        { id: "social-feed-filters", name: "Feed Filtering System", category: "social", status: 'pending' },
        { id: "social-engagement-metrics", name: "Engagement Metrics Tracking", category: "social", status: 'pending' },
      ]
    }
  ]);

  const runSingleTest = async (testId: string): Promise<TestResult> => {
    const startTime = Date.now();
    
    try {
      // Update test status to running
      setResults(prev => prev.map(category => ({
        ...category,
        tests: category.tests.map(test => 
          test.id === testId ? { ...test, status: 'running' as const } : test
        )
      })));

      // Simulate test execution based on test type
      const response = await apiRequest('POST', '/api/admin/regression-test', { testId });
      const result = await response.json();
      
      const duration = Date.now() - startTime;
      
      return {
        ...result,
        duration,
        status: result.success ? 'passed' : 'failed'
      };
    } catch (error) {
      const duration = Date.now() - startTime;
      return {
        id: testId,
        name: testId,
        category: '',
        status: 'failed',
        duration,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  };

  const runAllTests = async () => {
    setIsRunning(true);
    setProgress(0);
    
    const allTests = results.flatMap(category => category.tests);
    let completed = 0;
    
    for (const test of allTests) {
      const result = await runSingleTest(test.id);
      
      setResults(prev => prev.map(category => ({
        ...category,
        tests: category.tests.map(t => 
          t.id === test.id ? { ...t, ...result } : t
        )
      })));
      
      completed++;
      setProgress((completed / allTests.length) * 100);
    }
    
    setIsRunning(false);
    
    const passedTests = results.flatMap(c => c.tests).filter(t => t.status === 'passed').length;
    const totalTests = allTests.length;
    
    toast({
      title: "Regression Testing Complete",
      description: `${passedTests}/${totalTests} tests passed`,
      variant: passedTests === totalTests ? "default" : "destructive"
    });
  };

  const runCategoryTests = async (categoryName: string) => {
    const category = results.find(c => c.name === categoryName);
    if (!category) return;
    
    setIsRunning(true);
    
    for (const test of category.tests) {
      const result = await runSingleTest(test.id);
      
      setResults(prev => prev.map(cat => 
        cat.name === categoryName ? {
          ...cat,
          tests: cat.tests.map(t => 
            t.id === test.id ? { ...t, ...result } : t
          )
        } : cat
      ));
    }
    
    setIsRunning(false);
  };

  const resetTests = () => {
    setResults(prev => prev.map(category => ({
      ...category,
      tests: category.tests.map(test => ({
        ...test,
        status: 'pending' as const,
        duration: undefined,
        error: undefined,
        details: undefined
      }))
    })));
    setProgress(0);
  };

  const getStatusIcon = (status: TestResult['status']) => {
    switch (status) {
      case 'passed': return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'failed': return <XCircle className="h-4 w-4 text-red-600" />;
      case 'running': return <RefreshCw className="h-4 w-4 text-blue-600 animate-spin" />;
      default: return <Clock className="h-4 w-4 text-gray-400" />;
    }
  };

  const getStatusBadge = (status: TestResult['status']) => {
    const variants = {
      passed: "default",
      failed: "destructive", 
      running: "secondary",
      pending: "outline"
    } as const;
    
    return <Badge variant={variants[status]}>{status}</Badge>;
  };

  const totalTests = results.flatMap(c => c.tests).length;
  const passedTests = results.flatMap(c => c.tests).filter(t => t.status === 'passed').length;
  const failedTests = results.flatMap(c => c.tests).filter(t => t.status === 'failed').length;

  return (
    <AdminRouteGuard>
      <div className="min-h-screen bg-stone-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-stone-900">Regression Testing</h1>
            <p className="text-stone-600 mt-2">
              Comprehensive testing suite for all Built In By For features
            </p>
          </div>
          
          <div className="flex gap-3">
            <Button 
              onClick={resetTests} 
              variant="outline"
              disabled={isRunning}
              data-testid="button-reset-tests"
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Reset Tests
            </Button>
            <Button 
              onClick={runAllTests} 
              disabled={isRunning}
              data-testid="button-run-all-tests"
            >
              <Play className="h-4 w-4 mr-2" />
              Run All Tests
            </Button>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-6">
              <div className="text-2xl font-bold text-stone-900" data-testid="text-total-tests">
                {totalTests}
              </div>
              <p className="text-sm text-stone-600">Total Tests</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="text-2xl font-bold text-green-600" data-testid="text-passed-tests">
                {passedTests}
              </div>
              <p className="text-sm text-stone-600">Passed</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="text-2xl font-bold text-red-600" data-testid="text-failed-tests">
                {failedTests}
              </div>
              <p className="text-sm text-stone-600">Failed</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="text-2xl font-bold text-stone-900" data-testid="text-success-rate">
                {totalTests > 0 ? Math.round((passedTests / totalTests) * 100) : 0}%
              </div>
              <p className="text-sm text-stone-600">Success Rate</p>
            </CardContent>
          </Card>
        </div>

        {/* Progress Bar */}
        {isRunning && (
          <Card>
            <CardContent className="p-6">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Running tests...</span>
                  <span>{Math.round(progress)}%</span>
                </div>
                <Progress value={progress} className="w-full" />
              </div>
            </CardContent>
          </Card>
        )}

        {/* Test Categories */}
        <Tabs defaultValue="all" className="space-y-4">
          <TabsList className="grid w-full grid-cols-6 lg:grid-cols-11">
            <TabsTrigger value="all">All</TabsTrigger>
            {results.map((category) => (
              <TabsTrigger key={category.name} value={category.name.toLowerCase()}>
                {category.name}
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value="all" className="space-y-4">
            {results.map((category) => (
              <Card key={category.name}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-lg">{category.name}</CardTitle>
                      <CardDescription>{category.description}</CardDescription>
                    </div>
                    <Button
                      onClick={() => runCategoryTests(category.name)}
                      disabled={isRunning}
                      variant="outline"
                      size="sm"
                      data-testid={`button-run-${category.name.toLowerCase()}-tests`}
                    >
                      <Play className="h-3 w-3 mr-1" />
                      Run Category
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {category.tests.map((test) => (
                      <div
                        key={test.id}
                        className="flex items-center justify-between p-3 bg-stone-50 rounded-lg"
                        data-testid={`test-${test.id}`}
                      >
                        <div className="flex items-center gap-3">
                          {getStatusIcon(test.status)}
                          <div>
                            <div className="font-medium text-stone-900">{test.name}</div>
                            {test.error && (
                              <div className="text-sm text-red-600 mt-1">{test.error}</div>
                            )}
                            {test.details && (
                              <div className="text-sm text-stone-600 mt-1">{test.details}</div>
                            )}
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-3">
                          {test.duration && (
                            <span className="text-sm text-stone-600">
                              {test.duration}ms
                            </span>
                          )}
                          {getStatusBadge(test.status)}
                          <Button
                            onClick={() => runSingleTest(test.id)}
                            disabled={isRunning || test.status === 'running'}
                            variant="ghost"
                            size="sm"
                            data-testid={`button-run-${test.id}`}
                          >
                            <Play className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          {results.map((category) => (
            <TabsContent key={category.name} value={category.name.toLowerCase()}>
              <Card>
                <CardHeader>
                  <CardTitle>{category.name} Tests</CardTitle>
                  <CardDescription>{category.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  {/* Special demo section for Social Sharing & Voting */}
                  {category.name === "Social Sharing & Voting" && (
                    <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
                      <h4 className="font-semibold text-blue-900 mb-3">Live Demo Components</h4>
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        <div className="space-y-3">
                          <h5 className="font-medium text-blue-800">Social Share Component</h5>
                          <div className="bg-white p-3 rounded border">
                            <SocialShare
                              contentType="portfolio_item"
                              contentId="demo-123"
                              title="Admin Test: Handcrafted Oak Table"
                              description="Testing social sharing functionality from admin regression testing suite"
                              imageUrl="https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400&q=80"
                              showVoting={true}
                              showSharing={true}
                            />
                          </div>
                        </div>
                        <div className="space-y-3">
                          <h5 className="font-medium text-blue-800">Social Feed Component</h5>
                          <div className="bg-white p-3 rounded border max-h-64 overflow-y-auto">
                            <SocialFeed limit={3} showFilters={false} />
                          </div>
                        </div>
                      </div>
                      <p className="text-sm text-blue-700 mt-3">
                        ⚡ These components are fully functional and connected to the same API endpoints being tested below.
                      </p>
                    </div>
                  )}

                  <div className="space-y-2">
                    {category.tests.map((test) => (
                      <div
                        key={test.id}
                        className="flex items-center justify-between p-4 border rounded-lg"
                        data-testid={`detailed-test-${test.id}`}
                      >
                        <div className="flex items-center gap-3">
                          {getStatusIcon(test.status)}
                          <div>
                            <div className="font-medium">{test.name}</div>
                            {test.error && (
                              <div className="text-sm text-red-600 mt-1">{test.error}</div>
                            )}
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-3">
                          {test.duration && (
                            <span className="text-sm text-stone-600">
                              {test.duration}ms
                            </span>
                          )}
                          {getStatusBadge(test.status)}
                          <Button
                            onClick={() => runSingleTest(test.id)}
                            disabled={isRunning}
                            size="sm"
                            data-testid={`button-detailed-run-${test.id}`}
                          >
                            <Play className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </div>
    </AdminRouteGuard>
  );
}