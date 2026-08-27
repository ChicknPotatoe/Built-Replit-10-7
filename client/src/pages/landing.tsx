import { useState, useRef, useEffect } from "react";
import { useLocation } from "wouter";
import { BrandLogo } from "@/components/brand-logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import BuilderMap from "@/components/builder-map-new";
import FilterableBuilderMap from "@/components/filterable-builder-map";
import { FurnitureExplorer } from "@/components/furniture-explorer";
import { UnifiedHeader } from "@/components/unified-header";
import { VideoBackground } from "@/components/video-background";
import { Hammer, Search, MapPin, ArrowRight, Users, Calendar, CreditCard, Mic, MicOff, Loader2, Table, Home, Package, Camera, Upload, ChevronDown, ChevronUp, PenTool, Heart, Palette, Vote, DollarSign, Type, Image, Truck, CheckCircle, ClipboardList, Share2, ChevronLeft, ChevronRight, ThumbsUp } from "lucide-react";
import { SaveButton } from "@/components/save-button";
import { AuthGateModal } from "@/components/auth-gate-modal";
import { useAuth } from "@/hooks/useAuth";
import { VoiceRecorder } from "@/components/voice-recorder";
import { PhotoUpload } from "@/components/photo-upload";

function DiscoverGrid() {
  const { data: items = [], isLoading } = useQuery({
    queryKey: ["/api/discover"],
    queryFn: () => fetch("/api/discover?limit=8").then((r) => r.json()),
    staleTime: 60000,
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
        {[...Array(8)].map((_, i) => (
          <div key={i} className="rounded-2xl bg-gray-200 aspect-[4/3] animate-pulse" />
        ))}
      </div>
    );
  }

  if (!items.length) {
    return (
      <div className="text-center py-12 text-gray-400 text-sm">
        No pieces to show yet — check back soon.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
      {items.map((item: any) => (
        <DiscoverCard key={`${item.itemType}-${item.id}`} item={item} />
      ))}
    </div>
  );
}

function DiscoverCard({ item }: { item: any }) {
  const [photoIdx, setPhotoIdx] = useState(0);
  const [shareGate, setShareGate] = useState(false);
  const { isAuthenticated } = useAuth();

  const photos: string[] = [
    item.imageUrl,
    ...(item.additionalImages || []),
  ].filter(Boolean);

  const prev = (e: React.MouseEvent) => {
    e.preventDefault(); e.stopPropagation();
    setPhotoIdx((i) => (i - 1 + photos.length) % photos.length);
  };
  const next = (e: React.MouseEvent) => {
    e.preventDefault(); e.stopPropagation();
    setPhotoIdx((i) => (i + 1) % photos.length);
  };

  const handleShare = (e: React.MouseEvent) => {
    e.preventDefault(); e.stopPropagation();
    if (!isAuthenticated) { setShareGate(true); return; }
    if (navigator.share) {
      navigator.share({ title: item.title, url: window.location.href });
    } else {
      navigator.clipboard.writeText(window.location.href);
    }
  };

  return (
    <div className="group rounded-2xl overflow-hidden border border-gray-100 bg-white hover:shadow-md transition-shadow cursor-pointer">
      <div className="relative aspect-[4/3] overflow-hidden bg-gray-100">
        {photos.length > 0 ? (
          <img
            src={photos[photoIdx]}
            alt={item.title}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <Package className="h-8 w-8 text-gray-300" />
          </div>
        )}

        {/* Photo nav dots */}
        {photos.length > 1 && (
          <>
            <button onClick={prev} className="absolute left-2 top-1/2 -translate-y-1/2 w-6 h-6 bg-white/90 rounded-full flex items-center justify-center shadow opacity-0 group-hover:opacity-100 transition-opacity">
              <ChevronLeft className="h-3.5 w-3.5 text-neutral" />
            </button>
            <button onClick={next} className="absolute right-10 top-1/2 -translate-y-1/2 w-6 h-6 bg-white/90 rounded-full flex items-center justify-center shadow opacity-0 group-hover:opacity-100 transition-opacity">
              <ChevronRight className="h-3.5 w-3.5 text-neutral" />
            </button>
            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1">
              {photos.map((_, i) => (
                <div key={i} className={`h-1 w-1 rounded-full transition-colors ${i === photoIdx ? 'bg-white' : 'bg-white/50'}`} />
              ))}
            </div>
          </>
        )}

        {/* Action buttons top-right */}
        <div className="absolute top-2 right-2 flex flex-col gap-1.5">
          <SaveButton itemType={item.itemType} itemId={item.id} size="sm" />
          <button
            onClick={handleShare}
            className="w-7 h-7 rounded-full bg-white/90 backdrop-blur-sm shadow-sm flex items-center justify-center hover:scale-110 transition-all"
            aria-label="Share"
          >
            <Share2 className="h-3.5 w-3.5 text-neutral/70" />
          </button>
        </div>

        {/* Type badge */}
        <div className="absolute top-2 left-2">
          <span className="text-[10px] font-medium bg-white/90 backdrop-blur-sm text-neutral px-2 py-0.5 rounded-full">
            {item.itemType === 'portfolio_item' ? 'Built' : 'For Sale'}
          </span>
        </div>
      </div>

      <div className="p-3">
        <h3 className="text-sm font-medium text-neutral line-clamp-1">{item.title}</h3>
        {item.builderName && (
          <p className="text-xs text-gray-400 mt-0.5">by {item.builderName}</p>
        )}
        {item.price && (
          <p className="text-xs font-semibold text-primary mt-1">
            ${Number(item.price).toLocaleString()}
          </p>
        )}
      </div>

      <AuthGateModal open={shareGate} onClose={() => setShareGate(false)} action="share" />
    </div>
  );
}

export default function Landing() {
  const [, navigate] = useLocation();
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
    
    // Let visitors complete the request before authentication.
    const params = new URLSearchParams({
      type: selectedFurniture.replace(/-/g, '_'),
      zipCode: zipCode,
      method: 'form'
    });
    navigate(`/create-order?${params.toString()}`);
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
        navigate(`/create-order?${params.toString()}`);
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
    
    // Let visitors complete the request before authentication.
    const params = new URLSearchParams({
      type: "photo_upload",
      zipCode: zipCode,
      method: 'upload'
    });
    navigate(`/create-order?${params.toString()}`);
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
    queryFn: async () => {
      const response = await fetch(`/api/builders?zipCode=${encodeURIComponent(zipCode)}`);
      if (!response.ok) throw new Error("Failed to find nearby makers");
      const data = await response.json();
      return Array.isArray(data) ? data : (data.builders || []);
    },
    enabled: zipCode.length === 5,
  });
  const localBuilderCount = nearbyBuilders?.length ?? 0;

  // Live feed items
  const feedItems = [
    { icon: Hammer,       text: 'A custom walnut dining table order was placed in Austin, TX',        time: '2m ago'  },
    { icon: CheckCircle,  text: 'A craftsman completed a built-in bookcase in Brooklyn, NY',          time: '11m ago' },
    { icon: ThumbsUp,     text: 'A buyer confirmed quality & timing for a hand-built media console',   time: '18m ago' },
    { icon: ClipboardList,text: 'A quote was accepted for a custom bed frame in Denver, CO',          time: '34m ago' },
    { icon: Hammer,       text: 'A builder joined the platform in Portland, OR',                     time: '1h ago'  },
    { icon: CheckCircle,  text: 'A cedar outdoor table was delivered in San Francisco, CA',           time: '2h ago'  },
  ];

  return (
    <div className="min-h-screen bg-background">
      <UnifiedHeader />

      {/* Hero Section — shorter banner, no steps */}
      <section className="relative">
        <div className="min-h-[340px] relative">
          <VideoBackground />
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 min-h-[340px] flex items-center">
            <div className="text-white max-w-2xl">
              <h1 className="text-4xl md:text-6xl font-display mb-3 leading-tight">
                Furniture Built for You
              </h1>
              <p className="text-base md:text-lg text-gray-200 font-light leading-relaxed">
                Custom pieces from local craftspeople — designed, built, and delivered.
              </p>
              <div className="mt-6 max-w-md">
                <p className="text-xs font-semibold uppercase tracking-widest text-white/75 mb-2">Start your custom order</p>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500 pointer-events-none" />
                    <Input
                      aria-label="Delivery ZIP code"
                      placeholder="Enter your ZIP code"
                      value={zipCode}
                      onChange={(e) => setZipCode(e.target.value.replace(/\D/g, '').slice(0, 5))}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && zipCode.length === 5) {
                          navigate(`/create-order?zipCode=${zipCode}`);
                        }
                      }}
                      className="pl-9 h-11 text-sm rounded-xl border-white/20 bg-white text-neutral placeholder:text-gray-400 focus:bg-white"
                      maxLength={5}
                    />
                  </div>
                  <Button
                    onClick={() => {
                      if (zipCode.length === 5) navigate(`/create-order?zipCode=${zipCode}`);
                    }}
                    disabled={zipCode.length < 5}
                    className="h-11 px-5 text-sm rounded-xl bg-primary hover:bg-primary/90 text-white disabled:opacity-50 shrink-0"
                  >
                    Build It <ArrowRight className="h-4 w-4 ml-1.5" />
                  </Button>
                </div>
                {zipCode.length === 5 && localBuilderCount > 0 && (
                  <p className="text-xs text-white/80 mt-2">
                    {localBuilderCount} maker{localBuilderCount !== 1 ? 's' : ''} near you
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why Get It Built + How it works — stacked, each horizontal on mobile */}
      <section className="py-10 bg-[#fafaf9] border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-6">

          {/* ── Why Get It Built ── */}
          <div className="mb-10">
            <p className="text-[10px] tracking-widest uppercase text-gray-400 mb-1">Why custom</p>
            <h2 className="font-display text-xl text-neutral mb-4">Why Get It Built</h2>

            <div className="grid grid-cols-3 gap-3">
              {[
                {
                  photo: "https://thumbs.dreamstime.com/b/carpenter-laptop-people-workshop-handshake-cooperation-production-process-shaking-hands-furniture-carpenter-laptop-443225559.jpg",
                  title: "Keep it local.",
                  body: "Your maker is your neighbor — not an algorithm.",
                  cta: "Meet the makers →",
                  href: "/builders",
                },
                {
                  photo: "https://i.etsystatic.com/38842234/r/il/d62f31/7557537101/il_794xN.7557537101_gwcg.jpg",
                  title: "Buy once. Keep forever.",
                  body: "Handcrafted earns stories and outlasts trends.",
                  cta: "See work →",
                  href: "/browse-built",
                },
                {
                  photo: "https://woodnbits.com/wp-content/uploads/2026/04/eco_friendly_reclaimed_wood_use_h7ay0.jpg",
                  title: "Less waste.",
                  body: "Less waste of materials — and your money.",
                  cta: "How it works →",
                  href: "#what-do-you-need",
                },
              ].map((card) => (
                <a key={card.title} href={card.href}
                  className="relative rounded-2xl overflow-hidden flex flex-col shadow-sm group"
                  style={{ minHeight: 200 }}
                >
                  <img
                    src={card.photo}
                    alt={card.title}
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
                  <div className="relative mt-auto p-3">
                    <h3 className="font-display text-[13px] text-white leading-snug">{card.title}</h3>
                    <p className="text-[10px] text-white/75 leading-relaxed mt-0.5">{card.body}</p>
                    <span className="text-[10px] text-white/60 mt-1 block group-hover:text-white/90 transition-colors">{card.cta}</span>
                  </div>
                </a>
              ))}
            </div>
          </div>

          {/* ── How it works — 3 steps ── */}
          <div id="what-do-you-need">
            <p className="text-[10px] tracking-widest uppercase text-gray-400 mb-1">The process</p>
            <h2 className="font-display text-xl text-neutral mb-4">How it works</h2>

            {/* 3 steps — always 3-col grid */}
            <div className="grid grid-cols-3 gap-3 mb-6">
              {[
                {
                  num: "1", label: "Design",
                  desc: "Tell us what you want — type it, say it, or show a photo.",
                  photo: "https://woodworkingplanshq.com/wp-content/uploads/2024/09/draw-furniture-plans.png",
                },
                {
                  num: "2", label: "Build",
                  desc: "A local craftsperson creates your piece with care.",
                  photo: "https://images.pexels.com/photos/6790065/pexels-photo-6790065.jpeg?auto=compress&cs=tinysrgb&w=900",
                },
                {
                  num: "3", label: "Deliver",
                  desc: "Your finished piece arrives, ready for your home.",
                  photo: "https://media.istockphoto.com/id/1193079766/photo/loading-furniture-into-removal-truck.jpg?s=612x612&w=0&k=20&c=EKHZ70dKjC8DtBOMwi01SeQXBcnH3tFvJuQKtT4oL_Y=",
                },
              ].map((step) => (
                <div key={step.label}
                  className="relative rounded-2xl overflow-hidden shadow-sm"
                  style={{ minHeight: 200 }}
                >
                  <img
                    src={step.photo}
                    alt={step.label}
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-black/10" />
                  <div className="relative h-full flex flex-col p-3">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-bold text-white/50 uppercase tracking-widest">{step.num}</span>
                      <span className="font-display text-sm font-semibold text-white">{step.label}</span>
                    </div>
                    <p className="mt-auto text-[10px] text-white/75 leading-relaxed">{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>

          </div>

        </div>
      </section>

      {/* Find Makers Map */}
      <section className="py-12 bg-gray-50 border-t border-gray-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <p className="text-[10px] tracking-widest uppercase text-gray-400 mb-1">Nationwide</p>
              <h2 className="text-xl font-display text-neutral">Find a maker near you</h2>
            </div>
            <a href="/builders" className="text-xs text-primary hover:underline flex items-center gap-1">
              Browse all <ArrowRight className="h-3 w-3" />
            </a>
          </div>
          <FilterableBuilderMap mapHeight={460} hideFilterBar />
        </div>
      </section>





      {/* Footer */}
      <footer className="bg-neutral text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
            <div>
              <div className="mb-6">
                <BrandLogo size="md" inverted />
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
