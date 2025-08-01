import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Calendar, Users, MapPin, Camera, MessageCircle, Clock, DollarSign, Palette, Ruler, CheckCircle, AlertCircle, Plus, Image, FileText } from "lucide-react";

export default function ProjectPlannerMockup() {
  const [activeTab, setActiveTab] = useState("timeline");
  const [selectedPhase, setSelectedPhase] = useState("design");

  // Mock data for demonstration
  const projectData = {
    title: "Custom Dining Room Set",
    progress: 45,
    budget: { used: 3200, total: 7500 },
    timeline: [
      { phase: "consultation", name: "Initial Consultation", status: "completed", date: "Jan 15", duration: "2 weeks" },
      { phase: "design", name: "Design & Planning", status: "active", date: "Jan 29", duration: "3 weeks" },
      { phase: "materials", name: "Material Selection", status: "pending", date: "Feb 19", duration: "1 week" },
      { phase: "build", name: "Building Process", status: "pending", date: "Feb 26", duration: "6 weeks" },
      { phase: "delivery", name: "Delivery & Setup", status: "pending", date: "Apr 9", duration: "1 week" }
    ],
    collaborators: [
      { name: "Sarah Johnson", role: "Customer", avatar: "/api/placeholder/32/32", online: true },
      { name: "Mike Johnson", role: "Customer", avatar: "/api/placeholder/32/32", online: false },
      { name: "David Martinez", role: "Builder", avatar: "/api/placeholder/32/32", online: true },
      { name: "Lisa Chen", role: "Designer", avatar: "/api/placeholder/32/32", online: true }
    ],
    decisions: [
      { item: "Wood Type", options: ["Walnut", "Oak", "Cherry"], votes: { "Walnut": 2, "Oak": 1, "Cherry": 1 } as Record<string, number>, decided: false },
      { item: "Table Shape", options: ["Rectangular", "Round", "Oval"], votes: { "Rectangular": 3, "Round": 1 } as Record<string, number>, decided: true }
    ]
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white font-['Playfair_Display']">
                {projectData.title}
              </h1>
              <p className="text-sm text-gray-500 dark:text-gray-400">Project #12034 • Started Jan 15, 2025</p>
            </div>
          </div>
          
          {/* Collaborators */}
          <div className="flex items-center space-x-4">
            <div className="flex -space-x-2">
              {projectData.collaborators.map((collaborator, index) => (
                <div key={index} className="relative">
                  <Avatar className="border-2 border-white dark:border-gray-800 w-8 h-8">
                    <AvatarImage src={collaborator.avatar} />
                    <AvatarFallback className="text-xs">{collaborator.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                  </Avatar>
                  {collaborator.online && (
                    <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-400 border-2 border-white dark:border-gray-800 rounded-full"></div>
                  )}
                </div>
              ))}
            </div>
            <Button size="sm" variant="outline">
              <Users className="w-4 h-4 mr-2" />
              Invite
            </Button>
            <Button size="sm">
              <MessageCircle className="w-4 h-4 mr-2" />
              Chat
            </Button>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-3">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Project Progress</span>
            <span className="text-sm text-gray-500 dark:text-gray-400">{projectData.progress}% Complete</span>
          </div>
          <Progress value={projectData.progress} className="h-2" />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="timeline">Timeline</TabsTrigger>
            <TabsTrigger value="design">Design Board</TabsTrigger>
            <TabsTrigger value="decisions">Decisions</TabsTrigger>
            <TabsTrigger value="budget">Budget</TabsTrigger>
            <TabsTrigger value="documents">Documents</TabsTrigger>
          </TabsList>

          {/* Timeline Tab */}
          <TabsContent value="timeline" className="mt-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Timeline */}
              <div className="lg:col-span-2">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <Clock className="w-5 h-5 mr-2" />
                      Project Timeline
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {projectData.timeline.map((phase, index) => (
                        <div 
                          key={phase.phase}
                          className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                            selectedPhase === phase.phase 
                              ? 'border-amber-500 bg-amber-50 dark:bg-amber-950' 
                              : 'border-gray-200 dark:border-gray-700 hover:border-gray-300'
                          }`}
                          onClick={() => setSelectedPhase(phase.phase)}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                              {phase.status === 'completed' && <CheckCircle className="w-5 h-5 text-green-500" />}
                              {phase.status === 'active' && <Clock className="w-5 h-5 text-amber-500" />}
                              {phase.status === 'pending' && <AlertCircle className="w-5 h-5 text-gray-400" />}
                              <div>
                                <h3 className="font-medium text-gray-900 dark:text-white">{phase.name}</h3>
                                <p className="text-sm text-gray-500">{phase.date} • {phase.duration}</p>
                              </div>
                            </div>
                            <Badge variant={
                              phase.status === 'completed' ? 'default' : 
                              phase.status === 'active' ? 'secondary' : 'outline'
                            }>
                              {phase.status}
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Phase Details */}
              <div>
                <Card>
                  <CardHeader>
                    <CardTitle>Design & Planning</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div>
                        <h4 className="font-medium mb-2">Tasks</h4>
                        <div className="space-y-2">
                          <div className="flex items-center space-x-2">
                            <CheckCircle className="w-4 h-4 text-green-500" />
                            <span className="text-sm">Initial measurements</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Clock className="w-4 h-4 text-amber-500" />
                            <span className="text-sm">3D modeling</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <AlertCircle className="w-4 h-4 text-gray-400" />
                            <span className="text-sm">Material quotes</span>
                          </div>
                        </div>
                      </div>
                      
                      <div>
                        <h4 className="font-medium mb-2">Recent Activity</h4>
                        <div className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                          <p>• David uploaded 3D model draft</p>
                          <p>• Sarah added inspiration photo</p>
                          <p>• Mike approved table dimensions</p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          {/* Design Board Tab */}
          <TabsContent value="design" className="mt-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Inspiration Board */}
              <div className="lg:col-span-2">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <div className="flex items-center">
                        <Palette className="w-5 h-5 mr-2" />
                        Inspiration Board
                      </div>
                      <Button size="sm" variant="outline">
                        <Plus className="w-4 h-4 mr-2" />
                        Add Image
                      </Button>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                      {[1, 2, 3, 4, 5, 6].map((item) => (
                        <div key={item} className="relative group">
                          <div className="aspect-square bg-gray-200 dark:bg-gray-700 rounded-lg flex items-center justify-center">
                            <Image className="w-8 h-8 text-gray-400" />
                          </div>
                          <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Badge variant="secondary" className="text-xs">Sarah</Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Specifications */}
              <div>
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <Ruler className="w-5 h-5 mr-2" />
                      Specifications
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div>
                        <label className="text-sm font-medium">Dining Table</label>
                        <div className="mt-1 space-y-1 text-sm text-gray-600 dark:text-gray-400">
                          <p>Length: 84 inches</p>
                          <p>Width: 42 inches</p>
                          <p>Height: 30 inches</p>
                          <p>Seats: 8 people</p>
                        </div>
                      </div>
                      
                      <div>
                        <label className="text-sm font-medium">Chairs (6x)</label>
                        <div className="mt-1 space-y-1 text-sm text-gray-600 dark:text-gray-400">
                          <p>Height: 32 inches</p>
                          <p>Seat Height: 18 inches</p>
                          <p>Upholstery: Fabric</p>
                        </div>
                      </div>

                      <Button size="sm" variant="outline" className="w-full">
                        Edit Specifications
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          {/* Decisions Tab */}
          <TabsContent value="decisions" className="mt-6">
            <div className="space-y-6">
              {projectData.decisions.map((decision, index) => (
                <Card key={index}>
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <span>{decision.item}</span>
                      {decision.decided ? (
                        <Badge variant="default">Decided</Badge>
                      ) : (
                        <Badge variant="outline">Voting</Badge>
                      )}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {decision.options.map((option) => (
                        <div key={option} className="p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer">
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-medium">{option}</span>
                            <span className="text-sm text-gray-500">{decision.votes[option] || 0} votes</span>
                          </div>
                          <Progress value={(decision.votes[option] || 0) * 25} className="h-1" />
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Budget Tab */}
          <TabsContent value="budget" className="mt-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <DollarSign className="w-5 h-5 mr-2" />
                    Budget Overview
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center text-lg">
                      <span>Total Budget:</span>
                      <span className="font-bold">${projectData.budget.total.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>Used:</span>
                      <span>${projectData.budget.used.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>Remaining:</span>
                      <span>${(projectData.budget.total - projectData.budget.used).toLocaleString()}</span>
                    </div>
                    <Progress value={(projectData.budget.used / projectData.budget.total) * 100} className="h-3" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Expense Breakdown</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span>Design & Planning</span>
                      <span>$800</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Materials</span>
                      <span>$2,400</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Labor</span>
                      <span>$3,500</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Delivery</span>
                      <span>$300</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Contingency (10%)</span>
                      <span>$500</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Documents Tab */}
          <TabsContent value="documents" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center">
                    <FileText className="w-5 h-5 mr-2" />
                    Project Documents
                  </div>
                  <Button size="sm" variant="outline">
                    <Plus className="w-4 h-4 mr-2" />
                    Upload
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[
                    { name: "Contract Agreement.pdf", date: "Jan 15, 2025", size: "2.3 MB" },
                    { name: "3D Model - Dining Set.skp", date: "Feb 1, 2025", size: "15.7 MB" },
                    { name: "Material Specifications.docx", date: "Feb 3, 2025", size: "1.1 MB" },
                    { name: "Inspiration Photos.zip", date: "Jan 28, 2025", size: "8.4 MB" }
                  ].map((doc, index) => (
                    <div key={index} className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800">
                      <div className="flex items-center space-x-3">
                        <FileText className="w-5 h-5 text-gray-400" />
                        <div>
                          <p className="font-medium">{doc.name}</p>
                          <p className="text-sm text-gray-500">{doc.date} • {doc.size}</p>
                        </div>
                      </div>
                      <Button size="sm" variant="ghost">Download</Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}