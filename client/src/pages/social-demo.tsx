import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { SocialShare } from '@/components/social/social-share';
import { SocialFeed } from '@/components/social/social-feed';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function SocialDemo() {
  // Mock portfolio items for demonstration
  const portfolioItems = [
    {
      id: "1",
      title: "Handcrafted Walnut Dining Table",
      description: "Beautiful 8-person dining table made from sustainably sourced walnut with traditional mortise and tenon joinery.",
      imageUrl: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&q=80",
      category: "Tables",
      materials: ["Walnut", "Traditional joinery"],
      price: 2800
    },
    {
      id: "2", 
      title: "Modern Oak Bookshelf",
      description: "Custom built-in bookshelf with adjustable shelves and integrated LED lighting.",
      imageUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&q=80",
      category: "Storage",
      materials: ["White Oak", "LED strips"],
      price: 1200
    },
    {
      id: "3",
      title: "Rustic Coffee Table",
      description: "Live edge coffee table made from reclaimed barn wood with steel hairpin legs.",
      imageUrl: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800&q=80",
      category: "Tables", 
      materials: ["Reclaimed wood", "Steel"],
      price: 650
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Social Sharing Demo</h1>
          <p className="text-gray-600">
            Share furniture designs on social media and see community feedback with bi-directional voting
          </p>
        </div>

        <Tabs defaultValue="portfolio" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="portfolio" data-testid="tab-portfolio">Portfolio Items</TabsTrigger>
            <TabsTrigger value="feed" data-testid="tab-feed">Social Feed</TabsTrigger>
          </TabsList>

          <TabsContent value="portfolio" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
              {portfolioItems.map((item) => (
                <Card key={item.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                  <div className="aspect-w-16 aspect-h-9">
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className="w-full h-48 object-cover"
                    />
                  </div>
                  
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-lg font-semibold mb-2">{item.title}</CardTitle>
                        <div className="flex items-center gap-2 mb-2">
                          <Badge variant="secondary" className="text-xs">
                            {item.category}
                          </Badge>
                          <span className="text-lg font-bold text-green-600">
                            ${item.price.toLocaleString()}
                          </span>
                        </div>
                      </div>
                    </div>
                    <p className="text-sm text-gray-600 line-clamp-2">{item.description}</p>
                    
                    {item.materials && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {item.materials.map((material, index) => (
                          <Badge key={index} variant="outline" className="text-xs">
                            {material}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </CardHeader>

                  <CardContent className="pt-0">
                    <SocialShare
                      contentType="portfolio_item"
                      contentId={item.id}
                      title={item.title}
                      description={item.description}
                      imageUrl={item.imageUrl}
                      showVoting={true}
                      showSharing={true}
                    />
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="feed" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <SocialFeed 
                  showFilters={true}
                  limit={10}
                />
              </div>
              
              <div className="space-y-4">
                <Card className="p-4">
                  <h3 className="font-semibold mb-3">Trending Hashtags</h3>
                  <div className="flex flex-wrap gap-2">
                    {['#handmade', '#customfurniture', '#woodworking', '#builtin', '#sustainable', '#craftsmanship'].map((tag) => (
                      <Badge key={tag} variant="outline" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </Card>

                <Card className="p-4">
                  <h3 className="font-semibold mb-3">Top Builders This Week</h3>
                  <div className="space-y-3">
                    {[
                      { name: 'Sarah Johnson', shares: 12, votes: 156 },
                      { name: 'Mike Chen', shares: 8, votes: 134 },
                      { name: 'Emma Rodriguez', shares: 6, votes: 98 }
                    ].map((builder, index) => (
                      <div key={index} className="flex justify-between items-center text-sm">
                        <span className="font-medium">{builder.name}</span>
                        <div className="text-gray-500">
                          {builder.shares} shares • {builder.votes} votes
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>

                <Card className="p-4">
                  <h3 className="font-semibold mb-3">Platform Stats</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Instagram</span>
                      <span className="text-gray-500">45% of shares</span>
                    </div>
                    <div className="flex justify-between">
                      <span>TikTok</span>
                      <span className="text-gray-500">32% of shares</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Pinterest</span>
                      <span className="text-gray-500">23% of shares</span>
                    </div>
                  </div>
                </Card>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}