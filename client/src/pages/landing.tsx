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
    window.location.href = `/api/login?redirect=/browse-furniture?zipCode=${browseZipCode}`;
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
                Custom Furniture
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
              <div className="bg-gradient-to-br from-primary/10 to-primary/5 rounded-2xl w-32 h-32 flex items-center justify-center mx-auto mb-8 group-hover:shadow-lg transition-all duration-300 overflow-hidden">
                <svg viewBox="0 0 200 200" className="w-24 h-24">
                  {/* Workshop consultation scene */}
                  <defs>
                    <linearGradient id="skin" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#E8B896"/>
                      <stop offset="100%" stopColor="#D4A574"/>
                    </linearGradient>
                    <linearGradient id="wood" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#D2691E"/>
                      <stop offset="100%" stopColor="#A0522D"/>
                    </linearGradient>
                  </defs>
                  
                  {/* Workshop table */}
                  <rect x="20" y="120" width="160" height="60" fill="url(#wood)" rx="4"/>
                  <rect x="25" y="125" width="150" height="50" fill="#F4E4BC" rx="2"/>
                  
                  {/* Papers/sketches on table */}
                  <rect x="40" y="135" width="40" height="30" fill="white" stroke="#ccc" strokeWidth="1"/>
                  <rect x="90" y="140" width="35" height="25" fill="white" stroke="#ccc" strokeWidth="1"/>
                  <line x1="45" y1="145" x2="75" y2="145" stroke="#666" strokeWidth="1"/>
                  <line x1="45" y1="150" x2="70" y2="150" stroke="#666" strokeWidth="1"/>
                  
                  {/* Customer (left person) */}
                  <circle cx="60" cy="80" r="15" fill="url(#skin)"/>
                  <rect x="50" y="95" width="20" height="30" fill="#4A90E2" rx="3"/>
                  <rect x="45" y="105" width="30" height="8" fill="#2C5282"/>
                  
                  {/* Builder (right person) */}
                  <circle cx="130" cy="75" r="15" fill="url(#skin)"/>
                  <rect x="120" y="90" width="20" height="35" fill="#8B4513" rx="3"/>
                  <rect x="115" y="100" width="30" height="8" fill="#654321"/>
                  
                  {/* Hair */}
                  <path d="M 45 75 Q 60 65 75 75" fill="#654321"/>
                  <path d="M 115 70 Q 130 60 145 70" fill="#8B4513"/>
                  
                  {/* Arms pointing to table */}
                  <line x1="65" y1="105" x2="85" y2="125" stroke="url(#skin)" strokeWidth="4" strokeLinecap="round"/>
                  <line x1="125" y1="100" x2="105" y2="120" stroke="url(#skin)" strokeWidth="4" strokeLinecap="round"/>
                  
                  {/* Tools on wall */}
                  <rect x="170" y="30" width="25" height="80" fill="#8B7355"/>
                  <circle cx="177" cy="45" r="3" fill="#C0392B"/>
                  <rect x="179" y="55" width="6" height="15" fill="#2C3E50"/>
                  <circle cx="185" cy="75" r="4" fill="#F39C12"/>
                </svg>
              </div>
              <h3 className="text-2xl font-display text-neutral mb-4">1. Design what you are looking for</h3>
              <p className="text-neutral-light leading-relaxed">Describe your vision using AI, upload photos, or fill out a detailed form. We'll help you find the perfect builder.</p>
            </div>
            
            <div className="text-center group">
              <div className="bg-gradient-to-br from-secondary/10 to-secondary/5 rounded-2xl w-32 h-32 flex items-center justify-center mx-auto mb-8 group-hover:shadow-lg transition-all duration-300 overflow-hidden">
                <svg viewBox="0 0 200 200" className="w-24 h-24">
                  {/* Handshake scene */}
                  <defs>
                    <linearGradient id="skin1" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#E8B896"/>
                      <stop offset="100%" stopColor="#D4A574"/>
                    </linearGradient>
                    <linearGradient id="skin2" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#C4915C"/>
                      <stop offset="100%" stopColor="#A67C4A"/>
                    </linearGradient>
                  </defs>
                  
                  {/* Workshop background */}
                  <rect x="0" y="120" width="200" height="80" fill="#F5F5F5"/>
                  <rect x="10" y="140" width="180" height="40" fill="#E8E8E8"/>
                  
                  {/* Left person (customer) */}
                  <ellipse cx="70" cy="60" rx="12" ry="15" fill="url(#skin1)"/>
                  <rect x="58" y="75" width="24" height="40" fill="#2C5282" rx="4"/>
                  <path d="M 58 85 Q 70 80 82 85" fill="#1A365D"/>
                  
                  {/* Right person (builder) */}
                  <ellipse cx="130" cy="60" rx="12" ry="15" fill="url(#skin2)"/>
                  <rect x="118" y="75" width="24" height="40" fill="#8B4513" rx="4"/>
                  <path d="M 118 85 Q 130 80 142 85" fill="#654321"/>
                  
                  {/* Hair */}
                  <path d="M 58 50 Q 70 45 82 50 Q 76 55 70 55 Q 64 55 58 50" fill="#654321"/>
                  <path d="M 118 50 Q 130 45 142 50 Q 136 55 130 55 Q 124 55 118 50" fill="#4A4A4A"/>
                  
                  {/* Handshake */}
                  <ellipse cx="100" cy="95" rx="18" ry="12" fill="url(#skin1)" transform="rotate(10 100 95)"/>
                  <ellipse cx="100" cy="95" rx="18" ry="12" fill="url(#skin2)" transform="rotate(-10 100 95)" opacity="0.8"/>
                  
                  {/* Arms */}
                  <rect x="82" y="85" width="18" height="8" fill="url(#skin1)" transform="rotate(10 91 89)"/>
                  <rect x="100" y="85" width="18" height="8" fill="url(#skin2)" transform="rotate(-10 109 89)"/>
                  
                  {/* Workshop tools in background */}
                  <rect x="20" y="130" width="4" height="20" fill="#8B4513"/>
                  <circle cx="22" cy="128" r="2" fill="#C0392B"/>
                  <rect x="175" y="125" width="20" height="25" fill="#D2691E"/>
                </svg>
              </div>
              <h3 className="text-2xl font-display text-neutral mb-4">2. Connect with a builder</h3>
              <p className="text-neutral-light leading-relaxed">Work directly with skilled local craftspeople. Collaborate on design, materials, and pricing through our platform.</p>
            </div>
            
            <div className="text-center group">
              <div className="bg-gradient-to-br from-wood/10 to-wood/5 rounded-2xl w-32 h-32 flex items-center justify-center mx-auto mb-8 group-hover:shadow-lg transition-all duration-300 overflow-hidden">
                <svg viewBox="0 0 200 200" className="w-24 h-24">
                  {/* Builder working scene */}
                  <defs>
                    <linearGradient id="woodGrain" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#DEB887"/>
                      <stop offset="50%" stopColor="#D2691E"/>
                      <stop offset="100%" stopColor="#A0522D"/>
                    </linearGradient>
                  </defs>
                  
                  {/* Workshop floor */}
                  <rect x="0" y="140" width="200" height="60" fill="#E8E8E8"/>
                  
                  {/* Workbench */}
                  <rect x="30" y="120" width="140" height="20" fill="url(#woodGrain)"/>
                  <rect x="35" y="140" width="10" height="40" fill="#8B4513"/>
                  <rect x="155" y="140" width="10" height="40" fill="#8B4513"/>
                  
                  {/* Furniture piece being built */}
                  <rect x="80" y="100" width="40" height="20" fill="url(#woodGrain)" rx="2"/>
                  <rect x="85" y="80" width="30" height="20" fill="#D2691E" rx="1"/>
                  <rect x="85" y="75" width="30" height="5" fill="#8B4513"/>
                  
                  {/* Builder person */}
                  <circle cx="120" cy="50" r="12" fill="#E8B896"/>
                  <rect x="110" y="62" width="20" height="35" fill="#654321" rx="3"/>
                  <rect x="105" y="72" width="30" height="6" fill="#4A4A4A"/>
                  
                  {/* Hair and cap */}
                  <path d="M 108 45 Q 120 40 132 45 Q 126 50 120 50 Q 114 50 108 45" fill="#8B4513"/>
                  <ellipse cx="120" cy="45" rx="15" ry="8" fill="#2C5282"/>
                  
                  {/* Arms working */}
                  <ellipse cx="105" cy="75" rx="4" ry="12" fill="#E8B896" transform="rotate(-20 105 75)"/>
                  <ellipse cx="135" cy="75" rx="4" ry="12" fill="#E8B896" transform="rotate(20 135 75)"/>
                  
                  {/* Tool in hand */}
                  <rect x="95" y="85" width="15" height="3" fill="#8B4513" transform="rotate(-15 102 86)"/>
                  <rect x="92" y="83" width="6" height="7" fill="#C0392B" transform="rotate(-15 95 86)"/>
                  
                  {/* Wood shavings */}
                  <circle cx="70" cy="130" r="1.5" fill="#DEB887"/>
                  <circle cx="145" cy="135" r="1" fill="#D2691E"/>
                  <circle cx="90" cy="125" r="1" fill="#F4A460"/>
                  
                  {/* Wall-mounted tools */}
                  <rect x="10" y="40" width="3" height="20" fill="#8B4513"/>
                  <rect x="15" y="45" width="3" height="15" fill="#2C3E50"/>
                  <circle cx="20" cy="50" r="2" fill="#F39C12"/>
                </svg>
              </div>
              <h3 className="text-2xl font-display text-neutral mb-4">3. Get it built and delivered</h3>
              <p className="text-neutral-light leading-relaxed">Monitor progress with real-time updates. Make secure payments at milestones and schedule delivery.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Start Building */}
      <section id="what-do-you-need" className="py-20 bg-white">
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
            <h2 className="text-4xl md:text-5xl font-display text-neutral mb-6">Find Builders Near You</h2>
            <p className="text-xl text-neutral-light max-w-3xl mx-auto leading-relaxed">
              Discover talented craftspeople within a 50-mile radius. Click on any pin to view their profile and start your project.
            </p>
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
