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
import { Hammer, Search, Star, MapPin, ArrowRight, Users, Calendar, CreditCard, Mic, MicOff, Loader2, Table, Home, Package, Camera, Upload, ChevronDown, ChevronUp, PenTool, Heart, Palette, Vote, DollarSign, Type, Image } from "lucide-react";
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
      <section id="what-do-you-need" className="py-16 bg-white">
        <div className="max-w-2xl mx-auto px-6">

          {/* Heading */}
          <div className="text-center mb-10">
            <p className="text-xs tracking-widest uppercase text-gray-400 mb-3">Get started</p>
            <h2 className="text-2xl md:text-3xl font-display text-neutral">Start Building</h2>
          </div>

          {/* Three option buttons */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-2">
            {([
              { id: 'text', label: 'Text', icon: Type,   ring: 'bg-primary/8',   active: 'border-primary/40 bg-primary/5',   iconActive: 'text-primary',   labelActive: 'text-primary'   },
              { id: 'talk', label: 'Talk', icon: Mic,    ring: 'bg-secondary/8', active: 'border-secondary/40 bg-secondary/5', iconActive: 'text-secondary', labelActive: 'text-secondary' },
              { id: 'show', label: 'Show', icon: Image,  ring: 'bg-wood/8',      active: 'border-wood/40 bg-wood/5',          iconActive: 'text-wood',      labelActive: 'text-wood'      },
            ] as const).map((opt) => {
              const Icon = opt.icon;
              const on = expandedOption === opt.id;
              return (
                <button
                  key={opt.id}
                  onClick={() => setExpandedOption(on ? null : opt.id)}
                  className={`flex flex-col items-center gap-2 py-5 px-3 rounded-2xl border transition-all duration-200 ${
                    on ? opt.active + ' shadow-sm' : 'border-gray-100 hover:border-gray-200 hover:bg-gray-50/60'
                  } ${opt.id === 'show' ? 'col-span-2 md:col-span-1' : ''}`}
                >
                  <div className={`w-11 h-11 rounded-full flex items-center justify-center transition-colors ${on ? opt.ring : 'bg-gray-100'}`}>
                    <Icon className={`h-5 w-5 transition-colors ${on ? opt.iconActive : 'text-gray-400'}`} />
                  </div>
                  <span className={`text-sm font-medium tracking-wide transition-colors ${on ? opt.labelActive : 'text-gray-500'}`}>
                    {opt.label}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Expanded: Text */}
          {expandedOption === 'text' && (
            <div className="mt-4 p-5 bg-gray-50/80 rounded-2xl border border-gray-100 space-y-3 animate-in fade-in duration-200">
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                {furnitureOptions.map((option) => {
                  const IconComponent = option.icon;
                  return (
                    <button
                      key={option.id}
                      onClick={() => handleFurnitureSelect(option.id)}
                      className={`p-3 rounded-xl border text-center transition-all ${
                        selectedFurniture === option.id
                          ? 'border-primary/50 bg-primary/5 text-primary'
                          : 'border-gray-200 bg-white hover:border-primary/30 text-gray-500 hover:text-primary'
                      }`}
                    >
                      <IconComponent className="h-5 w-5 mx-auto mb-1" />
                      <span className="text-xs font-medium">{option.label}</span>
                    </button>
                  );
                })}
              </div>
              <Input
                placeholder="Enter ZIP code"
                value={zipCode}
                onChange={(e) => setZipCode(e.target.value)}
                className="h-10 text-sm bg-white border-gray-200 rounded-xl"
              />
              <Button
                onClick={handleSpellItOutContinue}
                variant="outline"
                className="w-full h-10 text-sm rounded-xl border-primary/30 text-primary hover:bg-primary/5"
              >
                Continue
              </Button>
            </div>
          )}

          {/* Expanded: Talk */}
          {expandedOption === 'talk' && (
            <div className="mt-4 p-5 bg-gray-50/80 rounded-2xl border border-gray-100 space-y-3 animate-in fade-in duration-200">
              <VoiceRecorder
                onRecordingComplete={(blob) => setAudioBlob(blob)}
                isAnalyzing={speechAnalysisMutation.isPending}
              />
              {transcription && (
                <div className="p-3 bg-white rounded-xl border border-gray-100">
                  <p className="text-sm text-gray-600 italic">"{transcription}"</p>
                </div>
              )}
              <Input
                placeholder="Enter ZIP code"
                value={zipCode}
                onChange={(e) => setZipCode(e.target.value)}
                className="h-10 text-sm bg-white border-gray-200 rounded-xl"
              />
              <Button
                onClick={handleJustTellUsContinue}
                disabled={speechAnalysisMutation.isPending}
                variant="outline"
                className="w-full h-10 text-sm rounded-xl border-secondary/30 text-secondary hover:bg-secondary/5"
              >
                {speechAnalysisMutation.isPending ? (
                  <><Loader2 className="h-3 w-3 mr-2 animate-spin" />Analyzing…</>
                ) : 'Continue'}
              </Button>
            </div>
          )}

          {/* Expanded: Show */}
          {expandedOption === 'show' && (
            <div className="mt-4 p-5 bg-gray-50/80 rounded-2xl border border-gray-100 space-y-3 animate-in fade-in duration-200">
              <PhotoUpload
                onPhotosSelected={(files) => setUploadedImages(files)}
                maxFiles={3}
              />
              <Input
                placeholder="Enter ZIP code"
                value={zipCode}
                onChange={(e) => setZipCode(e.target.value)}
                className="h-10 text-sm bg-white border-gray-200 rounded-xl"
              />
              <Button
                onClick={handleUploadImagesContinue}
                variant="outline"
                className="w-full h-10 text-sm rounded-xl border-wood/30 text-wood hover:bg-wood/5"
              >
                Continue
              </Button>
            </div>
          )}

          {/* Workflow */}
          <div className="mt-14 pt-10 border-t border-gray-100">
            <p className="text-[10px] tracking-widest uppercase text-gray-400 text-center mb-8">How it works</p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-8">
              {[
                { n: '01', title: 'Describe', body: 'Text, talk, or show us what you have in mind.' },
                { n: '02', title: 'Match',    body: 'We connect you with local craftspeople who can build it.' },
                { n: '03', title: 'Agree',    body: 'Review quotes and plans before anything starts.' },
                { n: '04', title: 'Receive',  body: 'Your piece is built, finished, and delivered.' },
              ].map((step) => (
                <div key={step.n}>
                  <div className="text-4xl font-display text-gray-100 leading-none mb-2 select-none">{step.n}</div>
                  <div className="text-sm font-semibold text-neutral mb-1">{step.title}</div>
                  <div className="text-xs text-neutral-light leading-relaxed">{step.body}</div>
                </div>
              ))}
            </div>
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
