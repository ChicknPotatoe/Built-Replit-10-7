import { useState, useRef } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Camera, Upload, Search, Star, MapPin, Clock, ChevronRight } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Header } from "@/components/header";

interface MatchedBuilder {
  id: number;
  businessName: string;
  location: string;
  averageRating: number;
  totalProjects: number;
  profileImageUrl?: string;
  matchScore: number;
  matchingImages: string[];
  specialties: string[];
  estimatedPrice?: string;
  estimatedTimeframe?: string;
}

interface AnalysisResult {
  description: string;
  categories: string[];
  materials: string[];
  complexity: string;
  style: string;
  matchedBuilders: MatchedBuilder[];
}

export default function CanYouBuildThis() {
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) { // 10MB limit
        toast({
          title: "File too large",
          description: "Please upload an image smaller than 10MB.",
          variant: "destructive",
        });
        return;
      }

      setSelectedImage(file);
      const reader = new FileReader();
      reader.onload = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDragOver = (event: React.DragEvent) => {
    event.preventDefault();
  };

  const handleDrop = (event: React.DragEvent) => {
    event.preventDefault();
    const file = event.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      const fakeEvent = { target: { files: [file] } } as any;
      handleImageUpload(fakeEvent);
    }
  };

  const analyzeImage = async () => {
    if (!selectedImage) return;

    setIsAnalyzing(true);
    setAnalysisProgress(0);

    try {
      // Create FormData for image upload
      const formData = new FormData();
      formData.append('image', selectedImage);

      // Start progress simulation
      const progressInterval = setInterval(() => {
        setAnalysisProgress(prev => Math.min(prev + 10, 90));
      }, 500);

      // Upload and analyze image
      const response = await fetch('/api/can-you-build-this/analyze', {
        method: 'POST',
        body: formData,
      });

      clearInterval(progressInterval);
      setAnalysisProgress(100);

      if (!response.ok) {
        throw new Error('Failed to analyze image');
      }

      const result = await response.json();
      setAnalysisResult(result);

      toast({
        title: "Analysis Complete",
        description: `Found ${result.matchedBuilders.length} builders who can build this!`,
      });

    } catch (error) {
      console.error('Analysis failed:', error);
      toast({
        title: "Analysis Failed",
        description: "Unable to analyze the image. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const resetAnalysis = () => {
    setSelectedImage(null);
    setImagePreview(null);
    setAnalysisResult(null);
    setAnalysisProgress(0);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="min-h-screen bg-stone-50">
      <Header />
      
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header Section */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-stone-900 mb-4">
            Can You Build This?
          </h1>
          <p className="text-xl text-stone-600 max-w-3xl mx-auto">
            Upload a photo of furniture you'd like built, and we'll use AI to find builders 
            who can create something similar based on their portfolio.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Upload Section */}
          <Card className="h-fit">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Camera className="h-5 w-5" />
                Upload Your Image
              </CardTitle>
              <CardDescription>
                Upload a clear photo of furniture you'd like to have built
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {!imagePreview ? (
                <div
                  className="border-2 border-dashed border-stone-300 rounded-lg p-8 text-center cursor-pointer hover:border-stone-400 transition-colors"
                  onDragOver={handleDragOver}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  data-testid="image-upload-area"
                >
                  <Upload className="h-12 w-12 text-stone-400 mx-auto mb-4" />
                  <p className="text-lg font-medium text-stone-700 mb-2">
                    Drop your image here or click to browse
                  </p>
                  <p className="text-sm text-stone-500">
                    Supports JPG, PNG, WEBP up to 10MB
                  </p>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                    data-testid="input-image-file"
                  />
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="relative">
                    <img
                      src={imagePreview}
                      alt="Uploaded furniture"
                      className="w-full h-64 object-cover rounded-lg"
                      data-testid="img-uploaded-preview"
                    />
                  </div>
                  
                  <div className="flex gap-3">
                    <Button
                      onClick={analyzeImage}
                      disabled={isAnalyzing}
                      className="flex-1"
                      data-testid="button-analyze-image"
                    >
                      <Search className="h-4 w-4 mr-2" />
                      {isAnalyzing ? 'Analyzing...' : 'Find Builders'}
                    </Button>
                    <Button
                      onClick={resetAnalysis}
                      variant="outline"
                      disabled={isAnalyzing}
                      data-testid="button-reset-analysis"
                    >
                      Upload New
                    </Button>
                  </div>

                  {isAnalyzing && (
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm text-stone-600">
                        <span>Analyzing image and matching builders...</span>
                        <span>{analysisProgress}%</span>
                      </div>
                      <Progress value={analysisProgress} className="h-2" />
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Results Section */}
          <div className="space-y-6">
            {analysisResult && (
              <>
                {/* Image Analysis */}
                <Card>
                  <CardHeader>
                    <CardTitle>What We Found</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-stone-700">{analysisResult.description}</p>
                    
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <h4 className="font-medium text-stone-900 mb-2">Style</h4>
                        <Badge variant="outline">{analysisResult.style}</Badge>
                      </div>
                      <div>
                        <h4 className="font-medium text-stone-900 mb-2">Complexity</h4>
                        <Badge variant="outline">{analysisResult.complexity}</Badge>
                      </div>
                    </div>

                    <div>
                      <h4 className="font-medium text-stone-900 mb-2">Materials Detected</h4>
                      <div className="flex flex-wrap gap-1">
                        {analysisResult.materials.map((material, index) => (
                          <Badge key={index} variant="secondary" className="text-xs">
                            {material}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h4 className="font-medium text-stone-900 mb-2">Categories</h4>
                      <div className="flex flex-wrap gap-1">
                        {analysisResult.categories.map((category, index) => (
                          <Badge key={index} variant="secondary" className="text-xs">
                            {category}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Matched Builders */}
                <Card>
                  <CardHeader>
                    <CardTitle>Builders Who Can Make This</CardTitle>
                    <CardDescription>
                      {analysisResult.matchedBuilders.length} builders found with similar work
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {analysisResult.matchedBuilders.map((builder) => (
                        <div
                          key={builder.id}
                          className="border rounded-lg p-4 hover:bg-stone-50 transition-colors cursor-pointer"
                          onClick={() => window.location.href = `/builder/${builder.id}`}
                          data-testid={`card-matched-builder-${builder.id}`}
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-3 mb-2">
                                {builder.profileImageUrl && (
                                  <img
                                    src={builder.profileImageUrl}
                                    alt={builder.businessName}
                                    className="w-10 h-10 rounded-full object-cover"
                                  />
                                )}
                                <div>
                                  <h3 className="font-semibold text-stone-900">
                                    {builder.businessName}
                                  </h3>
                                  <div className="flex items-center gap-2 text-sm text-stone-600">
                                    <MapPin className="h-3 w-3" />
                                    {builder.location}
                                  </div>
                                </div>
                              </div>

                              <div className="flex items-center gap-4 mb-3 text-sm">
                                <div className="flex items-center gap-1">
                                  <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                                  <span>{builder.averageRating}</span>
                                </div>
                                <span className="text-stone-500">
                                  {builder.totalProjects} projects
                                </span>
                                <Badge variant="outline" className="text-xs">
                                  {Math.round(builder.matchScore)}% match
                                </Badge>
                              </div>

                              <div className="flex flex-wrap gap-1 mb-3">
                                {builder.specialties.slice(0, 3).map((specialty, index) => (
                                  <Badge key={index} variant="secondary" className="text-xs">
                                    {specialty}
                                  </Badge>
                                ))}
                              </div>

                              {(builder.estimatedPrice || builder.estimatedTimeframe) && (
                                <div className="flex gap-4 text-sm text-stone-600">
                                  {builder.estimatedPrice && (
                                    <span>Est. {builder.estimatedPrice}</span>
                                  )}
                                  {builder.estimatedTimeframe && (
                                    <div className="flex items-center gap-1">
                                      <Clock className="h-3 w-3" />
                                      {builder.estimatedTimeframe}
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                            
                            <ChevronRight className="h-5 w-5 text-stone-400" />
                          </div>

                          {builder.matchingImages.length > 0 && (
                            <div className="mt-3 pt-3 border-t">
                              <p className="text-xs text-stone-500 mb-2">Similar work:</p>
                              <div className="flex gap-2">
                                {builder.matchingImages.slice(0, 3).map((imageUrl, index) => (
                                  <img
                                    key={index}
                                    src={imageUrl}
                                    alt="Similar work"
                                    className="w-16 h-16 rounded object-cover"
                                  />
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>

                    {analysisResult.matchedBuilders.length === 0 && (
                      <div className="text-center py-8 text-stone-500">
                        <Search className="h-12 w-12 mx-auto mb-4 text-stone-300" />
                        <p>No exact matches found, but you can still browse all builders.</p>
                        <Button
                          variant="outline"
                          className="mt-4"
                          onClick={() => window.location.href = '/builders'}
                        >
                          Browse All Builders
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </>
            )}

            {!analysisResult && !isAnalyzing && (
              <Card className="border-dashed">
                <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                  <Search className="h-16 w-16 text-stone-300 mb-4" />
                  <h3 className="text-lg font-medium text-stone-700 mb-2">
                    Upload an image to get started
                  </h3>
                  <p className="text-stone-500">
                    Our AI will analyze your image and find builders who can create similar pieces
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        {/* How It Works */}
        <div className="mt-16 text-center">
          <h2 className="text-2xl font-bold text-stone-900 mb-8">How It Works</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="space-y-4">
              <div className="w-16 h-16 bg-stone-200 rounded-full flex items-center justify-center mx-auto">
                <Upload className="h-8 w-8 text-stone-600" />
              </div>
              <h3 className="text-lg font-semibold text-stone-900">1. Upload</h3>
              <p className="text-stone-600">
                Upload a clear photo of furniture you'd like to have built
              </p>
            </div>
            <div className="space-y-4">
              <div className="w-16 h-16 bg-stone-200 rounded-full flex items-center justify-center mx-auto">
                <Search className="h-8 w-8 text-stone-600" />
              </div>
              <h3 className="text-lg font-semibold text-stone-900">2. Analyze</h3>
              <p className="text-stone-600">
                Our AI analyzes the style, materials, and complexity of your image
              </p>
            </div>
            <div className="space-y-4">
              <div className="w-16 h-16 bg-stone-200 rounded-full flex items-center justify-center mx-auto">
                <Star className="h-8 w-8 text-stone-600" />
              </div>
              <h3 className="text-lg font-semibold text-stone-900">3. Match</h3>
              <p className="text-stone-600">
                Get matched with builders who have created similar pieces
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}