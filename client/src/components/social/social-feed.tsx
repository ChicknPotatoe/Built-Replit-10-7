import React, { useState } from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  ThumbsUp, 
  ThumbsDown, 
  MessageCircle, 
  Share2, 
  ExternalLink,
  Instagram,
  Facebook,
  Twitter,
  Eye,
  TrendingUp,
  Filter
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { SocialShare } from './social-share';

interface SocialFeedProps {
  filterByContentType?: string;
  filterByPlatform?: string;
  limit?: number;
  showFilters?: boolean;
}

interface FeedItem {
  id: number;
  userId: string;
  userName: string;
  userAvatar?: string;
  contentType: string;
  contentId: string;
  platform: string;
  title: string;
  description?: string;
  imageUrl?: string;
  shareText?: string;
  upvotes: number;
  downvotes: number;
  totalVotes: number;
  shareCount: number;
  viewCount: number;
  userVote?: 'upvote' | 'downvote' | null;
  createdAt: string;
}

export function SocialFeed({ 
  filterByContentType,
  filterByPlatform,
  limit = 20,
  showFilters = true
}: SocialFeedProps) {
  const [contentTypeFilter, setContentTypeFilter] = useState(filterByContentType || '');
  const [platformFilter, setPlatformFilter] = useState(filterByPlatform || '');
  const [sortBy, setSortBy] = useState('recent'); // recent, popular, trending

  const { data: feedItems = [], isLoading } = useQuery({
    queryKey: ['/api/social/feed', contentTypeFilter, platformFilter, sortBy, limit],
    queryFn: () => {
      const params = new URLSearchParams();
      if (contentTypeFilter) params.append('contentType', contentTypeFilter);
      if (platformFilter) params.append('platform', platformFilter);
      params.append('sortBy', sortBy);
      params.append('limit', limit.toString());
      
      return apiRequest('GET', `/api/social/feed?${params}`).then(res => res.json());
    }
  });

  const getPlatformIcon = (platform: string) => {
    switch (platform) {
      case 'instagram':
        return <Instagram className="h-4 w-4 text-pink-500" />;
      case 'facebook':
        return <Facebook className="h-4 w-4 text-blue-600" />;
      case 'twitter':
        return <Twitter className="h-4 w-4 text-blue-400" />;
      case 'pinterest':
        return <Share2 className="h-4 w-4 text-red-500" />;
      case 'tiktok':
        return <Share2 className="h-4 w-4 text-black" />;
      default:
        return <Share2 className="h-4 w-4" />;
    }
  };

  const getContentTypeLabel = (contentType: string) => {
    switch (contentType) {
      case 'portfolio_item':
        return 'Portfolio';
      case 'order':
        return 'Custom Order';
      case 'design_plan':
        return 'Design Plan';
      case 'builder_profile':
        return 'Builder Profile';
      default:
        return contentType;
    }
  };

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${Math.floor(diffInHours)}h ago`;
    if (diffInHours < 168) return `${Math.floor(diffInHours / 24)}d ago`;
    return `${Math.floor(diffInHours / 168)}w ago`;
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gray-200 rounded-full" />
                <div className="flex-1">
                  <div className="h-4 bg-gray-200 rounded w-1/3" />
                  <div className="h-3 bg-gray-200 rounded w-1/4 mt-1" />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="h-40 bg-gray-200 rounded" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Filters */}
      {showFilters && (
        <Card className="p-4">
          <div className="flex flex-wrap gap-4 items-center">
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4" />
              <span className="text-sm font-medium">Filters:</span>
            </div>
            
            <Select value={contentTypeFilter} onValueChange={setContentTypeFilter}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Content Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Types</SelectItem>
                <SelectItem value="portfolio_item">Portfolio</SelectItem>
                <SelectItem value="order">Custom Orders</SelectItem>
                <SelectItem value="design_plan">Design Plans</SelectItem>
                <SelectItem value="builder_profile">Builders</SelectItem>
              </SelectContent>
            </Select>
            
            <Select value={platformFilter} onValueChange={setPlatformFilter}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Platform" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Platforms</SelectItem>
                <SelectItem value="instagram">Instagram</SelectItem>
                <SelectItem value="tiktok">TikTok</SelectItem>
                <SelectItem value="facebook">Facebook</SelectItem>
                <SelectItem value="twitter">Twitter</SelectItem>
                <SelectItem value="pinterest">Pinterest</SelectItem>
              </SelectContent>
            </Select>
            
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Sort By" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="recent">Most Recent</SelectItem>
                <SelectItem value="popular">Most Popular</SelectItem>
                <SelectItem value="trending">Trending</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </Card>
      )}

      {/* Feed Items */}
      <div className="space-y-4">
        {feedItems.length === 0 ? (
          <Card className="p-8 text-center">
            <div className="text-gray-500">
              <Share2 className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p className="text-lg font-medium mb-2">No shared designs yet</p>
              <p className="text-sm">Be the first to share a furniture design!</p>
            </div>
          </Card>
        ) : (
          feedItems.map((item: FeedItem) => (
            <Card key={item.id} className="overflow-hidden" data-testid={`feed-item-${item.id}`}>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={item.userAvatar} />
                      <AvatarFallback>
                        {item.userName.split(' ').map(n => n[0]).join('').toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{item.userName}</span>
                        <span className="text-sm text-gray-500">shared on</span>
                        {getPlatformIcon(item.platform)}
                        <span className="text-sm text-gray-500 capitalize">{item.platform}</span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-gray-500">
                        <Badge variant="outline" className="text-xs">
                          {getContentTypeLabel(item.contentType)}
                        </Badge>
                        <span>{formatTimeAgo(item.createdAt)}</span>
                      </div>
                    </div>
                  </div>
                  
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => window.open(`/shared/${item.contentType}/${item.contentId}`, '_blank')}
                    data-testid={`button-view-${item.id}`}
                  >
                    <ExternalLink className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              
              <CardContent className="space-y-4">
                {/* Content */}
                <div>
                  <h3 className="font-semibold text-lg mb-2">{item.title}</h3>
                  {item.description && (
                    <p className="text-gray-600 text-sm">{item.description}</p>
                  )}
                  {item.shareText && (
                    <div className="mt-2 p-3 bg-gray-50 rounded-lg border-l-4 border-blue-500">
                      <p className="text-sm italic">"{item.shareText}"</p>
                    </div>
                  )}
                </div>
                
                {/* Image */}
                {item.imageUrl && (
                  <div className="rounded-lg overflow-hidden">
                    <img 
                      src={item.imageUrl} 
                      alt={item.title}
                      className="w-full h-64 object-cover hover:scale-105 transition-transform cursor-pointer"
                      onClick={() => window.open(item.imageUrl, '_blank')}
                    />
                  </div>
                )}
                
                {/* Engagement Stats */}
                <div className="flex items-center justify-between pt-2 border-t">
                  <div className="flex items-center gap-4 text-sm text-gray-600">
                    <div className="flex items-center gap-1">
                      <ThumbsUp className="h-4 w-4 text-green-600" />
                      <span>{item.upvotes}</span>
                    </div>
                    
                    {item.downvotes > 0 && (
                      <div className="flex items-center gap-1">
                        <ThumbsDown className="h-4 w-4 text-red-500" />
                        <span>{item.downvotes}</span>
                      </div>
                    )}
                    
                    <div className="flex items-center gap-1">
                      <Share2 className="h-4 w-4" />
                      <span>{item.shareCount}</span>
                    </div>
                    
                    <div className="flex items-center gap-1">
                      <Eye className="h-4 w-4" />
                      <span>{item.viewCount}</span>
                    </div>
                  </div>
                  
                  {item.totalVotes > 0 && (
                    <div className="text-sm">
                      <span className="text-green-600 font-medium">
                        {Math.round((item.upvotes / item.totalVotes) * 100)}% positive
                      </span>
                    </div>
                  )}
                </div>
                
                {/* Inline Social Share Component */}
                <SocialShare
                  contentType={item.contentType as any}
                  contentId={item.contentId}
                  title={item.title}
                  description={item.description}
                  imageUrl={item.imageUrl}
                  showSharing={false}
                  showVoting={true}
                  className="border-t pt-4"
                />
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}