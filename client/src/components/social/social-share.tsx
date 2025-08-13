import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Share2, 
  ThumbsUp, 
  ThumbsDown, 
  Instagram, 
  Facebook, 
  Twitter,
  MessageCircle,
  Copy,
  ExternalLink,
  TrendingUp,
  Eye
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface SocialShareProps {
  contentType: "portfolio_item" | "order" | "design_plan" | "builder_profile";
  contentId: string;
  title: string;
  description?: string;
  imageUrl?: string;
  className?: string;
  showVoting?: boolean;
  showSharing?: boolean;
}

interface ShareData {
  id: number;
  platform: string;
  upvotes: number;
  downvotes: number;
  totalVotes: number;
  viewCount: number;
  shareCount: number;
  userVote?: 'upvote' | 'downvote' | null;
  createdAt: string;
}

export function SocialShare({
  contentType,
  contentId,
  title,
  description = '',
  imageUrl = '',
  className = '',
  showVoting = true,
  showSharing = true
}: SocialShareProps) {
  const [isShareDialogOpen, setIsShareDialogOpen] = useState(false);
  const [shareText, setShareText] = useState('');
  const [selectedPlatform, setSelectedPlatform] = useState('');
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch existing shares for this content
  const { data: shares = [], isLoading } = useQuery({
    queryKey: ['/api/social/shares', contentType, contentId],
    queryFn: () => apiRequest('GET', `/api/social/shares/${contentType}/${contentId}`).then(res => res.json())
  });

  // Create new share
  const createShareMutation = useMutation({
    mutationFn: async (shareData: { platform: string; shareText: string }) => {
      const response = await apiRequest('POST', '/api/social/shares', {
        contentType,
        contentId,
        title,
        description,
        imageUrl,
        platform: shareData.platform,
        shareText: shareData.shareText
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Shared successfully!",
        description: "Your design has been shared on social media"
      });
      queryClient.invalidateQueries({ queryKey: ['/api/social/shares', contentType, contentId] });
      setIsShareDialogOpen(false);
      setShareText('');
      setSelectedPlatform('');
    }
  });

  // Vote on share
  const voteMutation = useMutation({
    mutationFn: async ({ shareId, voteType }: { shareId: number; voteType: 'upvote' | 'downvote' }) => {
      const response = await apiRequest('POST', `/api/social/votes`, {
        shareId,
        voteType
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/social/shares', contentType, contentId] });
    }
  });

  // Generate share URLs for different platforms
  const generateShareUrl = (platform: string) => {
    const currentUrl = `${window.location.origin}/shared/${contentType}/${contentId}`;
    const text = shareText || `Check out this amazing furniture design: ${title}`;
    
    switch (platform) {
      case 'instagram':
        // Instagram doesn't support direct URL sharing, so we copy the content
        return currentUrl;
      case 'facebook':
        return `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(currentUrl)}&quote=${encodeURIComponent(text)}`;
      case 'twitter':
        return `https://twitter.com/intent/tweet?url=${encodeURIComponent(currentUrl)}&text=${encodeURIComponent(text)}`;
      case 'pinterest':
        return `https://pinterest.com/pin/create/button/?url=${encodeURIComponent(currentUrl)}&description=${encodeURIComponent(text)}${imageUrl ? `&media=${encodeURIComponent(imageUrl)}` : ''}`;
      case 'tiktok':
        // TikTok doesn't have direct URL sharing, return the content for manual sharing
        return currentUrl;
      default:
        return currentUrl;
    }
  };

  const handleShare = async (platform: string) => {
    if (platform === 'instagram' || platform === 'tiktok') {
      // For Instagram and TikTok, copy content and show instructions
      const shareContent = `${shareText || title}\n\n${window.location.origin}/shared/${contentType}/${contentId}`;
      await navigator.clipboard.writeText(shareContent);
      
      toast({
        title: `Ready for ${platform.charAt(0).toUpperCase() + platform.slice(1)}!`,
        description: `Content copied to clipboard. Paste it in your ${platform} post.`
      });
      
      // Still track the share attempt
      createShareMutation.mutate({ platform, shareText });
    } else {
      // For other platforms, open share URL
      const shareUrl = generateShareUrl(platform);
      window.open(shareUrl, '_blank', 'width=600,height=400');
      
      // Track the share
      createShareMutation.mutate({ platform, shareText });
    }
  };

  const handleVote = (shareId: number, voteType: 'upvote' | 'downvote') => {
    voteMutation.mutate({ shareId, voteType });
  };

  const copyToClipboard = async () => {
    const currentUrl = `${window.location.origin}/shared/${contentType}/${contentId}`;
    await navigator.clipboard.writeText(currentUrl);
    toast({
      title: "Link copied!",
      description: "Share link copied to clipboard"
    });
  };

  // Get platform icon
  const getPlatformIcon = (platform: string) => {
    switch (platform) {
      case 'instagram':
        return <Instagram className="h-4 w-4" />;
      case 'facebook':
        return <Facebook className="h-4 w-4" />;
      case 'twitter':
        return <Twitter className="h-4 w-4" />;
      case 'pinterest':
        return <Share2 className="h-4 w-4" />;
      case 'tiktok':
        return <Share2 className="h-4 w-4" />;
      default:
        return <Share2 className="h-4 w-4" />;
    }
  };

  const totalShares = shares.reduce((sum: number, share: ShareData) => sum + share.shareCount, 0);
  const totalUpvotes = shares.reduce((sum: number, share: ShareData) => sum + share.upvotes, 0);
  const totalDownvotes = shares.reduce((sum: number, share: ShareData) => sum + share.downvotes, 0);
  const totalViews = shares.reduce((sum: number, share: ShareData) => sum + share.viewCount, 0);

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Main sharing controls */}
      <div className="flex items-center justify-between">
        {showSharing && (
          <Dialog open={isShareDialogOpen} onOpenChange={setIsShareDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" size="sm" data-testid="button-share">
                <Share2 className="h-4 w-4 mr-2" />
                Share Design
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Share this design</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium">Platform</label>
                  <Select value={selectedPlatform} onValueChange={setSelectedPlatform}>
                    <SelectTrigger>
                      <SelectValue placeholder="Choose platform" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="instagram">Instagram</SelectItem>
                      <SelectItem value="tiktok">TikTok</SelectItem>
                      <SelectItem value="facebook">Facebook</SelectItem>
                      <SelectItem value="twitter">Twitter</SelectItem>
                      <SelectItem value="pinterest">Pinterest</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <label className="text-sm font-medium">Caption (optional)</label>
                  <Textarea
                    value={shareText}
                    onChange={(e) => setShareText(e.target.value)}
                    placeholder="Add your caption..."
                    className="resize-none"
                    rows={3}
                  />
                </div>
                
                <div className="flex gap-2">
                  <Button
                    onClick={() => selectedPlatform && handleShare(selectedPlatform)}
                    disabled={!selectedPlatform || createShareMutation.isPending}
                    className="flex-1"
                    data-testid="button-confirm-share"
                  >
                    {createShareMutation.isPending ? 'Sharing...' : 'Share'}
                  </Button>
                  <Button 
                    variant="outline" 
                    onClick={copyToClipboard}
                    data-testid="button-copy-link"
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        )}

        {/* Share stats */}
        <div className="flex items-center gap-4 text-sm text-gray-600">
          {totalShares > 0 && (
            <div className="flex items-center gap-1">
              <Share2 className="h-4 w-4" />
              <span>{totalShares}</span>
            </div>
          )}
          {totalViews > 0 && (
            <div className="flex items-center gap-1">
              <Eye className="h-4 w-4" />
              <span>{totalViews}</span>
            </div>
          )}
        </div>
      </div>

      {/* Individual platform shares with voting */}
      {showVoting && shares.length > 0 && (
        <div className="space-y-3">
          <h4 className="font-medium text-sm">Community Feedback</h4>
          {shares.map((share: ShareData) => (
            <Card key={share.id} className="p-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2">
                    {getPlatformIcon(share.platform)}
                    <span className="text-sm font-medium capitalize">{share.platform}</span>
                    <Badge variant="secondary" className="text-xs">
                      {share.shareCount} shares
                    </Badge>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <Button
                    variant={share.userVote === 'upvote' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => handleVote(share.id, 'upvote')}
                    disabled={voteMutation.isPending}
                    data-testid={`button-upvote-${share.id}`}
                  >
                    <ThumbsUp className="h-4 w-4" />
                    <span className="ml-1">{share.upvotes}</span>
                  </Button>
                  
                  <Button
                    variant={share.userVote === 'downvote' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => handleVote(share.id, 'downvote')}
                    disabled={voteMutation.isPending}
                    data-testid={`button-downvote-${share.id}`}
                  >
                    <ThumbsDown className="h-4 w-4" />
                    <span className="ml-1">{share.downvotes}</span>
                  </Button>
                </div>
              </div>
              
              {share.totalVotes > 0 && (
                <div className="mt-2 text-xs text-gray-500">
                  {Math.round((share.upvotes / share.totalVotes) * 100)}% positive feedback
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      {/* Overall engagement summary */}
      {(totalUpvotes > 0 || totalDownvotes > 0) && (
        <Card className="p-3 bg-blue-50 border-blue-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-blue-600" />
              <span className="text-sm font-medium">Community Rating</span>
            </div>
            <div className="text-sm">
              <span className="text-green-600 font-medium">{totalUpvotes} likes</span>
              {totalDownvotes > 0 && (
                <span className="text-gray-500 ml-2">{totalDownvotes} dislikes</span>
              )}
            </div>
          </div>
          {(totalUpvotes + totalDownvotes) > 0 && (
            <div className="mt-2">
              <div className="text-xs text-gray-600 mb-1">
                {Math.round((totalUpvotes / (totalUpvotes + totalDownvotes)) * 100)}% positive
              </div>
              <div className="w-full bg-gray-200 rounded-full h-1">
                <div 
                  className="bg-green-500 h-1 rounded-full transition-all" 
                  style={{ width: `${(totalUpvotes / (totalUpvotes + totalDownvotes)) * 100}%` }}
                />
              </div>
            </div>
          )}
        </Card>
      )}
    </div>
  );
}