import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import BuilderMap from "@/components/builder-map-new";
import { FurnitureExplorer } from "@/components/furniture-explorer";
import { UnifiedHeader } from "@/components/unified-header";
import { VideoBackground } from "@/components/video-background";
import { Hammer, Search, Star, MapPin, ArrowRight, Users, Calendar, CreditCard, Mic, MicOff, Loader2, Table, Home, Package, Camera, Upload, ChevronDown, ChevronUp, PenTool, Heart, Palette, Vote, DollarSign, Type, Image, Truck, CheckCircle, ClipboardList } from "lucide-react";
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
    window.location.href = "/api/login";
  };

  const furnitureOptions = [
    { id: "dining-table",  label: "Dining Table",       emoji: "🍽️" },
    { id: "coffee-table",  label: "Coffee Table",        emoji: "☕" },
    { id: "desk",          label: "Desk / Workstation",  emoji: "💻" },
    { id: "bed-frame",     label: "Bed Frame",           emoji: "🛏️" },
    { id: "shelving",      label: "Shelving / Bookcase", emoji: "📚" },
    { id: "cabinet",       label: "Cabinet / Storage",   emoji: "🗄️" },
    { id: "chair",         label: "Chair / Seating",     emoji: "🪑" },
    { id: "bench",         label: "Bench",               emoji: "🪵" },
    { id: "outdoor",       label: "Outdoor Furniture",   emoji: "🌿" },
    { id: "builtin",       label: "Custom Built-in",     emoji: "🏠" },
    { id: "other",         label: "Other",               emoji: "✨" },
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
    window.location.href = `/api/login?returnTo=${encodeURIComponent(redirectUrl)}`;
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
        window.location.href = `/api/login?returnTo=${encodeURIComponent(redirectUrl)}`;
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
    window.location.href = `/api/login?returnTo=${encodeURIComponent(redirectUrl)}`;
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
    window.location.href = `/api/login?returnTo=${encodeURIComponent(redirectUrl)}`;
  };

  // Builder count near entered ZIP
  const { data: nearbyBuilders } = useQuery<any[]>({
    queryKey: ['/api/builders', zipCode],
    enabled: zipCode.length === 5,
  });
  const localBuilderCount = nearbyBuilders?.length ?? 0;

  // Live feed items
  const feedItems = [
    { icon: Hammer,       text: 'A custom walnut dining table order was placed in Austin, TX',        time: '2m ago'  },
    { icon: CheckCircle,  text: 'A craftsman completed a built-in bookcase in Brooklyn, NY',          time: '11m ago' },
    { icon: Star,         text: 'A buyer left a 5-star review for a hand-built media console',        time: '18m ago' },
    { icon: ClipboardList,text: 'A quote was accepted for a custom bed frame in Denver, CO',          time: '34m ago' },
    { icon: Hammer,       text: 'A builder joined the platform in Portland, OR',                     time: '1h ago'  },
    { icon: CheckCircle,  text: 'A cedar outdoor table was delivered in San Francisco, CA',           time: '2h ago'  },
  ];

  return (
    <div className="min-h-screen bg-background">
      <UnifiedHeader />

      {/* Hero Section — shorter banner, no steps */}
      <section className="relative">
        <div className="h-[280px] relative bg-stone-800">
          <VideoBackground />
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex items-center">
            <div className="text-white max-w-2xl">
              <h1 className="text-4xl md:text-6xl font-display mb-3 leading-tight">
                Furniture Built for You
              </h1>
              <p className="text-base md:text-lg text-gray-200 font-light leading-relaxed">
                Custom pieces from local craftspeople — designed, built, and delivered.
              </p>
            </div>
          </div>
        </div>
      </section>



      {/* How it works — vertical step layout with interaction in Design row */}
      <section id="what-do-you-need" className="py-8 bg-white">
        <div className="max-w-xl mx-auto px-6">

          {/* Single heading */}
          <div className="text-center mb-6">
            <h2 className="text-xl md:text-2xl font-display text-neutral">How it works</h2>
          </div>

          {/* Vertical steps — each row: left=step info, right=action area */}
          <div className="space-y-0">

            {/* Step 1: Design */}
            <div className="flex gap-3 pb-5">
              {/* Col 1: icon + connector */}
              <div className="flex flex-col items-center flex-shrink-0">
                <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center">
                  <PenTool className="h-4 w-4 text-primary" />
                </div>
                <div className="w-px flex-1 bg-gray-200 mt-2" />
              </div>
              {/* Col 2: label + desc (narrow) */}
              <div className="w-24 flex-shrink-0 pt-1.5">
                <div className="text-sm font-semibold text-neutral">Design</div>
                <div className="text-[11px] text-neutral-light leading-snug mt-0.5">Tell us what you have in mind.</div>
              </div>
              {/* Col 3: action area */}
              <div className="flex-1 pb-2">
                {/* ZIP */}
                <div className="relative mb-2">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
                  <Input
                    placeholder="Enter your ZIP code"
                    value={zipCode}
                    onChange={(e) => setZipCode(e.target.value.replace(/\D/g, '').slice(0, 5))}
                    className="pl-9 h-10 text-sm rounded-xl border-gray-200 bg-gray-50 focus:bg-white"
                    maxLength={5}
                  />
                </div>
                {zipCode.length === 5 && localBuilderCount > 0 && (
                  <p className="text-xs text-primary mb-2 font-medium">
                    {localBuilderCount} builder{localBuilderCount !== 1 ? 's' : ''} near you — ready to build
                  </p>
                )}
                {zipCode.length === 5 && localBuilderCount === 0 && (
                  <p className="text-xs text-gray-400 mb-2">Checking your area…</p>
                )}

                {/* Select / Talk / Show — only after ZIP */}
                {zipCode.length === 5 && (
                  <>
                    <div className="grid grid-cols-3 gap-2 mb-2">
                      {([
                        { id: 'type', label: 'Select',  icon: Type,  active: 'border-primary/40 bg-primary/5',    ic: 'text-primary',   ring: 'bg-primary/10'   },
                        { id: 'talk', label: 'Talk it', icon: Mic,   active: 'border-secondary/40 bg-secondary/5', ic: 'text-secondary', ring: 'bg-secondary/10' },
                        { id: 'show', label: 'Show it', icon: Image, active: 'border-wood/40 bg-wood/5',           ic: 'text-wood',      ring: 'bg-wood/10'      },
                      ] as const).map((opt) => {
                        const Icon = opt.icon;
                        const on = expandedOption === opt.id;
                        return (
                          <button
                            key={opt.id}
                            onClick={() => setExpandedOption(on ? null : opt.id)}
                            className={`flex flex-col items-center gap-1.5 py-3 px-2 rounded-xl border transition-all duration-200 ${
                              on ? opt.active + ' shadow-sm' : 'border-gray-100 hover:border-gray-200 hover:bg-gray-50/60'
                            }`}
                          >
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${on ? opt.ring : 'bg-gray-100'}`}>
                              <Icon className={`h-4 w-4 ${on ? opt.ic : 'text-gray-400'}`} />
                            </div>
                            <span className={`text-xs font-medium tracking-wide ${on ? opt.ic : 'text-gray-500'}`}>
                              {opt.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Expanded: Type */}
                    {expandedOption === 'type' && (
                      <div className="mt-2 p-4 bg-white rounded-2xl border border-gray-200 space-y-3 shadow-sm">
                        <div className="flex items-center gap-2">
                          <div className="flex gap-1">
                            {[1,2,3,4].map((s) => (
                              <div key={s} className={`h-1.5 rounded-full transition-all ${s === 1 ? 'w-8 bg-primary' : 'w-5 bg-gray-200'}`} />
                            ))}
                          </div>
                          <span className="text-[10px] text-gray-400">Step 1 of 4</span>
                        </div>
                        <div>
                          <h3 className="text-sm font-semibold text-neutral">What are you building?</h3>
                          <p className="text-xs text-gray-400 mt-0.5">Choose the type of furniture you want made.</p>
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                          {furnitureOptions.map((option) => (
                            <button
                              key={option.id}
                              onClick={() => handleFurnitureSelect(option.id)}
                              className={`p-3 rounded-xl border text-center transition-all ${
                                selectedFurniture === option.id
                                  ? 'border-primary/60 bg-primary/5 ring-1 ring-primary/20'
                                  : 'border-gray-200 bg-white hover:border-gray-300'
                              }`}
                            >
                              <span className="text-xl block mb-1">{option.emoji}</span>
                              <span className={`text-[11px] font-medium leading-tight block ${selectedFurniture === option.id ? 'text-primary' : 'text-gray-600'}`}>
                                {option.label}
                              </span>
                            </button>
                          ))}
                        </div>
                        <Button
                          onClick={handleSpellItOutContinue}
                          disabled={!selectedFurniture}
                          className="w-full h-10 text-sm rounded-xl bg-primary hover:bg-primary/90 text-white disabled:opacity-40"
                        >
                          Continue →
                        </Button>
                      </div>
                    )}

                    {/* Expanded: Talk */}
                    {expandedOption === 'talk' && (
                      <div className="mt-2 p-4 bg-gray-50/80 rounded-2xl border border-gray-100 space-y-3">
                        <VoiceRecorder onRecordingComplete={(blob) => setAudioBlob(blob)} isAnalyzing={speechAnalysisMutation.isPending} />
                        {transcription && (
                          <div className="p-3 bg-white rounded-xl border border-gray-100">
                            <p className="text-sm text-gray-600 italic">"{transcription}"</p>
                          </div>
                        )}
                        <Button onClick={handleJustTellUsContinue} disabled={speechAnalysisMutation.isPending} variant="outline" className="w-full h-10 text-sm rounded-xl border-secondary/30 text-secondary hover:bg-secondary/5">
                          {speechAnalysisMutation.isPending ? <><Loader2 className="h-3 w-3 mr-2 animate-spin" />Analyzing…</> : 'Continue'}
                        </Button>
                      </div>
                    )}

                    {/* Expanded: Show */}
                    {expandedOption === 'show' && (
                      <div className="mt-2 p-4 bg-gray-50/80 rounded-2xl border border-gray-100 space-y-3">
                        <PhotoUpload onPhotosSelected={(files) => setUploadedImages(files)} maxFiles={3} />
                        <Button onClick={handleUploadImagesContinue} variant="outline" className="w-full h-10 text-sm rounded-xl border-wood/30 text-wood hover:bg-wood/5">
                          Continue
                        </Button>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>

            {/* Step 2: Connect */}
            <div className="flex gap-3 pb-5">
              <div className="flex flex-col items-center flex-shrink-0">
                <div className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center">
                  <Users className="h-4 w-4 text-gray-400" />
                </div>
                <div className="w-px flex-1 bg-gray-200 mt-2" />
              </div>
              <div className="w-24 flex-shrink-0 pt-1.5">
                <div className="text-sm font-semibold text-neutral">Connect</div>
                <div className="text-[11px] text-neutral-light leading-snug mt-0.5">Match with local craftspeople.</div>
              </div>
              <div className="flex-1 pt-1">
                <button className="w-full h-9 rounded-xl border border-dashed border-gray-300 text-xs text-gray-400 hover:border-gray-400 hover:text-gray-500 transition-colors">
                  Add Substeps
                </button>
              </div>
            </div>

            {/* Step 3: Build */}
            <div className="flex gap-3 pb-5">
              <div className="flex flex-col items-center flex-shrink-0">
                <div className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center">
                  <Hammer className="h-4 w-4 text-gray-400" />
                </div>
                <div className="w-px flex-1 bg-gray-200 mt-2" />
              </div>
              <div className="w-24 flex-shrink-0 pt-1.5">
                <div className="text-sm font-semibold text-neutral">Build</div>
                <div className="text-[11px] text-neutral-light leading-snug mt-0.5">Your builder creates it.</div>
              </div>
              <div className="flex-1 pt-1">
                <button className="w-full h-9 rounded-xl border border-dashed border-gray-300 text-xs text-gray-400 hover:border-gray-400 hover:text-gray-500 transition-colors">
                  Add Substeps
                </button>
              </div>
            </div>

            {/* Step 4: Receive */}
            <div className="flex gap-3">
              <div className="flex flex-col items-center flex-shrink-0">
                <div className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center">
                  <Truck className="h-4 w-4 text-gray-400" />
                </div>
              </div>
              <div className="w-24 flex-shrink-0 pt-1.5">
                <div className="text-sm font-semibold text-neutral">Receive</div>
                <div className="text-[11px] text-neutral-light leading-snug mt-0.5">Finished & delivered to you.</div>
              </div>
              <div className="flex-1 pt-1">
                <button className="w-full h-9 rounded-xl border border-dashed border-gray-300 text-xs text-gray-400 hover:border-gray-400 hover:text-gray-500 transition-colors">
                  Add Substeps
                </button>
              </div>
            </div>

          </div>{/* end space-y-0 */}
        </div>
      </section>

      {/* Live Feed */}
      <section className="py-12 bg-gray-50 border-t border-gray-200">
        <div className="max-w-xl mx-auto px-6">
          <div className="flex items-center justify-between mb-5">
            <p className="text-[10px] tracking-widest uppercase text-gray-400">Live activity</p>
            <div className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
              <span className="text-xs text-gray-400">Live</span>
            </div>
          </div>
          <div className="space-y-2">
            {feedItems.map((item, i) => (
              <div key={i} className="flex items-center gap-3 p-3 bg-white rounded-xl border border-gray-100">
                <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <item.icon className="h-3.5 w-3.5 text-primary" />
                </div>
                <span className="text-xs text-gray-600 flex-1 leading-relaxed">{item.text}</span>
                <span className="text-xs text-gray-400 flex-shrink-0 ml-2">{item.time}</span>
              </div>
            ))}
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
