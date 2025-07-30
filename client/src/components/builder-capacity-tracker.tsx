import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Calendar, Clock, TrendingUp, AlertTriangle } from "lucide-react";

interface ProjectSlot {
  id: string;
  title: string;
  customerName: string;
  startDate: Date;
  estimatedEndDate: Date;
  status: 'upcoming' | 'in_progress' | 'finishing';
  priority: 'low' | 'medium' | 'high';
}

interface BuilderCapacityTrackerProps {
  builderId: string;
  builderName: string;
  maxConcurrentProjects: number;
  currentProjects: ProjectSlot[];
  upcomingProjects: ProjectSlot[];
  averageProjectDays: number;
  nextAvailableDate: Date;
}

export function BuilderCapacityTracker({
  builderId,
  builderName,
  maxConcurrentProjects,
  currentProjects,
  upcomingProjects,
  averageProjectDays,
  nextAvailableDate
}: BuilderCapacityTrackerProps) {
  const utilizationRate = (currentProjects.length / maxConcurrentProjects) * 100;
  const totalQueueLength = currentProjects.length + upcomingProjects.length;
  const estimatedWaitDays = Math.ceil((upcomingProjects.length * averageProjectDays) / maxConcurrentProjects);

  const getStatusColor = (status: ProjectSlot['status']) => {
    switch (status) {
      case 'upcoming': return 'bg-blue-100 text-blue-800';
      case 'in_progress': return 'bg-yellow-100 text-yellow-800';
      case 'finishing': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority: ProjectSlot['priority']) => {
    switch (priority) {
      case 'high': return 'border-l-red-500';
      case 'medium': return 'border-l-yellow-500';
      case 'low': return 'border-l-green-500';
      default: return 'border-l-gray-300';
    }
  };

  const getCapacityStatus = () => {
    if (utilizationRate >= 100) return { text: 'At Capacity', color: 'text-red-600', icon: AlertTriangle };
    if (utilizationRate >= 80) return { text: 'Nearly Full', color: 'text-yellow-600', icon: Clock };
    return { text: 'Available', color: 'text-green-600', icon: TrendingUp };
  };

  const capacityStatus = getCapacityStatus();
  const StatusIcon = capacityStatus.icon;

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="font-display text-xl text-neutral flex items-center justify-between">
          <span>{builderName} - Capacity Overview</span>
          <div className="flex items-center gap-2">
            <StatusIcon className={`h-5 w-5 ${capacityStatus.color}`} />
            <span className={`font-body text-sm ${capacityStatus.color}`}>
              {capacityStatus.text}
            </span>
          </div>
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Capacity Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="bg-primary/5 border-primary/20">
            <CardContent className="p-4 text-center">
              <div className="font-display text-2xl text-primary">{currentProjects.length}</div>
              <div className="font-body text-sm text-neutral-light">Active Projects</div>
              <div className="font-body text-xs text-neutral-light">of {maxConcurrentProjects} max</div>
            </CardContent>
          </Card>
          
          <Card className="bg-blue-50 border-blue-200">
            <CardContent className="p-4 text-center">
              <div className="font-display text-2xl text-blue-900">{upcomingProjects.length}</div>
              <div className="font-body text-sm text-blue-700">In Queue</div>
              <div className="font-body text-xs text-blue-600">~{estimatedWaitDays} day wait</div>
            </CardContent>
          </Card>
          
          <Card className="bg-green-50 border-green-200">
            <CardContent className="p-4 text-center">
              <Calendar className="h-8 w-8 text-green-600 mx-auto mb-2" />
              <div className="font-body text-sm text-green-700">Next Available</div>
              <div className="font-body text-xs text-green-600">
                {nextAvailableDate.toLocaleDateString()}
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-stone-50 border-stone-200">
            <CardContent className="p-4 text-center">
              <div className="font-display text-2xl text-stone-900">{averageProjectDays}</div>
              <div className="font-body text-sm text-stone-700">Avg Project Days</div>
              <div className="font-body text-xs text-stone-600">based on history</div>
            </CardContent>
          </Card>
        </div>

        {/* Utilization Progress */}
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="font-body font-medium text-neutral">Current Utilization</span>
            <span className="font-body text-sm text-neutral-light">{Math.round(utilizationRate)}%</span>
          </div>
          <Progress 
            value={utilizationRate} 
            className={`h-3 ${utilizationRate >= 100 ? '[&>div]:bg-red-500' : utilizationRate >= 80 ? '[&>div]:bg-yellow-500' : '[&>div]:bg-green-500'}`}
          />
        </div>

        {/* Current Projects */}
        {currentProjects.length > 0 && (
          <div className="space-y-3">
            <h4 className="font-body font-semibold text-neutral">Active Projects</h4>
            <div className="space-y-2">
              {currentProjects.map((project) => (
                <Card key={project.id} className={`border-l-4 ${getPriorityColor(project.priority)}`}>
                  <CardContent className="p-3">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h5 className="font-body font-medium text-neutral text-sm">{project.title}</h5>
                          <Badge className={getStatusColor(project.status)} variant="secondary">
                            {project.status.replace('_', ' ')}
                          </Badge>
                        </div>
                        <p className="font-body text-xs text-neutral-light">
                          {project.customerName} • Started {project.startDate.toLocaleDateString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <div className="font-body text-xs text-neutral-light">
                          Est. completion
                        </div>
                        <div className="font-body text-sm text-neutral">
                          {project.estimatedEndDate.toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Upcoming Projects */}
        {upcomingProjects.length > 0 && (
          <div className="space-y-3">
            <h4 className="font-body font-semibold text-neutral">Project Queue</h4>
            <div className="space-y-2">
              {upcomingProjects.slice(0, 5).map((project, index) => (
                <Card key={project.id} className={`border-l-4 ${getPriorityColor(project.priority)} bg-gray-50`}>
                  <CardContent className="p-3">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-body text-xs text-neutral-light">#{index + 1}</span>
                          <h5 className="font-body font-medium text-neutral text-sm">{project.title}</h5>
                          <Badge variant="outline" className="text-xs">
                            {project.priority} priority
                          </Badge>
                        </div>
                        <p className="font-body text-xs text-neutral-light">
                          {project.customerName}
                        </p>
                      </div>
                      <div className="text-right">
                        <div className="font-body text-xs text-neutral-light">
                          Est. start
                        </div>
                        <div className="font-body text-sm text-neutral">
                          {project.startDate.toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
              
              {upcomingProjects.length > 5 && (
                <Card className="bg-stone-50 border-stone-200">
                  <CardContent className="p-3 text-center">
                    <p className="font-body text-sm text-neutral-light">
                      + {upcomingProjects.length - 5} more projects in queue
                    </p>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        )}

        {/* Recommendations */}
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="p-4">
            <h4 className="font-body font-semibold text-blue-900 mb-2">Capacity Insights</h4>
            <div className="space-y-2 text-sm text-blue-800">
              {utilizationRate >= 100 && (
                <p>• Consider declining new projects or extending timelines</p>
              )}
              {utilizationRate >= 80 && utilizationRate < 100 && (
                <p>• Operating at high capacity - monitor quality and deadlines closely</p>
              )}
              {utilizationRate < 50 && (
                <p>• Good availability for new projects - consider marketing efforts</p>
              )}
              {estimatedWaitDays > 60 && (
                <p>• Long queue may discourage new customers - consider raising prices</p>
              )}
              {averageProjectDays > 30 && (
                <p>• Complex projects taking longer - consider milestone-based pricing</p>
              )}
            </div>
          </CardContent>
        </Card>
      </CardContent>
    </Card>
  );
}