import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import BuilderMap from "@/components/builder-map-new";
import { FurnitureExplorer } from "@/components/furniture-explorer";
import { UnifiedHeader } from "@/components/unified-header";
import { VideoBackground } from "@/components/video-background";
import { Hammer, Search, Star, MapPin, ArrowRight, Users, Calendar, CreditCard, Mic, MicOff, Loader2, Table, Home, Package, Camera, Upload, ChevronDown, ChevronUp, PenTool, Heart, Palette, Vote, DollarSign } from "lucide-react";
import { VoiceRecorder } from "@/components/voice-recorder";
import { PhotoUpload } from "@/components/photo-upload";

export default function Landing() {
  const [selectedFurniture, setSelectedFurniture] = useState<string | null>(null);
  const [zipCode, setZipCode] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [transcription, setTranscription] = useState("");
  const [uploadedImages, setUploadedImages] = useState<File[]>([]);
  const [expandedOption, setExpandedOption] = useState<string | null>(null);
  const [browseZipCode, setBrowseZipCode] = useState("");
  const [marketplaceZip, setMarketplaceZip] = useState("");
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const { toast } = useToast();

  const handleLogin = () => {
    window.location.href = "/login";
  };

  const furnitureOptions = [
    { id: "table", label: "Table", icon: Table },
    { id: "chair", label: "Chair", icon: Home },
    { id: "multiple", label: "Multiple Pieces", icon: Package },
  ];

  const handleFurnitureSelect = (furnitureType: string) => {
    setSelectedFurniture(furnitureType);
  };

  const handleSpellItOutContinue = () => {
    if (!selectedFurniture || !zipCode) {
      toast({
        title: "Missing Information",
        description: "Please select a furniture type and enter your zip code.",
        variant: "destructive",
      });
      return;
    }
    
    // Navigate to create order page with pre-filled data
    const params = new URLSearchParams({
      type: selectedFurniture,
      zipCode: zipCode,
      method: 'form'
    });
    const redirectUrl = `/create-order?${params.toString()}`;
    window.location.href = `/login?redirect=${encodeURIComponent(redirectUrl)}`;
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      
      const chunks: BlobPart[] = [];
      mediaRecorder.ondataavailable = (e) => chunks.push(e.data);
      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'audio/wav' });
        setAudioBlob(blob);
        stream.getTracks().forEach(track => track.stop());
      };
      
      mediaRecorder.start();
      setIsRecording(true);
    } catch (error) {
      toast({
        title: "Recording Error",
        description: "Unable to access microphone. Please check permissions.",
        variant: "destructive",
      });
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const speechAnalysisMutation = useMutation({
    mutationFn: async (audioBlob: Blob) => {
      const formData = new FormData();
      formData.append('audio', audioBlob, 'recording.wav');
      
      const response = await fetch('/api/analyze-speech', {
        method: 'POST',
        body: formData,
        credentials: 'include',
      });
      
      if (!response.ok) {
        throw new Error(`${response.status}: ${response.statusText}`);
      }
      
      return response.json();
    },
    onSuccess: (data) => {
      if (data.error) {
        setTranscription("Try spelling it out for us");
        toast({
          title: "Speech Analysis",
          description: "We couldn't identify furniture in your description. Please try the 'Spell it out' option.",
          variant: "destructive",
        });
      } else {
        setTranscription(data.transcription);
        // Navigate to create order page with parsed data
        const params = new URLSearchParams({
          ...data.furnitureDetails,
          zipCode: zipCode,
          method: 'voice'
        });
        const redirectUrl = `/create-order?${params.toString()}`;
        window.location.href = `/login?redirect=${encodeURIComponent(redirectUrl)}`;
      }
    },
    onError: () => {
      toast({
        title: "Analysis Error",
        description: "Failed to analyze speech. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleJustTellUsContinue = () => {
    if (!audioBlob || !zipCode) {
      toast({
        title: "Missing Information",
        description: "Please record your furniture description and enter your zip code.",
        variant: "destructive",
      });
      return;
    }
    
    speechAnalysisMutation.mutate(audioBlob);
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files) {
      const fileArray = Array.from(files).slice(0, 3); // Limit to 3 images
      setUploadedImages(fileArray);
    }
  };

  const handleUploadImagesContinue = () => {
    if (uploadedImages.length === 0 || !zipCode) {
      toast({
        title: "Missing Information",
        description: "Please upload at least one photo and enter your zip code.",
        variant: "destructive",
      });
      return;
    }
    
    // Navigate to create order page with uploaded images
    const params = new URLSearchParams({
      type: "photo_upload",
      zipCode: zipCode,
      method: 'upload'
    });
    const redirectUrl = `/create-order?${params.toString()}`;
    window.location.href = `/login?redirect=${encodeURIComponent(redirectUrl)}`;
  };

  const handleBrowseAndLikeContinue = () => {
    if (!browseZipCode) {
      toast({
        title: "Missing Information",
        description: "Please enter your zip code to browse furniture.",
        variant: "destructive",
      });
      return;
    }
    
    // Navigate to furniture browse page with zip code
    const redirectUrl = `/browse?zipCode=${browseZipCode}&method=browse`;
    window.location.href = `/login?redirect=${encodeURIComponent(redirectUrl)}`;
  };

  const handleBrowseMarketplace = () => {
    if (!marketplaceZip) {
      toast({
        title: "Missing Information",
        description: "Please enter your zip code to browse the marketplace.",
        variant: "destructive",
      });
      return;
    }
    
    // Navigate to marketplace browse page with zip code
    window.location.href = `/marketplace/browse?zipCode=${marketplaceZip}`;
  };

  return (
    <div className="min-h-screen bg-background">
      <UnifiedHeader />

      {/* Hero Section */}
      <section className="relative">
        <div className="h-[500px] relative">
          <VideoBackground />
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex items-center">
            <div className="text-white max-w-3xl">
              <h1 className="text-5xl md:text-7xl font-display mb-6 leading-tight">
                Furniture Built for You
              </h1>
              <p className="text-xl md:text-2xl mb-12 text-gray-100 font-light leading-relaxed">
                Stop looking, start building. Design, order, and track your custom pieces from concept to delivery.
              </p>
              
              {/* Simple Process Steps */}
              <div className="grid grid-cols-4 gap-8 max-w-2xl text-center">
                <div className="text-white/90 opacity-0 animate-fade-in-1">
                  <div className="text-lg font-medium">Design</div>
                </div>
                <div className="text-white/90 opacity-0 animate-fade-in-2">
                  <div className="text-lg font-medium">Connect</div>
                </div>
                <div className="text-white/90 opacity-0 animate-fade-in-3">
                  <div className="text-lg font-medium">Build</div>
                </div>
                <div className="text-white/90 opacity-0 animate-fade-in-4">
                  <div className="text-lg font-medium">Deliver</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>



      {/* Start Building */}
      <section id="what-do-you-need" className="py-20 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl md:text-5xl font-display text-neutral mb-6">Start Building</h2>
            <p className="text-xl text-neutral-light leading-relaxed max-w-2xl mx-auto">
              Choose how you'd like to describe your perfect piece
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-4xl mx-auto">
            {/* Spell it out section */}
            <Card className="bg-white shadow-lg border border-gray-100">
              <CardContent className="p-0">
                <button
                  onClick={() => setExpandedOption(expandedOption === 'spell' ? null : 'spell')}
                  className="w-full p-6 text-left hover:bg-gray-50 transition-colors flex items-center justify-between"
                >
                  <div className="flex items-center">
                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mr-4">
                      <PenTool className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="text-xl font-display text-neutral">Spell it out</h3>
                      <p className="text-neutral-light mt-1">Select furniture type and add details</p>
                    </div>
                  </div>
                  {expandedOption === 'spell' ? (
                    <ChevronUp className="h-5 w-5 text-gray-400" />
                  ) : (
                    <ChevronDown className="h-5 w-5 text-gray-400" />
                  )}
                </button>
                
                {expandedOption === 'spell' && (
                  <div className="px-6 pb-6 border-t border-gray-100">
                    <div className="pt-6 space-y-4">
                      <div className="grid grid-cols-3 gap-3">
                        {furnitureOptions.map((option) => {
                          const IconComponent = option.icon;
                          return (
                            <button
                              key={option.id}
                              onClick={() => handleFurnitureSelect(option.id)}
                              className={`p-4 rounded-lg border transition-all hover:shadow-sm ${
                                selectedFurniture === option.id
                                  ? 'border-primary/50 bg-primary/5 text-primary'
                                  : 'border-gray-200 hover:border-primary/30 text-gray-600 hover:text-primary'
                              }`}
                            >
                              <IconComponent className="h-6 w-6 mx-auto mb-2" />
                              <span className="text-sm font-medium">{option.label}</span>
                            </button>
                          );
                        })}
                      </div>
                      
                      <Input
                        placeholder="Enter ZIP code"
                        value={zipCode}
                        onChange={(e) => setZipCode(e.target.value)}
                        className="h-11 rounded-lg border-gray-200 focus:border-primary focus:ring-primary"
                      />
                      
                      <Button 
                        onClick={handleSpellItOutContinue}
                        variant="outline"
                        className="w-full h-11 rounded-lg border-primary/30 text-primary hover:bg-primary/5 hover:border-primary/50"
                      >
                        Continue
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
            
            {/* Voice Request Section */}
            <Card className="bg-white shadow-lg border border-gray-100">
              <CardContent className="p-0">
                <button
                  onClick={() => setExpandedOption(expandedOption === 'voice' ? null : 'voice')}
                  className="w-full p-6 text-left hover:bg-gray-50 transition-colors flex items-center justify-between"
                >
                  <div className="flex items-center">
                    <div className="w-12 h-12 rounded-full bg-secondary/10 flex items-center justify-center mr-4">
                      <Mic className="h-6 w-6 text-secondary" />
                    </div>
                    <div>
                      <h3 className="text-xl font-display text-neutral">Voice request</h3>
                      <p className="text-neutral-light mt-1">Tell us what you're looking for</p>
                    </div>
                  </div>
                  {expandedOption === 'voice' ? (
                    <ChevronUp className="h-5 w-5 text-gray-400" />
                  ) : (
                    <ChevronDown className="h-5 w-5 text-gray-400" />
                  )}
                </button>
                
                {expandedOption === 'voice' && (
                  <div className="px-6 pb-6 border-t border-gray-100">
                    <div className="pt-6 space-y-4">
                      <VoiceRecorder 
                        onRecordingComplete={(blob) => setAudioBlob(blob)}
                        isAnalyzing={speechAnalysisMutation.isPending}
                      />
                      
                      {transcription && (
                        <div className="p-4 bg-gray-50 rounded-lg">
                          <p className="text-sm text-gray-700">"{transcription}"</p>
                        </div>
                      )}
                      
                      <Input
                        placeholder="Enter ZIP code"
                        value={zipCode}
                        onChange={(e) => setZipCode(e.target.value)}
                        className="h-11 rounded-lg border-gray-200 focus:border-primary focus:ring-primary"
                      />
                      
                      <Button 
                        onClick={handleJustTellUsContinue}
                        disabled={speechAnalysisMutation.isPending}
                        variant="outline"
                        className="w-full h-11 rounded-lg border-primary/30 text-primary hover:bg-primary/5 hover:border-primary/50"
                      >
                        {speechAnalysisMutation.isPending ? (
                          <>
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                            Analyzing...
                          </>
                        ) : (
                          "Continue with Voice Request"
                        )}
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
            
            {/* Upload Images section */}
            <Card className="bg-white shadow-lg border border-gray-100">
              <CardContent className="p-0">
                <button
                  onClick={() => setExpandedOption(expandedOption === 'photos' ? null : 'photos')}
                  className="w-full p-6 text-left hover:bg-gray-50 transition-colors flex items-center justify-between"
                >
                  <div className="flex items-center">
                    <div className="w-12 h-12 rounded-full bg-wood/10 flex items-center justify-center mr-4">
                      <Camera className="h-6 w-6 text-wood" />
                    </div>
                    <div>
                      <h3 className="text-xl font-display text-neutral">Upload Images</h3>
                      <p className="text-neutral-light mt-1">Upload photos of furniture you like or your room</p>
                    </div>
                  </div>
                  {expandedOption === 'photos' ? (
                    <ChevronUp className="h-5 w-5 text-gray-400" />
                  ) : (
                    <ChevronDown className="h-5 w-5 text-gray-400" />
                  )}
                </button>
                
                {expandedOption === 'photos' && (
                  <div className="px-6 pb-6 border-t border-gray-100">
                    <div className="pt-6 space-y-4">
                      <PhotoUpload 
                        onPhotosSelected={(files) => setUploadedImages(files)}
                        maxFiles={3}
                      />
                      
                      <Input
                        placeholder="Enter ZIP code"
                        value={zipCode}
                        onChange={(e) => setZipCode(e.target.value)}
                        className="h-11 rounded-lg border-gray-200 focus:border-primary focus:ring-primary"
                      />
                      
                      <Button 
                        onClick={handleUploadImagesContinue}
                        variant="outline"
                        className="w-full h-11 rounded-lg border-primary/30 text-primary hover:bg-primary/5 hover:border-primary/50"
                      >
                        Continue
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
            
            {/* Browse and Like section */}
            <Card className="bg-white shadow-lg border border-gray-100">
              <CardContent className="p-0">
                <button
                  onClick={() => setExpandedOption(expandedOption === 'browse' ? null : 'browse')}
                  className="w-full p-6 text-left hover:bg-gray-50 transition-colors flex items-center justify-between"
                >
                  <div className="flex items-center">
                    <div className="w-12 h-12 rounded-full bg-rose-100 flex items-center justify-center mr-4">
                      <Heart className="h-6 w-6 text-rose-500" />
                    </div>
                    <div>
                      <h3 className="text-xl font-display text-neutral">Browse and Like</h3>
                      <p className="text-neutral-light mt-1">Discover furniture styles and save your favorites</p>
                    </div>
                  </div>
                  {expandedOption === 'browse' ? (
                    <ChevronUp className="h-5 w-5 text-gray-400" />
                  ) : (
                    <ChevronDown className="h-5 w-5 text-gray-400" />
                  )}
                </button>
                
                {expandedOption === 'browse' && (
                  <div className="px-6 pb-6 border-t border-gray-100">
                    <div className="pt-6 space-y-4">
                      <p className="text-sm text-gray-600 text-center">
                        Browse our furniture catalog and like pieces you love to build your style profile
                      </p>
                      
                      <Input
                        placeholder="Enter ZIP code"
                        value={browseZipCode}
                        onChange={(e) => setBrowseZipCode(e.target.value)}
                        className="h-11 rounded-lg border-gray-200 focus:border-primary focus:ring-primary"
                      />
                      
                      <Button 
                        onClick={handleBrowseAndLikeContinue}
                        variant="outline"
                        className="w-full h-11 rounded-lg border-primary/30 text-primary hover:bg-primary/5 hover:border-primary/50"
                      >
                        Start Browsing
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
            
            {/* Collaborate Section */}  
            <Card className="bg-white shadow-lg border border-gray-100">
              <CardContent className="p-0">
                <button
                  onClick={() => setExpandedOption(expandedOption === 'collaborate' ? null : 'collaborate')}
                  className="w-full p-6 text-left hover:bg-gray-50 transition-colors flex items-center justify-between"
                >
                  <div className="flex items-center">
                    <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center mr-4">
                      <Users className="h-6 w-6 text-blue-600" />
                    </div>
                    <div>
                      <h3 className="text-xl font-display text-neutral">Collaborate</h3>
                      <p className="text-neutral-light mt-1">Plan your project together with real-time collaboration</p>
                    </div>
                  </div>
                  {expandedOption === 'collaborate' ? (
                    <ChevronUp className="h-5 w-5 text-gray-400" />
                  ) : (
                    <ChevronDown className="h-5 w-5 text-gray-400" />
                  )}
                </button>
                
                {expandedOption === 'collaborate' && (
                  <div className="px-6 pb-6 border-t border-gray-100">
                    <div className="pt-6 space-y-4">
                      <div className="grid grid-cols-2 gap-4 text-sm text-gray-600">
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-blue-500" />
                          <span>Project timeline</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Palette className="h-4 w-4 text-blue-500" />
                          <span>Design board</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Vote className="h-4 w-4 text-blue-500" />
                          <span>Group decisions</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <DollarSign className="h-4 w-4 text-blue-500" />
                          <span>Budget tracking</span>
                        </div>
                      </div>
                      <p className="text-sm text-gray-600 text-center bg-blue-50 p-3 rounded-lg">
                        Work together in real-time to plan every detail of your furniture project
                      </p>
                      
                      <Input
                        placeholder="Enter ZIP code"
                        value={zipCode}
                        onChange={(e) => setZipCode(e.target.value)}
                        className="h-11 rounded-lg border-gray-200 focus:border-primary focus:ring-primary"
                      />
                      
                      <Button 
                        onClick={() => window.location.href = "/project-planner-mockup"}
                        variant="outline"
                        className="w-full h-11 rounded-lg border-blue-600/30 text-blue-600 hover:bg-blue-50 hover:border-blue-600/50"
                      >
                        Start Collaborative Project
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
            
            {/* Can You Build This? Section */}
            <Card className="bg-white shadow-lg border border-gray-100">
              <CardContent className="p-0">
                <button
                  onClick={() => window.location.href = '/can-you-build-this'}
                  className="w-full p-6 text-left hover:bg-gray-50 transition-colors flex items-center justify-between"
                >
                  <div className="flex items-center">
                    <div className="w-12 h-12 rounded-full bg-purple-100 flex items-center justify-center mr-4">
                      <Search className="h-6 w-6 text-purple-600" />
                    </div>
                    <div>
                      <h3 className="text-xl font-display text-neutral">Can You Build This?</h3>
                      <p className="text-neutral-light mt-1">Upload a photo and find builders who can make it</p>
                    </div>
                  </div>
                  <ArrowRight className="h-5 w-5 text-gray-400" />
                </button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Buy Already Built Section */}
      <section className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl md:text-5xl font-display text-neutral mb-6">Buy Already Built</h2>
            <p className="text-xl text-neutral-light leading-relaxed max-w-2xl mx-auto">
              Discover beautiful handcrafted furniture pieces ready for purchase near you
            </p>
          </div>

          <div className="flex justify-center">
            <div className="flex gap-4 items-center">
              <input
                type="text"
                value={marketplaceZip}
                onChange={(e) => setMarketplaceZip(e.target.value)}
                placeholder="e.g., 10001"
                className="w-32 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent text-center"
              />
              <Button
                onClick={handleBrowseMarketplace}
                variant="outline"
                className="text-blue-600 border-blue-600 hover:bg-blue-50 hover:border-blue-700 px-8 py-3 rounded-lg font-medium"
              >
                Browse
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Builder Map */}
      <section id="builders" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-display text-neutral mb-6">Explore Builders Around the Country</h2>
          </div>
          
          <div className="bg-white rounded-2xl shadow-2xl overflow-hidden border border-gray-100">
            <BuilderMap zipCode="10001" radius={50} />
          </div>
        </div>
      </section>





      {/* Footer */}
      <footer className="bg-neutral text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
            <div>
              <div className="flex items-center mb-6">
                <div className="flex items-center space-x-1">
                  <span className="text-xl font-display text-white">Built</span>
                  <span className="text-lg font-cursive text-sage-green ml-1">in by for</span>
                </div>
              </div>
              <p className="text-gray-300 mb-6 leading-relaxed">Connecting furniture makers with customers who value quality craftsmanship.</p>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">For Customers</h4>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#" className="hover:text-white transition-colors">Find Builders</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Browse Furniture</a></li>
                <li><a href="#" className="hover:text-white transition-colors">How It Works</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Pricing</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">For Builders</h4>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#" className="hover:text-white transition-colors">Join as Builder</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Builder Resources</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Success Stories</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Support</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#" className="hover:text-white transition-colors">About Us</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Contact</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Terms of Service</a></li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-gray-600 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2024 Built In By For. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
