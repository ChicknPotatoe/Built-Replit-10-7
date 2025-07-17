import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Hammer, Search, Star, MapPin, ArrowRight, Users, Calendar, CreditCard } from "lucide-react";

export default function Landing() {
  const [searchQuery, setSearchQuery] = useState("");
  const [location, setLocation] = useState("");

  const handleSearch = () => {
    // Redirect to builders page with search params
    window.location.href = `/builders?search=${searchQuery}&location=${location}`;
  };

  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <div className="flex-shrink-0 flex items-center">
                <Hammer className="h-8 w-8 text-wood mr-2" />
                <span className="text-xl font-bold text-neutral">CraftConnect</span>
              </div>
            </div>
            
            <nav className="hidden md:flex space-x-8">
              <a href="#how-it-works" className="text-neutral-light hover:text-neutral transition-colors">How It Works</a>
              <a href="#builders" className="text-neutral-light hover:text-neutral transition-colors">Find Builders</a>
              <a href="#categories" className="text-neutral-light hover:text-neutral transition-colors">Browse Furniture</a>
              <a href="#join" className="text-neutral-light hover:text-neutral transition-colors">Become a Builder</a>
            </nav>
            
            <div className="flex items-center space-x-4">
              <Button variant="ghost" onClick={handleLogin}>
                <Users className="h-4 w-4 mr-2" />
                Sign In
              </Button>
              <Button onClick={handleLogin} className="bg-primary hover:bg-primary/90">
                Get Started
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative">
        <div className="h-96 bg-cover bg-center relative" style={{
          backgroundImage: "url('https://images.unsplash.com/photo-1586023492125-27b2c045efd7?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1920&h=1080')"
        }}>
          <div className="absolute inset-0 bg-black bg-opacity-40"></div>
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex items-center">
            <div className="text-white max-w-2xl">
              <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
                Custom Furniture,<br />
                <span className="text-wood-light">Built Just for You</span>
              </h1>
              <p className="text-xl mb-8 text-gray-200">
                Connect with skilled furniture makers in your area. Design, order, and track your custom pieces from concept to delivery.
              </p>
              
              <Card className="max-w-md">
                <CardContent className="p-6">
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-neutral mb-2">What are you looking for?</label>
                      <Input
                        placeholder="Dining table, bookshelf, custom cabinet..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-neutral mb-2">Location</label>
                      <Input
                        placeholder="Enter zip code"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                      />
                    </div>
                    <Button onClick={handleSearch} className="w-full bg-primary hover:bg-primary/90">
                      <Search className="h-4 w-4 mr-2" />
                      Find Builders
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-neutral mb-4">How CraftConnect Works</h2>
            <p className="text-lg text-neutral-light max-w-2xl mx-auto">From concept to completion, we make custom furniture accessible and transparent</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="bg-primary/10 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-6">
                <Search className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-semibold text-neutral mb-4">1. Find Your Builder</h3>
              <p className="text-neutral-light">Browse skilled furniture makers in your area. View portfolios, read reviews, and compare prices.</p>
            </div>
            
            <div className="text-center">
              <div className="bg-secondary/10 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-6">
                <Calendar className="h-8 w-8 text-secondary" />
              </div>
              <h3 className="text-xl font-semibold text-neutral mb-4">2. Design Together</h3>
              <p className="text-neutral-light">Collaborate on your vision. Upload inspiration photos, discuss materials, and finalize your custom design.</p>
            </div>
            
            <div className="text-center">
              <div className="bg-wood/10 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-6">
                <Hammer className="h-8 w-8 text-wood" />
              </div>
              <h3 className="text-xl font-semibold text-neutral mb-4">3. Track & Receive</h3>
              <p className="text-neutral-light">Monitor progress with real-time updates. Make secure payments at milestones and schedule delivery.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Builders */}
      <section id="builders" className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center mb-12">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-neutral mb-4">Featured Builders</h2>
              <p className="text-lg text-neutral-light">Discover talented craftspeople in your area</p>
            </div>
            <Button variant="outline" onClick={() => window.location.href = '/builders'}>
              View all builders <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                name: "Mike Johnson",
                image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=400&h=300",
                specialties: "Custom Tables • Cabinets • Shelving",
                location: "Brooklyn, NY",
                distance: "2.3 miles",
                rating: 4.9,
                startingPrice: 200
              },
              {
                name: "Sarah Chen",
                image: "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=400&h=300",
                specialties: "Modern Furniture • Chairs • Desks",
                location: "Manhattan, NY",
                distance: "5.1 miles",
                rating: 4.8,
                startingPrice: 350
              },
              {
                name: "David Rodriguez",
                image: "https://images.unsplash.com/photo-1518987048-93e29699e79a?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=400&h=300",
                specialties: "Custom Cabinetry • Built-ins • Restoration",
                location: "Queens, NY",
                distance: "8.7 miles",
                rating: 5.0,
                startingPrice: 500
              }
            ].map((builder, index) => (
              <Card key={index} className="hover:shadow-lg transition-shadow cursor-pointer">
                <img src={builder.image} alt={builder.name} className="w-full h-48 object-cover rounded-t-lg" />
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-xl font-semibold text-neutral">{builder.name}</h3>
                    <div className="flex items-center">
                      <Star className="h-4 w-4 text-yellow-400 fill-current" />
                      <span className="ml-1 text-sm text-neutral-light">{builder.rating}</span>
                    </div>
                  </div>
                  <p className="text-neutral-light mb-3">{builder.specialties}</p>
                  <div className="flex items-center text-sm text-neutral-light mb-4">
                    <MapPin className="h-4 w-4 mr-1" />
                    <span>{builder.location}</span>
                    <span className="mx-2">•</span>
                    <span>{builder.distance}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-lg font-semibold text-neutral">From ${builder.startingPrice}</span>
                    <Button className="bg-primary hover:bg-primary/90">
                      Contact
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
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
      <footer className="bg-neutral text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center mb-4">
                <Hammer className="h-8 w-8 text-wood-light mr-2" />
                <span className="text-xl font-bold">CraftConnect</span>
              </div>
              <p className="text-gray-400 mb-6">Connecting furniture makers with customers who value quality craftsmanship.</p>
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
            <p>&copy; 2024 CraftConnect. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
