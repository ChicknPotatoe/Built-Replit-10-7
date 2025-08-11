import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Building2, 
  MapPin,
  Clock,
  DollarSign,
  Users,
  Search,
  Plus,
  Calendar,
  Wrench,
  CheckCircle2,
  AlertTriangle,
  Star,
  TrendingUp,
  Package
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { MakerspaceSearch } from '@/components/makerspace/makerspace-search';

interface BuilderMakerspace {
  id: number;
  makerspaceId: number;
  membershipType: string;
  membershipStatus: string;
  memberSince: string;
  membershipExpiry?: string;
  customHourlyRate?: number;
  accessLevel: string;
  has24_7Access: boolean;
  hasStorageAccess: boolean;
  certifications: string[];
  makerspace: {
    id: number;
    facilityName: string;
    city: string;
    state: string;
    address?: string;
    spaceSqFt?: number;
    woodworkingFocus: string;
    cncAvailable: boolean;
    access24_7: boolean;
  };
}

interface ProjectUsage {
  id: number;
  projectId: string;
  projectType: string;
  makerspaceId: number;
  estimatedHours: number;
  actualHours?: number;
  totalCost: number;
  status: string;
  makerspace: {
    facilityName: string;
  };
}

export default function BuilderMakerspaces() {
  const [activeTab, setActiveTab] = useState('memberships');
  const [showSearch, setShowSearch] = useState(false);

  const { data: memberships = [], isLoading: membershipsLoading } = useQuery<BuilderMakerspace[]>({
    queryKey: ['/api/builder/makerspaces'],
  });

  const { data: projectUsages = [], isLoading: usagesLoading } = useQuery<ProjectUsage[]>({
    queryKey: ['/api/builder/makerspace-usages'],
  });

  const { data: analytics } = useQuery({
    queryKey: ['/api/builder/makerspace-analytics'],
  });

  const getMembershipStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'suspended': return 'bg-red-100 text-red-800';
      case 'inactive': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getAccessLevelColor = (level: string) => {
    switch (level) {
      case 'premium': return 'bg-purple-100 text-purple-800';
      case 'full': return 'bg-blue-100 text-blue-800';
      case 'basic': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getWoodworkingFocusColor = (focus: string) => {
    switch (focus) {
      case 'very_high': return 'bg-green-100 text-green-800';
      case 'high': return 'bg-blue-100 text-blue-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (showSearch) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
        <div className="mb-6">
          <Button
            variant="outline"
            onClick={() => setShowSearch(false)}
            className="mb-4"
          >
            ← Back to My Makerspaces
          </Button>
        </div>
        <MakerspaceSearch 
          showJoinOptions={true}
          builderView={true}
          onMakerspaceSelect={(makerspace) => {
            // Handle makerspace selection for projects
            console.log('Selected makerspace:', makerspace);
            setShowSearch(false);
          }}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              My Makerspaces
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Manage your makerspace memberships and track project usage
            </p>
          </div>
          
          <Button
            onClick={() => setShowSearch(true)}
            className="flex items-center gap-2"
          >
            <Search className="w-4 h-4" />
            Find Makerspaces
          </Button>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4 text-center">
              <div className="flex justify-center mb-2">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Building2 className="w-5 h-5 text-blue-600" />
                </div>
              </div>
              <div className="text-2xl font-bold">{memberships.length}</div>
              <p className="text-sm text-muted-foreground">Active Memberships</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4 text-center">
              <div className="flex justify-center mb-2">
                <div className="p-2 bg-green-100 rounded-lg">
                  <Wrench className="w-5 h-5 text-green-600" />
                </div>
              </div>
              <div className="text-2xl font-bold">{projectUsages.length}</div>
              <p className="text-sm text-muted-foreground">Projects Completed</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4 text-center">
              <div className="flex justify-center mb-2">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <Clock className="w-5 h-5 text-purple-600" />
                </div>
              </div>
              <div className="text-2xl font-bold">
                {projectUsages.reduce((sum, usage) => sum + (usage.actualHours || usage.estimatedHours), 0)}h
              </div>
              <p className="text-sm text-muted-foreground">Total Hours</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4 text-center">
              <div className="flex justify-center mb-2">
                <div className="p-2 bg-orange-100 rounded-lg">
                  <DollarSign className="w-5 h-5 text-orange-600" />
                </div>
              </div>
              <div className="text-2xl font-bold">
                ${projectUsages.reduce((sum, usage) => sum + usage.totalCost, 0).toLocaleString()}
              </div>
              <p className="text-sm text-muted-foreground">Total Spent</p>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="memberships">Memberships</TabsTrigger>
            <TabsTrigger value="project-usage">Project Usage</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

          <TabsContent value="memberships" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>My Makerspace Memberships</CardTitle>
              </CardHeader>
              <CardContent>
                {membershipsLoading ? (
                  <div className="flex items-center justify-center p-8">
                    <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
                  </div>
                ) : memberships.length === 0 ? (
                  <div className="text-center p-8">
                    <Building2 className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-medium mb-2">No makerspace memberships</h3>
                    <p className="text-muted-foreground mb-4">
                      Join makerspaces to access professional woodworking facilities for your projects
                    </p>
                    <Button onClick={() => setShowSearch(true)}>
                      <Plus className="w-4 h-4 mr-2" />
                      Find Makerspaces
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {memberships.map((membership) => (
                      <Card key={membership.id}>
                        <CardContent className="p-6">
                          <div className="flex items-start justify-between mb-4">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <h3 className="text-lg font-semibold">{membership.makerspace.facilityName}</h3>
                                <Badge className={getMembershipStatusColor(membership.membershipStatus)}>
                                  {membership.membershipStatus}
                                </Badge>
                                <Badge className={getAccessLevelColor(membership.accessLevel)}>
                                  {membership.accessLevel} access
                                </Badge>
                              </div>
                              
                              <div className="flex items-center gap-4 text-sm text-muted-foreground mb-3">
                                <div className="flex items-center gap-1">
                                  <MapPin className="w-3 h-3" />
                                  {membership.makerspace.city}, {membership.makerspace.state}
                                </div>
                                <div className="flex items-center gap-1">
                                  <Calendar className="w-3 h-3" />
                                  Member since {new Date(membership.memberSince).toLocaleDateString()}
                                </div>
                                {membership.makerspace.spaceSqFt && (
                                  <div className="flex items-center gap-1">
                                    <Building2 className="w-3 h-3" />
                                    {membership.makerspace.spaceSqFt.toLocaleString()} sq ft
                                  </div>
                                )}
                              </div>

                              <div className="flex flex-wrap gap-2 mb-4">
                                <Badge className={getWoodworkingFocusColor(membership.makerspace.woodworkingFocus)}>
                                  {membership.makerspace.woodworkingFocus.replace('_', ' ')} woodworking focus
                                </Badge>
                                {membership.makerspace.cncAvailable && (
                                  <Badge variant="outline">CNC Available</Badge>
                                )}
                                {membership.has24_7Access && (
                                  <Badge variant="outline">24/7 Access</Badge>
                                )}
                                {membership.hasStorageAccess && (
                                  <Badge variant="outline">Storage Access</Badge>
                                )}
                              </div>
                            </div>

                            <div className="text-right">
                              {membership.customHourlyRate && (
                                <div className="text-lg font-semibold">
                                  ${membership.customHourlyRate}/hr
                                </div>
                              )}
                              <div className="text-sm text-muted-foreground">
                                {membership.membershipType} Member
                              </div>
                            </div>
                          </div>

                          {/* Certifications */}
                          {membership.certifications && membership.certifications.length > 0 && (
                            <div className="mb-4">
                              <h4 className="text-sm font-medium mb-2">Certifications:</h4>
                              <div className="flex flex-wrap gap-1">
                                {membership.certifications.map((cert, index) => (
                                  <Badge key={index} variant="secondary" className="text-xs">
                                    <CheckCircle2 className="w-3 h-3 mr-1" />
                                    {cert.replace('_', ' ')}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Membership Expiry Warning */}
                          {membership.membershipExpiry && (
                            <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                              <div className="flex items-center gap-2 text-sm">
                                <AlertTriangle className="w-4 h-4 text-yellow-600" />
                                <span>
                                  Membership expires on {new Date(membership.membershipExpiry).toLocaleDateString()}
                                </span>
                              </div>
                            </div>
                          )}

                          <div className="flex items-center justify-between pt-4 border-t">
                            <div className="flex items-center gap-4 text-sm">
                              <span className="font-medium">Membership ID: {membership.id}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Button variant="outline" size="sm">
                                View Details
                              </Button>
                              <Button size="sm">
                                Use for Project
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
          </TabsContent>

          <TabsContent value="project-usage" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Project Usage History</CardTitle>
                <p className="text-muted-foreground">
                  Track how you've used makerspaces for your furniture projects
                </p>
              </CardHeader>
              <CardContent>
                {usagesLoading ? (
                  <div className="flex items-center justify-center p-8">
                    <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
                  </div>
                ) : projectUsages.length === 0 ? (
                  <div className="text-center p-8">
                    <Wrench className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-medium mb-2">No project usage yet</h3>
                    <p className="text-muted-foreground">
                      Start using makerspaces for your projects to track usage and costs
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {projectUsages.map((usage) => (
                      <Card key={usage.id}>
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <h3 className="font-medium mb-1">
                                Project #{usage.projectId} at {usage.makerspace.facilityName}
                              </h3>
                              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                                <span>{usage.projectType.replace('_', ' ')}</span>
                                <span>{usage.estimatedHours}h estimated</span>
                                {usage.actualHours && (
                                  <span>{usage.actualHours}h actual</span>
                                )}
                                <Badge variant="outline">{usage.status}</Badge>
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="font-semibold">${usage.totalCost.toLocaleString()}</div>
                              <div className="text-sm text-muted-foreground">Total Cost</div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="analytics" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Usage Analytics</CardTitle>
                <p className="text-muted-foreground">
                  Insights into your makerspace usage patterns and costs
                </p>
              </CardHeader>
              <CardContent>
                <div className="text-center p-8">
                  <TrendingUp className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium mb-2">Analytics Coming Soon</h3>
                  <p className="text-muted-foreground">
                    Detailed analytics will be available once you have more usage data
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}