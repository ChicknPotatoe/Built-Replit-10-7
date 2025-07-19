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
import { Hammer, Search, Star, MapPin, ArrowRight, Users, Calendar, CreditCard, Mic, MicOff, Loader2, Table, Home, Package, Camera, Upload, ChevronDown, ChevronUp, PenTool, Heart } from "lucide-react";

export default function Landing() {
  const [selectedFurniture, setSelectedFurniture] = useState<string | null>(null);
  const [zipCode, setZipCode] = useState("");
  const [isRecording, setIsRecording] = useState(false);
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
    window.location.href = "/api/login";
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
    window.location.href = `/api/login?redirect=/create-order?${params.toString()}`;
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
        window.location.href = `/api/login?redirect=/create-order?${params.toString()}`;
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
    window.location.href = `/api/login?redirect=/create-order?${params.toString()}`;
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
    window.location.href = `/api/login?redirect=/browse-furniture?zipCode=${browseZipCode}&method=browse`;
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
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-100 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center">
              <div className="flex-shrink-0 flex items-center">
                <div className="flex items-center space-x-1">
                  <span className="text-2xl font-display text-neutral">Built</span>
                  <span className="text-xl font-cursive text-primary ml-1">in by for</span>
                </div>
              </div>
            </div>
            
            <nav className="hidden md:flex space-x-8">
              <a href="#how-it-works" className="text-neutral-light hover:text-neutral transition-colors font-medium">How It Works</a>
              <a href="#what-do-you-need" className="text-neutral-light hover:text-neutral transition-colors font-medium">Get Started</a>
              <a href="#builders" className="text-neutral-light hover:text-neutral transition-colors font-medium">Find Builders</a>
              <a href="/become-builder" className="text-neutral-light hover:text-neutral transition-colors font-medium">Become a Builder</a>
            </nav>
            
            <div className="flex items-center space-x-4">
              <Button onClick={handleLogin} className="bg-primary hover:bg-primary/90 text-white px-6 py-2.5 rounded-lg font-medium">
                Sign In / Get Started
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative">
        <div className="h-[500px] bg-cover bg-center relative" style={{
          backgroundImage: "url('https://images.unsplash.com/photo-1586023492125-27b2c045efd7?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1920&h=1080')"
        }}>
          <div className="absolute inset-0 bg-gradient-to-r from-black/60 to-black/30"></div>
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex items-center">
            <div className="text-white max-w-3xl">
              <h1 className="text-5xl md:text-7xl font-display mb-6 leading-tight">
                Furniture Built for You
              </h1>
              <p className="text-xl md:text-2xl mb-12 text-gray-100 font-light leading-relaxed">
                Stop looking, start building. Design, order, and track your custom pieces from concept to delivery.
              </p>
              
              <div className="text-center">
                <Button 
                  onClick={handleLogin}
                  className="bg-primary hover:bg-primary/90 text-white px-8 py-3 rounded-lg font-medium text-lg"
                >
                  Get Started
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-display text-neutral mb-6">How it works</h2>
            <p className="text-xl text-neutral-light max-w-3xl mx-auto leading-relaxed">From concept to completion, we make custom furniture accessible and transparent</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            <div className="text-center group">
              <div className="bg-gradient-to-br from-primary/10 to-primary/5 rounded-2xl w-32 h-32 flex items-center justify-center mx-auto mb-8 group-hover:shadow-lg transition-all duration-300">
                <div className="w-20 h-20 bg-primary/20 rounded-lg flex items-center justify-center">
                  <span className="text-xs text-primary font-medium">Consultation Image</span>
                </div>
              </div>
              <h3 className="text-2xl font-display text-neutral mb-4">1. Design what you are looking for</h3>
              <p className="text-neutral-light leading-relaxed">Describe your vision using AI, upload photos, or fill out a detailed form. We'll help you find the perfect builder.</p>
            </div>
            
            <div className="text-center group">
              <div className="bg-gradient-to-br from-secondary/10 to-secondary/5 rounded-2xl w-32 h-32 flex items-center justify-center mx-auto mb-8 group-hover:shadow-lg transition-all duration-300">
                <div className="w-20 h-20 bg-secondary/20 rounded-lg flex items-center justify-center">
                  <span className="text-xs text-secondary font-medium">Handshake Image</span>
                </div>
              </div>
              <h3 className="text-2xl font-display text-neutral mb-4">2. Connect with a builder</h3>
              <p className="text-neutral-light leading-relaxed">Work directly with skilled local craftspeople. Collaborate on design, materials, and pricing through our platform.</p>
            </div>
            
            <div className="text-center group">
              <div className="bg-gradient-to-br from-wood/10 to-wood/5 rounded-2xl w-32 h-32 flex items-center justify-center mx-auto mb-8 group-hover:shadow-lg transition-all duration-300">
                <div className="w-20 h-20 bg-wood/20 rounded-lg flex items-center justify-center">
                  <span className="text-xs text-wood font-medium">Building Image</span>
                </div>
              </div>
              <h3 className="text-2xl font-display text-neutral mb-4">3. Get it built and delivered</h3>
              <p className="text-neutral-light leading-relaxed">Monitor progress with real-time updates. Make secure payments at milestones and schedule delivery.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Buy Already Built Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-4xl md:text-5xl font-display text-neutral mb-6">Buy Already Built</h2>
            <p className="text-xl text-neutral-light leading-relaxed max-w-2xl mx-auto">
              Discover beautiful handcrafted furniture pieces ready for purchase near you
            </p>
          </div>

          <div className="bg-slate-50 rounded-2xl p-8 max-w-4xl mx-auto">
            <div className="max-w-2xl mx-auto">
              <div className="flex flex-col sm:flex-row gap-4 items-end">
                <div className="flex-1">
                  <label htmlFor="marketplace-zip" className="block text-sm font-medium text-neutral mb-2">
                    Your Zip Code
                  </label>
                  <input
                    type="text"
                    id="marketplace-zip"
                    value={marketplaceZip}
                    onChange={(e) => setMarketplaceZip(e.target.value)}
                    placeholder="e.g., 10001"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>
                <Button
                  onClick={handleBrowseMarketplace}
                  className="bg-primary hover:bg-primary/90 text-white px-8 py-3 rounded-lg font-medium whitespace-nowrap"
                >
                  Browse Nearby Listings
                </Button>
              </div>
              
              <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                <div className="p-4 bg-white rounded-lg shadow-sm">
                  <div className="text-2xl font-display text-primary mb-2">🪑</div>
                  <h4 className="font-medium text-neutral mb-1">Quality Pieces</h4>
                  <p className="text-sm text-neutral-light">Handcrafted furniture from verified builders</p>
                </div>
                <div className="p-4 bg-white rounded-lg shadow-sm">
                  <div className="text-2xl font-display text-primary mb-2">💰</div>
                  <h4 className="font-medium text-neutral mb-1">Fair Prices</h4>
                  <p className="text-sm text-neutral-light">Negotiate directly with sellers</p>
                </div>
                <div className="p-4 bg-white rounded-lg shadow-sm">
                  <div className="text-2xl font-display text-primary mb-2">🚚</div>
                  <h4 className="font-medium text-neutral mb-1">Local Delivery</h4>
                  <p className="text-sm text-neutral-light">Pick up or have it delivered</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Start Building */}
      <section id="what-do-you-need" className="py-20 bg-slate-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-display text-neutral mb-6">Start building</h2>
          </div>
          
          <div className="space-y-4 max-w-3xl mx-auto">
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
            
            {/* Just tell us section */}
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
                      <h3 className="text-xl font-display text-neutral">Just tell us</h3>
                      <p className="text-neutral-light mt-1">Describe what you want using your voice</p>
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
                      <div className="flex justify-center">
                        <button
                          onClick={isRecording ? stopRecording : startRecording}
                          className={`w-20 h-20 rounded-full border-2 flex items-center justify-center transition-all shadow-sm ${
                            isRecording 
                              ? 'bg-red-500 border-red-500 text-white animate-pulse' 
                              : 'border-gray-300 hover:border-primary text-gray-600 hover:text-primary hover:shadow-md'
                          }`}
                        >
                          {isRecording ? <MicOff className="h-8 w-8" /> : <Mic className="h-8 w-8" />}
                        </button>
                      </div>
                      
                      <p className="text-sm text-gray-600 text-center">
                        {isRecording ? "Recording... Click to stop" : "Click to record your project description"}
                      </p>
                    
                      {transcription && (
                        <p className="text-sm text-gray-800 p-3 bg-gray-50 rounded-lg border">
                          {transcription}
                        </p>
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
                          "Continue"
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
                      <div className="flex justify-center">
                        <button
                          onClick={() => fileInputRef.current?.click()}
                          className="w-20 h-20 rounded-full border-2 border-dashed border-gray-300 hover:border-primary flex items-center justify-center transition-all shadow-sm hover:shadow-md text-gray-600 hover:text-primary"
                        >
                          <Upload className="h-8 w-8" />
                        </button>
                      </div>
                      
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handleImageUpload}
                        className="hidden"
                      />
                      
                      <p className="text-sm text-gray-600 text-center">
                        Click to upload photos (up to 3 images)
                      </p>
                      
                      {uploadedImages.length > 0 && (
                        <div className="space-y-2">
                          <p className="text-sm text-gray-800 font-medium text-center">
                            {uploadedImages.length} photo{uploadedImages.length > 1 ? 's' : ''} uploaded
                          </p>
                          <div className="grid grid-cols-3 gap-2 max-w-xs mx-auto">
                            {uploadedImages.map((file, index) => (
                              <div key={index} className="relative">
                                <img
                                  src={URL.createObjectURL(file)}
                                  alt={`Upload ${index + 1}`}
                                  className="w-full h-16 object-cover rounded border"
                                />
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      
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
          </div>
        </div>
      </section>

      {/* Builder Map */}
      <section id="builders" className="py-20 bg-slate-50">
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
