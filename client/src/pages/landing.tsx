import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import BuilderMap from "@/components/builder-map";
import { Hammer, Search, Star, MapPin, ArrowRight, Users, Calendar, CreditCard, Mic, MicOff, Loader2, Table, Home, Package } from "lucide-react";

export default function Landing() {
  const [selectedFurniture, setSelectedFurniture] = useState<string | null>(null);
  const [zipCode, setZipCode] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [transcription, setTranscription] = useState("");
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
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

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-100 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center">
              <div className="flex-shrink-0 flex items-center">
                <div className="flex items-center space-x-2">
                  <div className="flex flex-col">
                    <div className="flex items-center">
                      <span className="text-2xl font-display text-neutral">Built</span>
                      <div className="ml-2 flex flex-col space-y-0.5">
                        <div className="w-8 h-4 bg-primary rounded-sm flex items-center justify-center">
                          <span className="text-xs font-medium text-white">in</span>
                        </div>
                        <div className="w-8 h-4 bg-secondary rounded-sm flex items-center justify-center">
                          <span className="text-xs font-medium text-white">by</span>
                        </div>
                        <div className="w-8 h-4 bg-success rounded-sm flex items-center justify-center">
                          <span className="text-xs font-medium text-white">for</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            <nav className="hidden md:flex space-x-8">
              <a href="#how-it-works" className="text-neutral-light hover:text-neutral transition-colors font-medium">How It Works</a>
              <a href="#builders" className="text-neutral-light hover:text-neutral transition-colors font-medium">Find Builders</a>
              <a href="#categories" className="text-neutral-light hover:text-neutral transition-colors font-medium">Browse Furniture</a>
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
              
              <Card className="max-w-2xl bg-white/95 backdrop-blur-sm shadow-2xl border-0">
                <CardContent className="p-8">
                  <h3 className="text-xl font-display text-neutral mb-8">What do you need?</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Spell it out section */}
                    <div className="space-y-5">
                      <h4 className="font-display text-lg text-neutral mb-4">Spell it out</h4>
                      <div className="grid grid-cols-3 gap-3">
                        {furnitureOptions.map((option) => {
                          const IconComponent = option.icon;
                          return (
                            <button
                              key={option.id}
                              onClick={() => handleFurnitureSelect(option.id)}
                              className={`p-4 rounded-lg border-2 transition-all hover:shadow-md ${
                                selectedFurniture === option.id
                                  ? 'border-primary bg-primary/10 text-primary shadow-lg'
                                  : 'border-gray-200 hover:border-primary/50 text-gray-600 hover:text-primary'
                              }`}
                            >
                              <IconComponent className="h-7 w-7 mx-auto mb-2" />
                              <span className="text-sm font-medium">{option.label}</span>
                            </button>
                          );
                        })}
                      </div>
                      <Input
                        placeholder="Enter ZIP code"
                        value={zipCode}
                        onChange={(e) => setZipCode(e.target.value)}
                        className="mt-4 h-12 rounded-lg border-gray-200 focus:border-primary focus:ring-primary"
                      />
                      <Button 
                        onClick={handleSpellItOutContinue}
                        className="w-full bg-primary hover:bg-primary/90 h-12 rounded-lg font-medium"
                      >
                        Continue
                      </Button>
                    </div>
                    
                    {/* Just tell us section */}
                    <div className="space-y-5">
                      <h4 className="font-display text-lg text-neutral mb-4">Just tell us</h4>
                      <div className="text-center space-y-4">
                        <button
                          onClick={isRecording ? stopRecording : startRecording}
                          className={`w-20 h-20 rounded-full border-2 flex items-center justify-center transition-all shadow-lg ${
                            isRecording 
                              ? 'bg-red-500 border-red-500 text-white animate-pulse shadow-red-200' 
                              : 'border-gray-300 hover:border-primary text-gray-600 hover:text-primary hover:shadow-xl'
                          }`}
                        >
                          {isRecording ? <MicOff className="h-9 w-9" /> : <Mic className="h-9 w-9" />}
                        </button>
                        <p className="text-sm text-gray-600 font-medium">
                          {isRecording ? "Recording... Click to stop" : "Click to record"}
                        </p>
                        {transcription && (
                          <p className="text-sm text-gray-800 p-3 bg-gray-50 rounded-lg border">
                            {transcription}
                          </p>
                        )}
                      </div>
                      <Input
                        placeholder="Enter ZIP code"
                        value={zipCode}
                        onChange={(e) => setZipCode(e.target.value)}
                        className="h-12 rounded-lg border-gray-200 focus:border-primary focus:ring-primary"
                      />
                      <Button 
                        onClick={handleJustTellUsContinue}
                        disabled={speechAnalysisMutation.isPending}
                        className="w-full bg-primary hover:bg-primary/90 h-12 rounded-lg font-medium"
                      >
                        {speechAnalysisMutation.isPending ? (
                          <>
                            <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                            Analyzing...
                          </>
                        ) : (
                          "Continue"
                        )}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-display text-neutral mb-6">How Built In By For Works</h2>
            <p className="text-xl text-neutral-light max-w-3xl mx-auto leading-relaxed">From concept to completion, we make custom furniture accessible and transparent</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            <div className="text-center group">
              <div className="bg-gradient-to-br from-primary/10 to-primary/5 rounded-2xl w-24 h-24 flex items-center justify-center mx-auto mb-8 group-hover:shadow-lg transition-all duration-300">
                <Search className="h-10 w-10 text-primary" />
              </div>
              <h3 className="text-2xl font-display text-neutral mb-4">1. Tell Us What You Want</h3>
              <p className="text-neutral-light leading-relaxed">Describe your vision using AI, upload photos, or fill out a detailed form. We'll help you find the perfect builder.</p>
            </div>
            
            <div className="text-center group">
              <div className="bg-gradient-to-br from-secondary/10 to-secondary/5 rounded-2xl w-24 h-24 flex items-center justify-center mx-auto mb-8 group-hover:shadow-lg transition-all duration-300">
                <Calendar className="h-10 w-10 text-secondary" />
              </div>
              <h3 className="text-2xl font-display text-neutral mb-4">2. Partner With Your Builder</h3>
              <p className="text-neutral-light leading-relaxed">Work directly with skilled local craftspeople. Collaborate on design, materials, and pricing through our platform.</p>
            </div>
            
            <div className="text-center group">
              <div className="bg-gradient-to-br from-wood/10 to-wood/5 rounded-2xl w-24 h-24 flex items-center justify-center mx-auto mb-8 group-hover:shadow-lg transition-all duration-300">
                <Hammer className="h-10 w-10 text-wood" />
              </div>
              <h3 className="text-2xl font-display text-neutral mb-4">3. Track & Receive</h3>
              <p className="text-neutral-light leading-relaxed">Monitor progress with real-time updates. Make secure payments at milestones and schedule delivery.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Builder Map */}
      <section id="builders" className="py-20 bg-white">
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

      {/* Furniture Categories */}
      <section id="categories" className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-neutral mb-4">Browse by Category</h2>
            <p className="text-lg text-neutral-light max-w-2xl mx-auto">Discover the perfect custom furniture for every room</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                title: "Dining Tables",
                subtitle: "Custom dining solutions",
                image: "https://images.unsplash.com/photo-1449247709967-d4461a6a6103?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=400&h=300"
              },
              {
                title: "Shelving & Storage",
                subtitle: "Built-ins & bookcases",
                image: "https://images.unsplash.com/photo-1554995207-c18c203602cb?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=400&h=300"
              },
              {
                title: "Desks & Workspaces",
                subtitle: "Home office solutions",
                image: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=400&h=300"
              },
              {
                title: "Bedroom Furniture",
                subtitle: "Beds & nightstands",
                image: "https://images.unsplash.com/photo-1556020685-ae41abfc9365?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=400&h=300"
              }
            ].map((category, index) => (
              <div key={index} className="group cursor-pointer">
                <div className="relative overflow-hidden rounded-xl">
                  <img
                    src={category.image}
                    alt={category.title}
                    className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-black bg-opacity-30 group-hover:bg-opacity-20 transition-opacity"></div>
                  <div className="absolute bottom-4 left-4 text-white">
                    <h3 className="text-xl font-semibold">{category.title}</h3>
                    <p className="text-sm opacity-90">{category.subtitle}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-gradient-to-r from-primary to-red-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Ready to Create Your Dream Furniture?</h2>
          <p className="text-xl mb-8 text-red-100 max-w-2xl mx-auto">
            Join thousands of satisfied customers who have found their perfect furniture maker
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button onClick={handleLogin} className="bg-white text-primary hover:bg-gray-100">
              Start Your Project
            </Button>
            <Button onClick={handleLogin} variant="outline" className="border-white text-white hover:bg-white hover:text-primary">
              Join as a Builder
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-neutral text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
            <div>
              <div className="flex items-center mb-6">
                <div className="flex items-center space-x-2">
                  <div className="flex flex-col">
                    <div className="flex items-center">
                      <span className="text-xl font-display text-white">Built</span>
                      <div className="ml-2 flex flex-col space-y-0.5">
                        <div className="w-6 h-3 bg-primary rounded-sm flex items-center justify-center">
                          <span className="text-xs font-medium text-white">in</span>
                        </div>
                        <div className="w-6 h-3 bg-secondary rounded-sm flex items-center justify-center">
                          <span className="text-xs font-medium text-white">by</span>
                        </div>
                        <div className="w-6 h-3 bg-success rounded-sm flex items-center justify-center">
                          <span className="text-xs font-medium text-white">for</span>
                        </div>
                      </div>
                    </div>
                  </div>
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
