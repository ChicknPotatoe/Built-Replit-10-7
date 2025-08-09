import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { VideoCallIntegration } from '@/components/communication/video-call-integration';
import { VoiceMessages, VoiceMessagePlayer } from '@/components/communication/voice-messages';
import { FileSharing } from '@/components/communication/file-sharing';
import { AutoQuoteGeneration } from '@/components/smart-features/auto-quote-generation';
import { SmartScheduling } from '@/components/smart-features/smart-scheduling';
import { 
  Video, 
  Mic, 
  FileText, 
  Calculator, 
  Calendar,
  MessageSquare,
  Zap
} from 'lucide-react';

export default function EnhancedCommunication() {
  const [activeTab, setActiveTab] = useState('video-calls');

  // Mock data for demonstration
  const mockOrderId = 'order-123';
  const mockBuilderId = 1;
  const mockCurrentUserId = 'user-456';
  const mockBuilderName = 'John Smith';

  const mockProjectDetails = {
    category: 'Custom Dining Table',
    dimensions: '8ft x 4ft x 30in',
    materials: ['Oak Wood', 'Steel Legs'],
    complexity: 'moderate' as const,
    customFeatures: ['Live Edge', 'Built-in Extension'],
    timeline: 'normal' as const,
    budget: 2500
  };

  const mockFiles = [
    {
      id: '1',
      filename: 'dining-table-contract.pdf',
      size: 256000,
      type: 'application/pdf',
      url: '/files/contract.pdf',
      uploadedBy: 'user-456',
      uploadedByName: 'Alice Johnson',
      uploadedAt: '2024-01-15T10:30:00Z',
      category: 'contract' as const
    },
    {
      id: '2',
      filename: 'inspiration-photo.jpg',
      size: 1024000,
      type: 'image/jpeg',
      url: '/files/inspiration.jpg',
      uploadedBy: 'builder-1',
      uploadedByName: 'John Smith',
      uploadedAt: '2024-01-16T14:20:00Z',
      category: 'design' as const
    }
  ];

  const features = [
    {
      id: 'video-calls',
      title: 'Video Consultations',
      description: 'Face-to-face meetings with your builder',
      icon: <Video className="w-5 h-5" />,
      badge: 'HD Quality'
    },
    {
      id: 'voice-messages',
      title: 'Voice Messages',
      description: 'Quick audio updates and responses',
      icon: <Mic className="w-5 h-5" />,
      badge: 'Instant'
    },
    {
      id: 'file-sharing',
      title: 'File Sharing',
      description: 'Contracts, designs, and documentation',
      icon: <FileText className="w-5 h-5" />,
      badge: 'Secure'
    },
    {
      id: 'auto-quotes',
      title: 'AI Quote Generation',
      description: 'Smart pricing based on project details',
      icon: <Calculator className="w-5 h-5" />,
      badge: 'AI Powered'
    },
    {
      id: 'smart-scheduling',
      title: 'Smart Scheduling',
      description: 'Optimal timing for meetings and deliveries',
      icon: <Calendar className="w-5 h-5" />,
      badge: 'Weather-Aware'
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="flex items-center justify-center gap-3">
            <div className="p-3 bg-primary/10 rounded-xl">
              <MessageSquare className="w-8 h-8 text-primary" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                Enhanced Communication Suite
              </h1>
              <p className="text-gray-600 dark:text-gray-400">
                Advanced tools for seamless builder-customer collaboration
              </p>
            </div>
          </div>

          {/* Feature Overview */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mt-8">
            {features.map((feature) => (
              <Card 
                key={feature.id}
                className={`cursor-pointer transition-all hover:shadow-lg ${
                  activeTab === feature.id ? 'border-primary bg-primary/5' : ''
                }`}
                onClick={() => setActiveTab(feature.id)}
              >
                <CardContent className="p-4 text-center">
                  <div className="flex flex-col items-center gap-2">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      {feature.icon}
                    </div>
                    <div>
                      <h3 className="font-medium text-sm">{feature.title}</h3>
                      <Badge variant="secondary" className="text-xs mt-1">
                        {feature.badge}
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Main Content */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="video-calls" className="flex items-center gap-2">
              <Video className="w-4 h-4" />
              <span className="hidden sm:inline">Video</span>
            </TabsTrigger>
            <TabsTrigger value="voice-messages" className="flex items-center gap-2">
              <Mic className="w-4 h-4" />
              <span className="hidden sm:inline">Voice</span>
            </TabsTrigger>
            <TabsTrigger value="file-sharing" className="flex items-center gap-2">
              <FileText className="w-4 h-4" />
              <span className="hidden sm:inline">Files</span>
            </TabsTrigger>
            <TabsTrigger value="auto-quotes" className="flex items-center gap-2">
              <Calculator className="w-4 h-4" />
              <span className="hidden sm:inline">Quotes</span>
            </TabsTrigger>
            <TabsTrigger value="smart-scheduling" className="flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              <span className="hidden sm:inline">Schedule</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="video-calls" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Video className="w-5 h-5" />
                  Video Consultation System
                </CardTitle>
                <p className="text-muted-foreground">
                  Connect with your builder through high-quality video calls for detailed project discussions
                </p>
              </CardHeader>
              <CardContent>
                <VideoCallIntegration
                  orderId={mockOrderId}
                  participantId={mockBuilderId.toString()}
                  participantName={mockBuilderName}
                  onCallEnd={() => console.log('Call ended')}
                />
              </CardContent>
            </Card>

            {/* Benefits */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card>
                <CardContent className="p-4 text-center">
                  <Zap className="w-8 h-8 mx-auto mb-2 text-primary" />
                  <h4 className="font-medium">Instant Connection</h4>
                  <p className="text-sm text-muted-foreground">Connect with builders in seconds</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <Video className="w-8 h-8 mx-auto mb-2 text-primary" />
                  <h4 className="font-medium">HD Quality</h4>
                  <p className="text-sm text-muted-foreground">Crystal clear video and audio</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <FileText className="w-8 h-8 mx-auto mb-2 text-primary" />
                  <h4 className="font-medium">Screen Sharing</h4>
                  <p className="text-sm text-muted-foreground">Share designs and documents</p>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="voice-messages" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Mic className="w-5 h-5" />
                  Voice Messaging System
                </CardTitle>
                <p className="text-muted-foreground">
                  Send and receive voice messages for quick, personal communication
                </p>
              </CardHeader>
              <CardContent>
                <VoiceMessages
                  orderId={mockOrderId}
                  currentUserId={mockCurrentUserId}
                  onVoiceMessageSent={(message) => console.log('Voice message sent:', message)}
                />
              </CardContent>
            </Card>

            {/* Example Voice Messages */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Voice Messages</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <VoiceMessagePlayer
                  message={{
                    id: '1',
                    audioUrl: '/audio/sample.mp3',
                    duration: 45,
                    createdAt: '2024-01-15T10:30:00Z',
                    senderId: 'builder-1',
                    senderName: 'John Smith'
                  }}
                  isOwnMessage={false}
                />
                <VoiceMessagePlayer
                  message={{
                    id: '2',
                    audioUrl: '/audio/sample2.mp3',
                    duration: 32,
                    createdAt: '2024-01-15T11:15:00Z',
                    senderId: mockCurrentUserId,
                    senderName: 'You'
                  }}
                  isOwnMessage={true}
                />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="file-sharing" className="space-y-6">
            <FileSharing
              orderId={mockOrderId}
              files={mockFiles}
              currentUserId={mockCurrentUserId}
              onFileUploaded={(file) => console.log('File uploaded:', file)}
              onFileDeleted={(fileId) => console.log('File deleted:', fileId)}
            />
          </TabsContent>

          <TabsContent value="auto-quotes" className="space-y-6">
            <AutoQuoteGeneration
              projectDetails={mockProjectDetails}
              builderId={mockBuilderId}
              builderRate={85}
              onQuoteGenerated={(quote) => console.log('Quote generated:', quote)}
            />
          </TabsContent>

          <TabsContent value="smart-scheduling" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <SmartScheduling
                orderId={mockOrderId}
                builderId={mockBuilderId}
                currentUserId={mockCurrentUserId}
                schedulingType="consultation"
              />
              <SmartScheduling
                orderId={mockOrderId}
                builderId={mockBuilderId}
                currentUserId={mockCurrentUserId}
                schedulingType="delivery"
              />
              <SmartScheduling
                orderId={mockOrderId}
                builderId={mockBuilderId}
                currentUserId={mockCurrentUserId}
                schedulingType="progress_check"
              />
            </div>
          </TabsContent>
        </Tabs>

        {/* Integration Status */}
        <Card>
          <CardHeader>
            <CardTitle>System Integration Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              {features.map((feature) => (
                <div key={feature.id} className="flex items-center gap-3 p-3 bg-green-50 dark:bg-green-950 rounded-lg">
                  {feature.icon}
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-sm">{feature.title}</div>
                    <div className="text-xs text-green-600 dark:text-green-400">✓ Active</div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}