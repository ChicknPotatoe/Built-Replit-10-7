import { useState, useRef, useCallback } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Upload, Camera, Search, X, Loader2, Eye, Sparkles } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

interface VisualSearchResult {
  id: number;
  title: string;
  description: string;
  imageUrl: string;
  category: string;
  style: string;
  materials: string[];
  priceRange: {
    min: number;
    max: number;
  };
  builderId: number;
  builderName: string;
  similarity: number;
  matchingFeatures: string[];
}

interface VisualSearchProps {
  onResultSelect?: (result: VisualSearchResult) => void;
  className?: string;
}

export function VisualSearch({ onResultSelect, className }: VisualSearchProps) {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [searchResults, setSearchResults] = useState<VisualSearchResult[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);

  const visualSearchMutation = useMutation({
    mutationFn: async (imageData: string) => {
      const response = await apiRequest("POST", "/api/ai/visual-search", {
        image: imageData,
        searchType: "furniture_style"
      });
      return response.json();
    },
    onSuccess: (data) => {
      setSearchResults(data.results || []);
      setIsAnalyzing(false);
    },
    onError: (error) => {
      console.error("Visual search error:", error);
      setIsAnalyzing(false);
    }
  });

  const handleImageUpload = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const imageData = e.target?.result as string;
        setSelectedImage(imageData);
      };
      reader.readAsDataURL(file);
    }
  }, []);

  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          facingMode: 'environment',
          width: { ideal: 1280 },
          height: { ideal: 720 }
        } 
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setIsCameraActive(true);
      }
    } catch (error) {
      console.error("Error accessing camera:", error);
    }
  }, []);

  const stopCamera = useCallback(() => {
    if (videoRef.current?.srcObject) {
      const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
      tracks.forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    setIsCameraActive(false);
  }, []);

  const captureImage = useCallback(() => {
    if (videoRef.current && canvasRef.current) {
      const canvas = canvasRef.current;
      const video = videoRef.current;
      
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0);
        const imageData = canvas.toDataURL('image/jpeg', 0.8);
        setSelectedImage(imageData);
        stopCamera();
      }
    }
  }, [stopCamera]);

  const performVisualSearch = () => {
    if (!selectedImage) return;
    
    setIsAnalyzing(true);
    visualSearchMutation.mutate(selectedImage);
  };

  const clearImage = () => {
    setSelectedImage(null);
    setSearchResults([]);
    stopCamera();
  };

  const getSimilarityColor = (similarity: number) => {
    if (similarity >= 90) return 'text-green-600 bg-green-100';
    if (similarity >= 70) return 'text-blue-600 bg-blue-100';
    if (similarity >= 50) return 'text-orange-600 bg-orange-100';
    return 'text-gray-600 bg-gray-100';
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Visual Search Header */}
      <Card className="p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-gradient-to-r from-purple-500 to-pink-600 rounded-full">
            <Eye className="h-6 w-6 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Visual Search</h2>
            <p className="text-gray-600 text-sm">Find furniture with similar styles using AI image recognition</p>
          </div>
        </div>

        {/* Image Upload/Capture Section */}
        {!selectedImage && !isCameraActive && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Upload Button */}
              <Button
                variant="outline"
                className="h-32 flex flex-col gap-2 border-2 border-dashed hover:border-purple-400 hover:bg-purple-50"
                onClick={() => fileInputRef.current?.click()}
                data-testid="button-upload-image"
              >
                <Upload className="h-8 w-8 text-gray-400" />
                <span className="font-medium">Upload Image</span>
                <span className="text-xs text-gray-500">JPG, PNG up to 10MB</span>
              </Button>

              {/* Camera Button */}
              <Button
                variant="outline"
                className="h-32 flex flex-col gap-2 border-2 border-dashed hover:border-purple-400 hover:bg-purple-50"
                onClick={startCamera}
                data-testid="button-take-photo"
              >
                <Camera className="h-8 w-8 text-gray-400" />
                <span className="font-medium">Take Photo</span>
                <span className="text-xs text-gray-500">Use camera to capture</span>
              </Button>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
            />
          </div>
        )}

        {/* Camera View */}
        {isCameraActive && (
          <div className="space-y-4">
            <div className="relative rounded-lg overflow-hidden bg-black">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                className="w-full max-h-96 object-cover"
              />
              <div className="absolute inset-0 flex items-end justify-center p-4">
                <div className="flex gap-4">
                  <Button
                    variant="secondary"
                    onClick={stopCamera}
                    data-testid="button-cancel-camera"
                  >
                    <X className="h-4 w-4 mr-2" />
                    Cancel
                  </Button>
                  <Button
                    onClick={captureImage}
                    className="bg-white text-gray-900 hover:bg-gray-100"
                    data-testid="button-capture-image"
                  >
                    <Camera className="h-4 w-4 mr-2" />
                    Capture
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Selected Image Preview */}
        {selectedImage && (
          <div className="space-y-4">
            <div className="relative">
              <img
                src={selectedImage}
                alt="Selected for search"
                className="w-full max-h-96 object-cover rounded-lg"
              />
              <Button
                variant="secondary"
                size="sm"
                onClick={clearImage}
                className="absolute top-2 right-2"
                data-testid="button-clear-image"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            <div className="flex justify-center">
              <Button
                onClick={performVisualSearch}
                disabled={isAnalyzing}
                className="px-8"
                data-testid="button-search-visually"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    AI Analyzing Image...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4 mr-2" />
                    Find Similar Furniture
                  </>
                )}
              </Button>
            </div>
          </div>
        )}

        <canvas ref={canvasRef} className="hidden" />
      </Card>

      {/* Search Results */}
      {searchResults.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">Visual Matches Found</h3>
            <Badge variant="outline" className="bg-gradient-to-r from-purple-50 to-pink-50">
              {searchResults.length} similar pieces
            </Badge>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {searchResults.map((result, index) => (
              <Card key={result.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                <div className="relative">
                  <img
                    src={result.imageUrl}
                    alt={result.title}
                    className="w-full h-48 object-cover"
                  />
                  <Badge 
                    className={`absolute top-2 right-2 ${getSimilarityColor(result.similarity)} font-semibold`}
                    data-testid={`badge-similarity-${index}`}
                  >
                    {result.similarity}% Match
                  </Badge>
                </div>

                <div className="p-4">
                  <h4 className="font-semibold text-gray-900 mb-2">{result.title}</h4>
                  <p className="text-sm text-gray-600 mb-3 line-clamp-2">{result.description}</p>

                  <div className="flex flex-wrap gap-1 mb-3">
                    <Badge variant="secondary" className="text-xs">
                      {result.category}
                    </Badge>
                    <Badge variant="outline" className="text-xs">
                      {result.style}
                    </Badge>
                    {result.materials.slice(0, 2).map(material => (
                      <Badge key={material} variant="outline" className="text-xs">
                        {material}
                      </Badge>
                    ))}
                  </div>

                  <div className="mb-3">
                    <h5 className="font-medium text-gray-900 text-sm mb-1">Why it matches:</h5>
                    <ul className="text-xs text-gray-600 space-y-1">
                      {result.matchingFeatures.slice(0, 2).map((feature, i) => (
                        <li key={i} className="flex items-start gap-1">
                          <span className="text-purple-500 mt-0.5">•</span>
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t">
                    <div>
                      <span className="font-medium text-gray-900">
                        ${result.priceRange.min.toLocaleString()} - ${result.priceRange.max.toLocaleString()}
                      </span>
                      <div className="text-xs text-gray-600">by {result.builderName}</div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => window.open(`/portfolio/${result.id}`, '_blank')}
                        data-testid={`button-view-piece-${index}`}
                      >
                        <Eye className="h-3 w-3 mr-1" />
                        View
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => onResultSelect?.(result)}
                        data-testid={`button-select-result-${index}`}
                      >
                        Select
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {!isAnalyzing && searchResults.length === 0 && selectedImage && (
        <Card className="p-12 text-center">
          <Search className="h-16 w-16 mx-auto mb-4 text-gray-300" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Ready to Search</h3>
          <p className="text-gray-600 mb-6">Click "Find Similar Furniture" to start the AI visual analysis</p>
        </Card>
      )}
    </div>
  );
}