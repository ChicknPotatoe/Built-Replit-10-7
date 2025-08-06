import React, { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  Settings, 
  Shield, 
  Users, 
  Activity, 
  LogOut, 
  Plus,
  Trash2,
  Eye,
  EyeOff,
  Lock
} from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { AdminAccount, FeatureFlag, AdminActivityLog } from "@shared/schema";

interface AdminUser {
  id: number;
  email: string;
  name: string;
  role: string;
}

export default function AdminDashboard() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [currentUser, setCurrentUser] = useState<AdminUser | null>(null);

  // Check authentication and get current admin user
  const { data: adminUser, isLoading: userLoading } = useQuery({
    queryKey: ["/api/admin/me"],
    retry: false,
  });

  useEffect(() => {
    if (!userLoading && !adminUser) {
      setLocation("/admin/login");
    } else if (adminUser) {
      setCurrentUser(adminUser);
    }
  }, [adminUser, userLoading, setLocation]);

  // Get feature flags
  const { data: featureFlags, isLoading: flagsLoading } = useQuery({
    queryKey: ["/api/admin/feature-flags"],
    enabled: !!adminUser,
  });

  // Get admin accounts (for super admins)
  const { data: adminAccounts, isLoading: accountsLoading } = useQuery({
    queryKey: ["/api/admin/accounts"],
    enabled: !!adminUser && adminUser.role === 'super_admin',
  });

  // Get activity log
  const { data: activityLog, isLoading: activityLoading } = useQuery({
    queryKey: ["/api/admin/activity"],
    enabled: !!adminUser,
  });

  // Logout mutation
  const logoutMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/admin/logout");
    },
    onSuccess: () => {
      toast({
        title: "Logged Out",
        description: "You have been logged out successfully",
      });
      setLocation("/admin/login");
    },
    onError: () => {
      // Force logout even if API call fails
      setLocation("/admin/login");
    },
  });

  // Update feature flag mutation
  const updateFeatureFlagMutation = useMutation({
    mutationFn: async ({ id, enabled, configData }: { id: number; enabled: boolean; configData?: any }) => {
      const response = await apiRequest("PATCH", `/api/admin/feature-flags/${id}`, {
        enabled,
        configData,
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/feature-flags"] });
      toast({
        title: "Feature Flag Updated",
        description: "The feature flag has been updated successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Update Failed",
        description: error.message || "Failed to update feature flag",
        variant: "destructive",
      });
    },
  });

  // Delete admin mutation
  const deleteAdminMutation = useMutation({
    mutationFn: async (adminId: number) => {
      await apiRequest("DELETE", `/api/admin/accounts/${adminId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/accounts"] });
      toast({
        title: "Admin Deleted",
        description: "The admin account has been deleted successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Delete Failed",
        description: error.message || "Failed to delete admin account",
        variant: "destructive",
      });
    },
  });

  const handleFeatureFlagToggle = (flag: FeatureFlag) => {
    updateFeatureFlagMutation.mutate({
      id: flag.id,
      enabled: !flag.enabled,
      configData: flag.configData,
    });
  };

  const handleDeleteAdmin = (adminId: number) => {
    if (confirm("Are you sure you want to delete this admin account? This action cannot be undone.")) {
      deleteAdminMutation.mutate(adminId);
    }
  };

  if (userLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!currentUser) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="bg-amber-100 dark:bg-amber-900 p-2 rounded-lg">
              <Shield className="w-6 h-6 text-amber-600 dark:text-amber-400" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900 dark:text-white font-['Playfair_Display']">
                Admin Dashboard
              </h1>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Built In By For • Administrative Controls
              </p>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="text-right">
              <p className="text-sm font-medium text-gray-900 dark:text-white">{currentUser.name}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">{currentUser.role}</p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => logoutMutation.mutate()}
              disabled={logoutMutation.isPending}
              data-testid="button-admin-logout"
            >
              <LogOut className="w-4 h-4 mr-2" />
              {logoutMutation.isPending ? "Logging out..." : "Logout"}
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <Tabs defaultValue="feature-flags" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="feature-flags">Feature Flags</TabsTrigger>
            {currentUser.role === 'super_admin' && (
              <TabsTrigger value="admin-accounts">Admin Accounts</TabsTrigger>
            )}
            <TabsTrigger value="activity">Activity Log</TabsTrigger>
          </TabsList>

          {/* Feature Flags Tab */}
          <TabsContent value="feature-flags" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Settings className="w-5 h-5" />
                  <span>Feature Flags</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {flagsLoading ? (
                  <div className="text-center py-8">
                    <div className="animate-spin w-6 h-6 border-4 border-primary border-t-transparent rounded-full mx-auto" />
                  </div>
                ) : (
                  <div className="space-y-4">
                    {featureFlags?.map((flag: FeatureFlag) => (
                      <div key={flag.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3">
                            <h3 className="font-medium text-gray-900 dark:text-white">{flag.name}</h3>
                            <Badge variant={flag.enabled ? "default" : "secondary"}>
                              {flag.enabled ? "Enabled" : "Disabled"}
                            </Badge>
                          </div>
                          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                            {flag.description}
                          </p>
                          <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                            Key: {flag.key}
                          </p>
                        </div>
                        <Switch
                          checked={flag.enabled}
                          onCheckedChange={() => handleFeatureFlagToggle(flag)}
                          disabled={updateFeatureFlagMutation.isPending}
                          data-testid={`switch-${flag.key}`}
                        />
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Admin Accounts Tab (Super Admin Only) */}
          {currentUser.role === 'super_admin' && (
            <TabsContent value="admin-accounts" className="mt-6">
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center space-x-2">
                      <Users className="w-5 h-5" />
                      <span>Admin Accounts</span>
                    </CardTitle>
                    <Button size="sm" data-testid="button-create-admin">
                      <Plus className="w-4 h-4 mr-2" />
                      Create Admin
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  {accountsLoading ? (
                    <div className="text-center py-8">
                      <div className="animate-spin w-6 h-6 border-4 border-primary border-t-transparent rounded-full mx-auto" />
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {adminAccounts?.map((admin: AdminAccount) => (
                        <div key={admin.id} className="flex items-center justify-between p-4 border rounded-lg">
                          <div className="flex-1">
                            <div className="flex items-center space-x-3">
                              <h3 className="font-medium text-gray-900 dark:text-white">{admin.name}</h3>
                              <Badge variant={admin.isActive ? "default" : "secondary"}>
                                {admin.isActive ? "Active" : "Inactive"}
                              </Badge>
                              <Badge variant="outline">{admin.role}</Badge>
                            </div>
                            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                              {admin.email}
                            </p>
                            <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                              Last login: {admin.lastLoginAt ? new Date(admin.lastLoginAt).toLocaleDateString() : 'Never'}
                            </p>
                          </div>
                          {admin.id !== currentUser.id && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleDeleteAdmin(admin.id)}
                              disabled={deleteAdminMutation.isPending}
                              data-testid={`button-delete-admin-${admin.id}`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          )}

          {/* Activity Log Tab */}
          <TabsContent value="activity" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Activity className="w-5 h-5" />
                  <span>Activity Log</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {activityLoading ? (
                  <div className="text-center py-8">
                    <div className="animate-spin w-6 h-6 border-4 border-primary border-t-transparent rounded-full mx-auto" />
                  </div>
                ) : (
                  <div className="space-y-3">
                    {activityLog?.map((activity: any) => (
                      <div key={activity.id} className="flex items-center justify-between p-3 border rounded-lg text-sm">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2">
                            <span className="font-medium text-gray-900 dark:text-white">
                              {activity.adminName}
                            </span>
                            <span className="text-gray-500 dark:text-gray-400">•</span>
                            <span className="text-gray-600 dark:text-gray-300">{activity.action}</span>
                            {activity.targetType && (
                              <>
                                <span className="text-gray-500 dark:text-gray-400">•</span>
                                <span className="text-gray-500 dark:text-gray-400">
                                  {activity.targetType}: {activity.targetId}
                                </span>
                              </>
                            )}
                          </div>
                          <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                            {new Date(activity.createdAt).toLocaleString()} • IP: {activity.ipAddress}
                          </p>
                        </div>
                      </div>
                    ))}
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