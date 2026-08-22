import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { 
  Users, 
  Hammer, 
  ShoppingBag, 
  CheckCircle,
  AlertTriangle,
  TrendingUp,
  Calendar,
  Activity,
  Settings,
  Flag,
  ClipboardList,
  BarChart3,
  TestTube,
  Download,
  Package,
  ArrowRight,
  ExternalLink,
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { AdminRouteGuard } from "@/components/admin/admin-route-guard";

interface DashboardStats {
  userRegistrations: number;
  builderRegistrations: number;
  activeUsers: number;
  ordersCreated: number;
  ordersCompleted: number;
  totalAdmins: number;
  totalFlags: number;
  pendingTasks: number;
  marketplaceListings: number;
  marketplaceSales: number;
}

interface AdminTask {
  id: number;
  taskType: string;
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: string;
  createdAt: string;
  dueDate?: string;
  builderId?: number;
  orderId?: string;
  userId?: string;
}

function getTaskAction(task: AdminTask): { label: string; href: string } | null {
  switch (task.taskType) {
    case 'builder_verification':
    case 'verification_evidence':
    case 'fraud_investigation':
      return { label: 'Review trust queue', href: '/admin?tab=trust' };
    case 'order_dispute':
      return { label: 'Review concern', href: '/admin?tab=trust' };
    case 'policy_review':
      return { label: 'Go to Settings', href: '/admin?tab=settings' };
    case 'content_moderation':
      return { label: 'View Activity', href: '/admin?tab=activity' };
    case 'user_report':
      return { label: 'View Activity', href: '/admin?tab=activity' };
    case 'payment_issue':
      return { label: 'View Orders', href: '/admin?tab=orders' };
    default:
      return null;
  }
}

interface ActivityLog {
  id: number;
  eventType: string;
  userId?: string;
  builderId?: number;
  orderId?: string;
  metadata?: any;
  createdAt: string;
}

// ── Admin Order List sub-component ───────────────────────────────────────
function AdminOrderList() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [editId, setEditId] = useState<string | null>(null);
  const [newStatus, setNewStatus] = useState("");

  const { data: orders = [], isLoading } = useQuery({
    queryKey: ["/api/admin/orders"],
    queryFn: async () => {
      const r = await fetch("/api/admin/orders");
      if (!r.ok) throw new Error("Failed");
      return r.json();
    },
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      apiRequest("PUT", `/api/admin/orders/${id}/status`, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/orders"] });
      toast({ title: "Status updated" });
      setEditId(null);
    },
    onError: () => toast({ title: "Error", description: "Failed to update status.", variant: "destructive" }),
  });

  const STATUS_OPTIONS = ["draft","submitted","quoted","deposit_pending","in_progress","ready_to_ship","delivered","completed","cancelled"];

  if (isLoading) return <div className="animate-pulse h-32 bg-gray-100 rounded" />;
  if (!orders.length) return <p className="text-sm text-muted-foreground py-6 text-center">No orders found.</p>;

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b text-left text-xs text-muted-foreground">
            <th className="pb-2 pr-3">Title</th>
            <th className="pb-2 pr-3">Category</th>
            <th className="pb-2 pr-3">Status</th>
            <th className="pb-2 pr-3">Quoted</th>
            <th className="pb-2 pr-3">Prod. min</th>
            <th className="pb-2 pr-3">Created</th>
            <th className="pb-2">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {orders.map((o: any) => (
            <tr key={o.id} className="py-2">
              <td className="py-2 pr-3 font-medium max-w-[180px] truncate">{o.title}</td>
              <td className="py-2 pr-3 text-muted-foreground capitalize">{(o.category || '').replace(/_/g,' ')}</td>
              <td className="py-2 pr-3">
                {editId === o.id ? (
                  <div className="flex items-center gap-1">
                    <select
                      className="text-xs border rounded px-1 py-0.5"
                      value={newStatus}
                      onChange={e => setNewStatus(e.target.value)}
                    >
                      {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                    <Button size="sm" className="h-6 text-xs px-2" onClick={() => statusMutation.mutate({ id: o.id, status: newStatus })}>Save</Button>
                    <Button size="sm" variant="ghost" className="h-6 text-xs px-1" onClick={() => setEditId(null)}>✕</Button>
                  </div>
                ) : (
                  <Badge variant="outline" className="text-xs capitalize">{o.status?.replace(/_/g,' ')}</Badge>
                )}
              </td>
              <td className="py-2 pr-3">{o.quotedPrice ? `$${parseFloat(o.quotedPrice).toLocaleString()}` : '—'}</td>
              <td className="py-2 pr-3">{o.productionMinutes ?? '—'}</td>
              <td className="py-2 pr-3 text-muted-foreground">{new Date(o.createdAt).toLocaleDateString()}</td>
              <td className="py-2">
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-6 text-xs"
                  onClick={() => { setEditId(o.id); setNewStatus(o.status); }}
                >
                  Override
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
// ─────────────────────────────────────────────────────────────────────────

export default function AdminDashboard() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [location, navigate] = useLocation();
  const [selectedTask, setSelectedTask] = useState<AdminTask | null>(null);

  // Read ?tab= from URL so task action links jump to the right tab
  const urlTab = new URLSearchParams(window.location.search).get('tab') || 'overview';
  const [activeTab, setActiveTab] = useState(urlTab);
  useEffect(() => {
    const t = new URLSearchParams(window.location.search).get('tab') || 'overview';
    setActiveTab(t);
  }, [location]);

  // Fetch dashboard data
  const { data: dashboardData = {} as any, isLoading: dashboardLoading } = useQuery<any>({
    queryKey: ['/api/admin/dashboard'],
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  // Fetch tasks
  const { data: tasksData = {} as any, isLoading: tasksLoading } = useQuery<any>({
    queryKey: ['/api/admin/tasks'],
    queryFn: async () => {
      const response = await fetch('/api/admin/tasks?status=pending&limit=20');
      if (!response.ok) throw new Error('Could not load admin tasks.');
      return response.json();
    },
  });

  const { data: evidenceQueue = [] } = useQuery<any[]>({
    queryKey: ['/api/admin/verification-evidence'],
    enabled: activeTab === 'trust',
  });
  const { data: disputeQueue = [] } = useQuery<any[]>({
    queryKey: ['/api/admin/order-disputes'],
    enabled: activeTab === 'trust',
  });
  const reviewEvidenceMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) =>
      apiRequest('PATCH', `/api/admin/verification-evidence/${id}`, {
        status,
        adminNotes: window.prompt("Private review notes (optional)") || undefined,
        publicLabel: window.prompt("Public verification label (only shown if reviewed)") || undefined,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/verification-evidence'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/tasks'] });
    },
  });
  const updateDisputeMutation = useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) =>
      apiRequest('PATCH', `/api/admin/order-disputes/${id}`, {
        status,
        adminNotes: window.prompt("Private case notes (optional)") || undefined,
        publicNote: window.prompt("Safe update visible to the reporter (optional)") || undefined,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/order-disputes'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/tasks'] });
    },
  });

  // Complete task mutation
  const seedBuildersMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest('POST', '/api/admin/seed-builders', {});
    },
    onSuccess: (data: any) => {
      toast({
        title: "Seed complete",
        description: data?.message || "Builders seeded successfully.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Seed failed",
        description: error?.message || "An error occurred during seeding.",
        variant: "destructive",
      });
    },
  });

  const completeTaskMutation = useMutation({
    mutationFn: async ({ taskId, notes }: { taskId: number; notes?: string }) => {
      await apiRequest('POST', `/api/admin/tasks/${taskId}/complete`, { notes });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/tasks'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/dashboard'] });
      toast({
        title: "Task completed",
        description: "The task has been marked as complete.",
      });
      setSelectedTask(null);
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to complete task. Please try again.",
        variant: "destructive",
      });
    },
  });

  const stats: DashboardStats = dashboardData?.stats || {};
  const recentActivity: ActivityLog[] = dashboardData?.recentActivity || [];
  const pendingTasks: AdminTask[] = dashboardData?.pendingTasks || [];

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'destructive';
      case 'high': return 'destructive';
      case 'medium': return 'default';
      case 'low': return 'secondary';
      default: return 'default';
    }
  };

  const formatEventType = (eventType: string) => {
    return (eventType || '').replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  return (
    <AdminRouteGuard>
      {dashboardLoading ? (
        <div className="flex items-center justify-center h-screen">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
        </div>
      ) : null}
      <div className="min-h-screen bg-gray-50 p-6" style={{ display: dashboardLoading ? 'none' : undefined }}>
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-gray-600 mt-2">Built In By For - Administrative Controls</p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-10">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
            <TabsTrigger value="tasks">Tasks</TabsTrigger>
            <TabsTrigger value="orders">Orders</TabsTrigger>
            <TabsTrigger value="builders">Builders</TabsTrigger>
            <TabsTrigger value="trust">Trust queue</TabsTrigger>
            <TabsTrigger value="activity">Activity</TabsTrigger>
            <TabsTrigger value="flags">Feature Flags</TabsTrigger>
            <TabsTrigger value="regression">Testing</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>

          <TabsContent value="trust" className="space-y-6">
            <div className="grid gap-6 lg:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Verification evidence</CardTitle>
                  <CardDescription>Private files and notes remain staff-only. Publish a verification state only after review.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {evidenceQueue.length === 0 ? <p className="text-sm text-muted-foreground">No evidence waiting for review.</p> : evidenceQueue.map((evidence: any) => (
                    <div key={evidence.id} className="rounded-md border p-3 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-medium text-sm">{evidence.businessName}</p>
                        <Badge>{String(evidence.evidenceType).replace(/^\w/, (letter: string) => letter.toUpperCase())}</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">{evidence.label}</p>
                      <div className="flex flex-wrap gap-2">
                        <a className="text-xs text-primary underline" href={evidence.fileUrl} target="_blank" rel="noreferrer">Open private file</a>
                        <Button size="sm" onClick={() => reviewEvidenceMutation.mutate({ id: evidence.id, status: 'reviewed' })}>Reviewed</Button>
                        <Button size="sm" variant="outline" onClick={() => reviewEvidenceMutation.mutate({ id: evidence.id, status: 'not_approved' })}>Not approved</Button>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>Order concerns</CardTitle>
                  <CardDescription>Human review only—do not promise refunds or alter an order automatically.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {disputeQueue.length === 0 ? <p className="text-sm text-muted-foreground">No concerns waiting for review.</p> : disputeQueue.map((dispute: any) => (
                    <div key={dispute.id} className="rounded-md border p-3 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-medium text-sm">{dispute.orderTitle}</p>
                        <Badge variant={dispute.status === 'resolved' ? 'secondary' : 'destructive'}>{String(dispute.status).replace(/_/g, " ")}</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground capitalize">{String(dispute.reason).replace(/_/g, " ")}</p>
                      <p className="text-sm">{dispute.details}</p>
                      <div className="flex flex-wrap gap-2">
                        <Button size="sm" variant="outline" onClick={() => updateDisputeMutation.mutate({ id: dispute.id, status: 'in_review' })}>Claim review</Button>
                        <Button size="sm" onClick={() => updateDisputeMutation.mutate({ id: dispute.id, status: 'resolved' })}>Resolve</Button>
                        {dispute.status === 'resolved' && <Button size="sm" variant="outline" onClick={() => updateDisputeMutation.mutate({ id: dispute.id, status: 'reopened' })}>Reopen</Button>}
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="overview" className="space-y-6">
            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Users</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.userRegistrations || 0}</div>
                  <p className="text-xs text-muted-foreground">Active user accounts</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Builders</CardTitle>
                  <Hammer className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.builderRegistrations || 0}</div>
                  <p className="text-xs text-muted-foreground">Registered builders</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Orders</CardTitle>
                  <ShoppingBag className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.ordersCreated || 0}</div>
                  <p className="text-xs text-muted-foreground">{stats.ordersCompleted || 0} completed</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Pending Tasks</CardTitle>
                  <AlertTriangle className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.pendingTasks || 0}</div>
                  <p className="text-xs text-muted-foreground">Require attention</p>
                </CardContent>
              </Card>
            </div>

            {/* Urgent Tasks & Recent Activity */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Urgent Tasks */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <ClipboardList className="h-5 w-5" />
                    Urgent Tasks
                  </CardTitle>
                  <CardDescription>Tasks that require immediate attention</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {pendingTasks
                      .filter(task => task.priority === 'urgent' || task.priority === 'high')
                      .slice(0, 5)
                      .map(task => (
                        <div key={task.id} className="flex items-start justify-between p-3 border rounded-lg">
                          <div className="flex-1">
                            <h4 className="font-medium text-sm">{task.title}</h4>
                            <p className="text-xs text-muted-foreground mt-1">{task.description}</p>
                            <Badge variant={getPriorityColor(task.priority)} className="mt-2">
                              {task.priority}
                            </Badge>
                          </div>
                          <Button 
                            size="sm" 
                            onClick={() => setSelectedTask(task)}
                            data-testid={`button-view-task-${task.id}`}
                          >
                            View
                          </Button>
                        </div>
                      ))}
                    {pendingTasks.filter(task => task.priority === 'urgent' || task.priority === 'high').length === 0 && (
                      <div className="text-center py-6 text-muted-foreground">
                        <CheckCircle className="h-8 w-8 mx-auto mb-2" />
                        <p>No urgent tasks at this time</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Recent Activity */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="h-5 w-5" />
                    Recent Activity
                  </CardTitle>
                  <CardDescription>Latest platform activities</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {recentActivity.slice(0, 8).map(activity => (
                      <div key={activity.id} className="flex items-start gap-3 p-2 border-l-2 border-gray-200 pl-4">
                        <div className="flex-1">
                          <p className="text-sm font-medium">{formatEventType(activity.eventType)}</p>
                          <p className="text-xs text-muted-foreground">
                            {activity.userId && `User: ${activity.userId.substring(0, 8)}`}
                            {activity.builderId && ` | Builder: ${activity.builderId}`}
                            {activity.orderId && ` | Order: ${activity.orderId.substring(0, 8)}`}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {new Date(activity.createdAt).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Marketplace Overview */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  Marketplace Overview
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center p-4 bg-gray-50 rounded-lg">
                    <div className="text-2xl font-bold">{stats.marketplaceListings || 0}</div>
                    <div className="text-sm text-muted-foreground">Active Listings</div>
                  </div>
                  <div className="text-center p-4 bg-gray-50 rounded-lg">
                    <div className="text-2xl font-bold">{stats.marketplaceSales || 0}</div>
                    <div className="text-sm text-muted-foreground">Completed Sales</div>
                  </div>
                  <div className="text-center p-4 bg-gray-50 rounded-lg">
                    <div className="text-2xl font-bold">{stats.activeUsers || 0}</div>
                    <div className="text-sm text-muted-foreground">Active Users</div>
                  </div>
                  <div className="text-center p-4 bg-gray-50 rounded-lg">
                    <div className="text-2xl font-bold">
                      {stats.ordersCompleted && stats.ordersCreated 
                        ? Math.round((stats.ordersCompleted / stats.ordersCreated) * 100)
                        : 0}%
                    </div>
                    <div className="text-sm text-muted-foreground">Completion Rate</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="analytics">
            <Card>
              <CardHeader>
                <CardTitle>Platform Analytics</CardTitle>
                <CardDescription>Detailed analytics and usage metrics</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <BarChart3 className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-medium mb-2">Advanced Analytics</h3>
                  <p className="text-muted-foreground mb-4">
                    Comprehensive analytics dashboard with detailed insights, user behavior tracking, and performance metrics.
                  </p>
                  <Button data-testid="button-view-analytics">View Detailed Analytics</Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="tasks">
            <Card>
              <CardHeader>
                <CardTitle>Task Management</CardTitle>
                <CardDescription>Pending tasks that require your attention</CardDescription>
              </CardHeader>
              <CardContent>
                {pendingTasks.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <CheckCircle className="h-10 w-10 mx-auto mb-3 text-green-400" />
                    <p>No pending tasks — you're all caught up!</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {pendingTasks.map(task => {
                      const action = getTaskAction(task);
                      const priorityColors: Record<string, string> = {
                        urgent: 'border-l-red-500',
                        high: 'border-l-orange-400',
                        medium: 'border-l-yellow-400',
                        low: 'border-l-blue-300',
                      };
                      const borderColor = priorityColors[task.priority] || 'border-l-gray-300';
                      return (
                        <div key={task.id} className={`border rounded-lg p-4 border-l-4 ${borderColor} bg-white`}>
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex-1 min-w-0">
                              <h4 className="font-semibold text-gray-900">{task.title}</h4>
                              <p className="text-sm text-muted-foreground mt-1 leading-relaxed">{task.description}</p>
                              <div className="flex items-center gap-2 mt-2 flex-wrap">
                                <Badge variant={getPriorityColor(task.priority)} className="capitalize">
                                  {task.priority}
                                </Badge>
                                <Badge variant="outline" className="capitalize">
                                  {(task.taskType || '').replace(/_/g, ' ')}
                                </Badge>
                                {task.builderId && (
                                  <span className="text-xs text-muted-foreground">Builder #{task.builderId}</span>
                                )}
                                {task.orderId && (
                                  <span className="text-xs text-muted-foreground">Order {task.orderId}</span>
                                )}
                              </div>
                            </div>
                            <div className="flex flex-col gap-2 items-end shrink-0">
                              {action && (
                                <Button
                                  size="sm"
                                  onClick={() => navigate(action.href)}
                                  data-testid={`button-action-task-${task.id}`}
                                >
                                  {action.label}
                                  <ArrowRight className="ml-1 h-3 w-3" />
                                </Button>
                              )}
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => completeTaskMutation.mutate({ taskId: task.id })}
                                disabled={completeTaskMutation.isPending}
                                data-testid={`button-complete-task-${task.id}`}
                              >
                                {completeTaskMutation.isPending ? "Completing..." : "Mark Done"}
                              </Button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="activity">
            <Card>
              <CardHeader>
                <CardTitle>Site Activity</CardTitle>
                <CardDescription>Real-time site activity and user events</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {recentActivity.map(activity => (
                    <div key={activity.id} className="flex items-start justify-between p-3 border rounded-lg">
                      <div className="flex-1">
                        <h4 className="font-medium text-sm">{formatEventType(activity.eventType)}</h4>
                        <p className="text-xs text-muted-foreground mt-1">
                          {activity.userId && `User: ${activity.userId}`}
                          {activity.builderId && ` | Builder ID: ${activity.builderId}`}
                          {activity.orderId && ` | Order: ${activity.orderId}`}
                        </p>
                        {activity.metadata && (
                          <div className="text-xs text-muted-foreground mt-1">
                            {Object.entries(activity.metadata).map(([key, value]) => (
                              <span key={key} className="mr-3">
                                {key}: {String(value)}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {new Date(activity.createdAt).toLocaleString()}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="flags">
            <Card>
              <CardHeader>
                <CardTitle>Feature Flags</CardTitle>
                <CardDescription>Manage feature toggles and system configuration</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <Flag className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-medium mb-2">Feature Flag Management</h3>
                  <p className="text-muted-foreground mb-4">
                    Control platform features and system behavior through feature flags and configuration settings.
                  </p>
                  <Button data-testid="button-manage-flags">Manage Feature Flags</Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="builders">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Hammer className="h-5 w-5" />
                  Builder Management
                </CardTitle>
                <CardDescription>
                  Comprehensive builder management with table view showing verification status, contact details, and admin controls
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <Hammer className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-medium mb-2">Builder Management Interface</h3>
                  <p className="text-muted-foreground mb-4">
                    Full builder management interface with table view, verification controls, and administrative functions including adding unverified builders and disabling builders from search results.
                  </p>
                  <a 
                    href="/admin/builders" 
                    className="inline-flex items-center px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors"
                    data-testid="link-builder-management"
                  >
                    Open Builder Management
                  </a>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="regression">
            <Card>
              <CardHeader>
                <CardTitle>Regression Testing</CardTitle>
                <CardDescription>Run comprehensive system tests to verify platform functionality</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <TestTube className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-medium mb-2">System Testing</h3>
                  <p className="text-muted-foreground mb-4">
                    Execute automated regression tests to verify all platform features are working correctly.
                  </p>
                  <a 
                    href="/admin/regression-testing" 
                    className="inline-flex items-center px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors"
                    data-testid="link-regression-testing"
                  >
                    Open Testing Console
                  </a>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Orders + Commission Export */}
          <TabsContent value="orders" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between flex-wrap gap-3">
                  <div>
                    <CardTitle className="flex items-center gap-2"><Package className="h-5 w-5" /> All Orders</CardTitle>
                    <CardDescription>View all platform orders and export commission data</CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => window.open('/api/admin/export?format=json', '_blank')}
                    >
                      <Download className="h-4 w-4 mr-2" /> Export JSON
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => {
                        const a = document.createElement('a');
                        a.href = '/api/admin/export?format=csv';
                        a.download = 'commissions.csv';
                        a.click();
                      }}
                    >
                      <Download className="h-4 w-4 mr-2" /> Export CSV
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <AdminOrderList />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="settings">
            <div className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Database: Seed Builder Data</CardTitle>
                  <CardDescription>Import all builders, Ethan network contacts, and building locations from the master dataset. Safe to run multiple times — existing records are updated, new ones are inserted.</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-4">
                    <Button
                      onClick={() => seedBuildersMutation.mutate()}
                      disabled={seedBuildersMutation.isPending}
                      data-testid="button-seed-builders"
                    >
                      {seedBuildersMutation.isPending ? "Seeding..." : "Run Builder Seed"}
                    </Button>
                    {seedBuildersMutation.isSuccess && (
                      <span className="text-sm text-green-600">{(seedBuildersMutation.data as any)?.message}</span>
                    )}
                    {seedBuildersMutation.isError && (
                      <span className="text-sm text-red-600">Seed failed — check console for details.</span>
                    )}
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>System Settings</CardTitle>
                  <CardDescription>Administrative settings and configuration</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8">
                    <Settings className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
                    <h3 className="text-lg font-medium mb-2">Admin Settings</h3>
                    <p className="text-muted-foreground mb-4">
                      Configure administrative settings, manage admin accounts, and system preferences.
                    </p>
                    <Button data-testid="button-system-settings">Access Settings</Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>

        {/* Task Detail Modal */}
        {selectedTask && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg p-6 max-w-lg w-full">
              <h3 className="text-lg font-medium mb-4">{selectedTask.title}</h3>
              <p className="text-sm text-muted-foreground mb-4">{selectedTask.description}</p>
              
              <div className="flex items-center gap-2 mb-4">
                <Badge variant={getPriorityColor(selectedTask.priority)}>
                  {selectedTask.priority}
                </Badge>
                <Badge variant="outline">
                  {(selectedTask.taskType || '').replace(/_/g, ' ')}
                </Badge>
              </div>

              <div className="flex justify-end gap-2">
                <Button 
                  variant="outline" 
                  onClick={() => setSelectedTask(null)}
                  data-testid="button-cancel-task"
                >
                  Close
                </Button>
                <Button 
                  onClick={() => completeTaskMutation.mutate({ taskId: selectedTask.id })}
                  disabled={completeTaskMutation.isPending}
                  data-testid="button-complete-selected-task"
                >
                  {completeTaskMutation.isPending ? "Completing..." : "Mark Complete"}
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
    </AdminRouteGuard>
  );
}