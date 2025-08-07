import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { MobileHeader } from "@/components/mobile/mobile-navigation";
import { AIBuilderMatching } from "@/components/ai/ai-builder-matching";
import { VisualSearch } from "@/components/ai/visual-search";
import { Brain, Eye, Search, Sparkles, Zap } from "lucide-react";

export default function AISearchPage() {
  const [selectedBuilder, setSelectedBuilder] = useState(null);
  const [selectedVisualResult, setSelectedVisualResult] = useState(null);

  const handleBuilderSelect = (builder: any) => {
    setSelectedBuilder(builder);
    // Could navigate to builder profile or start order process
    window.location.href = `/builder/${builder.userId}`;
  };

  const handleVisualResultSelect = (result: any) => {
    setSelectedVisualResult(result);
    // Could show more details or start inquiry
    window.location.href = `/portfolio/${result.id}`;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <MobileHeader title="AI-Powered Search" showBack={true} />
      
      <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="flex justify-center">
            <div className="p-4 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full">
              <Sparkles className="h-8 w-8 text-white" />
            </div>
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              AI-Powered Furniture Discovery
            </h1>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Use advanced AI to find the perfect builders and furniture pieces tailored to your vision
            </p>
          </div>
        </div>

        {/* AI Search Tabs */}
        <Tabs defaultValue="builder-matching" className="w-full">
          <TabsList className="grid w-full grid-cols-2 max-w-md mx-auto">
            <TabsTrigger value="builder-matching" className="flex items-center gap-2">
              <Brain className="h-4 w-4" />
              <span className="hidden sm:inline">Builder Matching</span>
              <span className="sm:hidden">Builders</span>
            </TabsTrigger>
            <TabsTrigger value="visual-search" className="flex items-center gap-2">
              <Eye className="h-4 w-4" />
              <span className="hidden sm:inline">Visual Search</span>
              <span className="sm:hidden">Visual</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="builder-matching" className="mt-6">
            <Card className="p-6 mb-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-blue-100 rounded-full">
                  <Brain className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-gray-900">AI Builder Matching</h2>
                  <p className="text-sm text-gray-600">
                    Describe your project and let AI find the perfect builders for you
                  </p>
                </div>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                <Card className="p-4 bg-blue-50 border-blue-200">
                  <div className="text-center">
                    <Zap className="h-6 w-6 text-blue-600 mx-auto mb-2" />
                    <div className="text-sm font-medium text-blue-900">Smart Analysis</div>
                    <div className="text-xs text-blue-700">AI analyzes your requirements</div>
                  </div>
                </Card>
                <Card className="p-4 bg-green-50 border-green-200">
                  <div className="text-center">
                    <Search className="h-6 w-6 text-green-600 mx-auto mb-2" />
                    <div className="text-sm font-medium text-green-900">Perfect Matches</div>
                    <div className="text-xs text-green-700">Find builders that fit perfectly</div>
                  </div>
                </Card>
                <Card className="p-4 bg-purple-50 border-purple-200">
                  <div className="text-center">
                    <Badge className="h-6 w-6 text-purple-600 mx-auto mb-2 p-1">%</Badge>
                    <div className="text-sm font-medium text-purple-900">Match Scores</div>
                    <div className="text-xs text-purple-700">See compatibility ratings</div>
                  </div>
                </Card>
              </div>
            </Card>

            <AIBuilderMatching onBuilderSelect={handleBuilderSelect} />
          </TabsContent>

          <TabsContent value="visual-search" className="mt-6">
            <Card className="p-6 mb-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-purple-100 rounded-full">
                  <Eye className="h-5 w-5 text-purple-600" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-gray-900">Visual Search</h2>
                  <p className="text-sm text-gray-600">
                    Upload or take a photo to find similar furniture pieces
                  </p>
                </div>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                <Card className="p-4 bg-purple-50 border-purple-200">
                  <div className="text-center">
                    <Eye className="h-6 w-6 text-purple-600 mx-auto mb-2" />
                    <div className="text-sm font-medium text-purple-900">AI Vision</div>
                    <div className="text-xs text-purple-700">Advanced image recognition</div>
                  </div>
                </Card>
                <Card className="p-4 bg-pink-50 border-pink-200">
                  <div className="text-center">
                    <Search className="h-6 w-6 text-pink-600 mx-auto mb-2" />
                    <div className="text-sm font-medium text-pink-900">Style Matching</div>
                    <div className="text-xs text-pink-700">Find similar styles & materials</div>
                  </div>
                </Card>
                <Card className="p-4 bg-indigo-50 border-indigo-200">
                  <div className="text-center">
                    <Sparkles className="h-6 w-6 text-indigo-600 mx-auto mb-2" />
                    <div className="text-sm font-medium text-indigo-900">Smart Results</div>
                    <div className="text-xs text-indigo-700">Ranked by similarity</div>
                  </div>
                </Card>
              </div>
            </Card>

            <VisualSearch onResultSelect={handleVisualResultSelect} />
          </TabsContent>
        </Tabs>

        {/* How It Works */}
        <Card className="p-6 bg-gradient-to-r from-gray-50 to-gray-100">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 text-center">
            How AI Search Works
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
                <Brain className="h-4 w-4 text-blue-600" />
                Builder Matching Process
              </h4>
              <ul className="space-y-2 text-sm text-gray-600">
                <li className="flex items-start gap-2">
                  <span className="text-blue-500 mt-0.5">1.</span>
                  <span>Analyze your project description and requirements</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-500 mt-0.5">2.</span>
                  <span>Match with builder specialties, location, and availability</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-500 mt-0.5">3.</span>
                  <span>Score compatibility based on past projects and reviews</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-blue-500 mt-0.5">4.</span>
                  <span>Provide detailed match reasons and recommendations</span>
                </li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
                <Eye className="h-4 w-4 text-purple-600" />
                Visual Search Process
              </h4>
              <ul className="space-y-2 text-sm text-gray-600">
                <li className="flex items-start gap-2">
                  <span className="text-purple-500 mt-0.5">1.</span>
                  <span>Upload image or take photo with your device camera</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-purple-500 mt-0.5">2.</span>
                  <span>AI analyzes style, materials, colors, and design elements</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-purple-500 mt-0.5">3.</span>
                  <span>Compare with thousands of portfolio pieces</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-purple-500 mt-0.5">4.</span>
                  <span>Return matches with similarity scores and features</span>
                </li>
              </ul>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}