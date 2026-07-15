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
        <div className="h-[280px] relative">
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

      {/* Why Get It Built */}
      <section className="py-14 bg-[#fafaf9] border-b border-gray-100">
        <div className="max-w-5xl mx-auto px-6">
          <p className="text-[10px] tracking-widest uppercase text-gray-400 mb-2 text-center">Why custom</p>
          <h2 className="font-display text-2xl text-neutral text-center mb-10">Why Get It Built</h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">

            {/* Card 1 — Made for your space */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-7 flex flex-col items-center text-center">
              <div className="mb-5 w-36 h-36 rounded-full bg-[#eef6f5] flex items-center justify-center overflow-hidden">
                <svg viewBox="0 0 140 140" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-28 h-28">
                  {/* Room/space with furniture fitting perfectly */}
                  <rect x="20" y="55" width="100" height="65" rx="4" fill="#d4ebe8" />
                  <rect x="28" y="63" width="84" height="49" rx="2" fill="#ffffff" />
                  {/* Sofa */}
                  <rect x="38" y="88" width="64" height="20" rx="5" fill="#2d6a6a" />
                  <rect x="38" y="82" width="64" height="12" rx="4" fill="#3d8080" />
                  <rect x="38" y="82" width="10" height="26" rx="3" fill="#2d6a6a" />
                  <rect x="92" y="82" width="10" height="26" rx="3" fill="#2d6a6a" />
                  {/* Cushions */}
                  <rect x="44" y="84" width="20" height="9" rx="2" fill="#4a9696" />
                  <rect x="68" y="84" width="20" height="9" rx="2" fill="#4a9696" />
                  {/* Measurement lines */}
                  <line x1="20" y1="130" x2="120" y2="130" stroke="#2d6a6a" strokeWidth="1.5" strokeDasharray="3,2" />
                  <line x1="20" y1="127" x2="20" y2="133" stroke="#2d6a6a" strokeWidth="1.5" />
                  <line x1="120" y1="127" x2="120" y2="133" stroke="#2d6a6a" strokeWidth="1.5" />
                  {/* Person */}
                  <circle cx="100" cy="32" r="10" fill="#f4c8a4" />
                  <rect x="92" y="42" width="16" height="18" rx="4" fill="#2d6a6a" />
                  <line x1="92" y1="46" x2="83" y2="56" stroke="#f4c8a4" strokeWidth="3" strokeLinecap="round" />
                  <line x1="108" y1="46" x2="116" y2="52" stroke="#f4c8a4" strokeWidth="3" strokeLinecap="round" />
                  {/* Tape measure */}
                  <rect x="110" y="48" width="12" height="8" rx="2" fill="#e8b84b" />
                  <line x1="116" y1="56" x2="116" y2="68" stroke="#e8b84b" strokeWidth="1.5" />
                </svg>
              </div>
              <h3 className="font-display text-lg text-neutral mb-2">Made for your space</h3>
              <p className="text-sm text-gray-500 leading-relaxed mb-6">Exact dimensions, materials, and finish — built around your life, not a showroom floor.</p>
              <button
                onClick={() => window.location.href = '/browse-furniture'}
                className="mt-auto border border-gray-300 rounded-full px-5 py-2 text-sm text-neutral hover:border-primary hover:text-primary transition-colors"
              >
                Browse styles
              </button>
            </div>

            {/* Card 2 — Real craftsmanship */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-7 flex flex-col items-center text-center">
              <div className="mb-5 w-36 h-36 rounded-full bg-[#f5efe8] flex items-center justify-center overflow-hidden">
                <svg viewBox="0 0 140 140" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-28 h-28">
                  {/* Workbench */}
                  <rect x="15" y="90" width="110" height="10" rx="3" fill="#8b5e3c" />
                  <rect x="22" y="100" width="8" height="30" rx="2" fill="#6b4a2a" />
                  <rect x="110" y="100" width="8" height="30" rx="2" fill="#6b4a2a" />
                  {/* Wood plank on bench */}
                  <rect x="30" y="78" width="80" height="12" rx="2" fill="#c4883a" />
                  <line x1="50" y1="78" x2="50" y2="90" stroke="#a06a22" strokeWidth="1" />
                  <line x1="70" y1="78" x2="70" y2="90" stroke="#a06a22" strokeWidth="1" />
                  <line x1="90" y1="78" x2="90" y2="90" stroke="#a06a22" strokeWidth="1" />
                  {/* Tools */}
                  {/* Hammer */}
                  <rect x="95" y="55" width="5" height="22" rx="2" fill="#5a3a1a" transform="rotate(-20 97 66)" />
                  <rect x="90" y="49" width="14" height="8" rx="2" fill="#3a3a3a" transform="rotate(-20 97 53)" />
                  {/* Chisel */}
                  <rect x="55" y="50" width="4" height="26" rx="1" fill="#8b5e3c" />
                  <polygon points="53,76 59,76 56,82" fill="#aaaaaa" />
                  {/* Person craftsman */}
                  <circle cx="70" cy="30" r="12" fill="#f4c8a4" />
                  {/* Hair */}
                  <path d="M58 28 Q70 18 82 28 Q82 22 70 20 Q58 22 58 28Z" fill="#4a3020" />
                  <rect x="60" y="42" width="20" height="22" rx="5" fill="#6b4a2a" />
                  {/* Apron */}
                  <rect x="63" y="48" width="14" height="16" rx="2" fill="#8b6040" />
                  {/* Arms working */}
                  <line x1="60" y1="46" x2="48" y2="62" stroke="#f4c8a4" strokeWidth="4" strokeLinecap="round" />
                  <line x1="80" y1="46" x2="92" y2="58" stroke="#f4c8a4" strokeWidth="4" strokeLinecap="round" />
                  {/* Wood shavings */}
                  <path d="M35 76 Q40 72 45 76" stroke="#c4883a" strokeWidth="1.5" fill="none" />
                  <path d="M38 74 Q43 70 48 74" stroke="#c4883a" strokeWidth="1.5" fill="none" />
                </svg>
              </div>
              <h3 className="font-display text-lg text-neutral mb-2">Real craftsmanship</h3>
              <p className="text-sm text-gray-500 leading-relaxed mb-6">Local makers with verified skills. No factories, no shortcuts — just hands, tools, and years of practice.</p>
              <button
                onClick={() => window.location.href = '/builders'}
                className="mt-auto border border-gray-300 rounded-full px-5 py-2 text-sm text-neutral hover:border-primary hover:text-primary transition-colors"
              >
                Meet the builders
              </button>
            </div>

            {/* Card 3 — Lasts a lifetime */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-7 flex flex-col items-center text-center">
              <div className="mb-5 w-36 h-36 rounded-full bg-[#edf2ee] flex items-center justify-center overflow-hidden">
                <svg viewBox="0 0 140 140" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-28 h-28">
                  {/* Heirloom dining table */}
                  <rect x="25" y="72" width="90" height="10" rx="3" fill="#5a3a1a" />
                  {/* Table legs */}
                  <rect x="30" y="82" width="6" height="28" rx="2" fill="#4a2e14" />
                  <rect x="104" y="82" width="6" height="28" rx="2" fill="#4a2e14" />
                  {/* Table surface grain */}
                  <rect x="25" y="68" width="90" height="4" rx="1" fill="#7a4e24" />
                  <line x1="40" y1="68" x2="40" y2="72" stroke="#5a3a1a" strokeWidth="0.5" />
                  <line x1="60" y1="68" x2="60" y2="72" stroke="#5a3a1a" strokeWidth="0.5" />
                  <line x1="80" y1="68" x2="80" y2="72" stroke="#5a3a1a" strokeWidth="0.5" />
                  <line x1="100" y1="68" x2="100" y2="72" stroke="#5a3a1a" strokeWidth="0.5" />
                  {/* Flower centerpiece */}
                  <circle cx="70" cy="58" r="4" fill="#e8b84b" />
                  <circle cx="63" cy="56" r="3" fill="#ff9e8a" />
                  <circle cx="77" cy="56" r="3" fill="#ff9e8a" />
                  <circle cx="68" cy="51" r="3" fill="#ff9e8a" />
                  <circle cx="72" cy="51" r="3" fill="#ff9e8a" />
                  <rect x="69" y="58" width="2" height="8" rx="1" fill="#4a8040" />
                  {/* Two people (generations) */}
                  {/* Older person left */}
                  <circle cx="38" cy="42" r="9" fill="#d4a882" />
                  <path d="M29 41 Q38 33 47 41" fill="#9a8060" />
                  <rect x="30" y="51" width="16" height="16" rx="4" fill="#2c3e35" />
                  {/* Younger person right */}
                  <circle cx="102" cy="44" r="8" fill="#f4c8a4" />
                  <path d="M94 40 Q102 32 110 40" fill="#3a2010" />
                  <rect x="94" y="52" width="16" height="14" rx="4" fill="#2d6a6a" />
                  {/* Hands connecting over table */}
                  <path d="M46 60 Q58 64 70 66" stroke="#d4a882" strokeWidth="3" strokeLinecap="round" fill="none" />
                  <path d="M94 60 Q82 64 70 66" stroke="#f4c8a4" strokeWidth="3" strokeLinecap="round" fill="none" />
                  {/* Heart / heirloom symbol */}
                  <path d="M66 20 Q70 15 74 20 Q78 24 70 30 Q62 24 66 20Z" fill="#e05c5c" />
                </svg>
              </div>
              <h3 className="font-display text-lg text-neutral mb-2">Lasts a lifetime</h3>
              <p className="text-sm text-gray-500 leading-relaxed mb-6">Custom furniture isn't bought — it's acquired. Pieces that outlast trends and get passed down through generations.</p>
              <button
                onClick={() => window.location.href = '/browse-built'}
                className="mt-auto border border-gray-300 rounded-full px-5 py-2 text-sm text-neutral hover:border-primary hover:text-primary transition-colors"
              >
                See finished work
              </button>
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

            {/* Step 1: Design — ZIP + Type/Talk/Show on right */}
            <div className="flex gap-4 pb-4">
              {/* Left: step icon + label + connector line */}
              <div className="flex flex-col items-center">
                <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <PenTool className="h-4 w-4 text-primary" />
                </div>
                <div className="w-px flex-1 bg-gray-200 mt-2" />
              </div>
              {/* Right: step info + ZIP interaction */}
              <div className="flex-1 pb-2">
                <div className="mb-3 pt-1.5">
                  <div className="text-sm font-semibold text-neutral">Design</div>
                  <div className="text-xs text-neutral-light">Tell us what you have in mind.</div>
                </div>
                {/* ZIP */}
                <div className="relative mb-2">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
                  <Input
                    placeholder="Enter your ZIP code to get started"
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

                {/* Type / Talk / Show — only after ZIP */}
                {zipCode.length === 5 && (
                  <>
                    <div className="grid grid-cols-3 gap-2 mb-2">
                      {([
                        { id: 'type', label: 'Type',    icon: Type,  active: 'border-primary/40 bg-primary/5',    ic: 'text-primary',   ring: 'bg-primary/10'   },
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
            <div className="flex gap-4 pb-4">
              <div className="flex flex-col items-center">
                <div className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center flex-shrink-0">
                  <Users className="h-4 w-4 text-gray-400" />
                </div>
                <div className="w-px flex-1 bg-gray-200 mt-2" />
              </div>
              <div className="flex-1 pt-1.5 pb-2">
                <div className="text-sm font-semibold text-neutral">Connect</div>
                <div className="text-xs text-neutral-light">Match with local craftspeople.</div>
              </div>
            </div>

            {/* Step 3: Build */}
            <div className="flex gap-4 pb-4">
              <div className="flex flex-col items-center">
                <div className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center flex-shrink-0">
                  <Hammer className="h-4 w-4 text-gray-400" />
                </div>
                <div className="w-px flex-1 bg-gray-200 mt-2" />
              </div>
              <div className="flex-1 pt-1.5 pb-2">
                <div className="text-sm font-semibold text-neutral">Build</div>
                <div className="text-xs text-neutral-light">Your builder creates it.</div>
              </div>
            </div>

            {/* Step 4: Receive */}
            <div className="flex gap-4">
              <div className="flex flex-col items-center">
                <div className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center flex-shrink-0">
                  <Truck className="h-4 w-4 text-gray-400" />
                </div>
              </div>
              <div className="flex-1 pt-1.5">
                <div className="text-sm font-semibold text-neutral">Receive</div>
                <div className="text-xs text-neutral-light">Finished & delivered to you.</div>
              </div>
            </div>

          </div>{/* end space-y-0 */}
        </div>
      </section>

      {/* Discover Feed — Airbnb-style photo grid */}
      <section className="py-12 bg-gray-50 border-t border-gray-200">
        <div className="max-w-5xl mx-auto px-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <p className="text-[10px] tracking-widest uppercase text-gray-400 mb-1">Community</p>
              <h2 className="text-xl font-display text-neutral">Recently Built &amp; For Sale</h2>
            </div>
            <a href="/browse-built" className="text-xs text-primary hover:underline flex items-center gap-1">
              See all <ArrowRight className="h-3 w-3" />
            </a>
          </div>
          <DiscoverGrid />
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
