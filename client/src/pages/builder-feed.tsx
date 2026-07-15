import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ExternalLink, Camera } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { UnifiedHeader } from "@/components/unified-header";

interface FeedPost {
  id: number;
  builder_id: number;
  business_name: string;
  location: string;
  instagram_url: string;
  image_url: string;
  caption: string | null;
  permalink: string | null;
  post_type: string;
  post_date: string | null;
}

interface FeedResponse {
  posts: FeedPost[];
  total: number;
  page: number;
  pages: number;
}

function PostCard({ post }: { post: FeedPost }) {
  const [imgError, setImgError] = useState(false);

  return (
    <div className="group relative overflow-hidden rounded-xl bg-white border border-gray-100 shadow-sm hover:shadow-md transition-all duration-200">
      <div className="aspect-square overflow-hidden bg-gray-50">
        {!imgError ? (
          <img
            src={post.image_url}
            alt={post.caption?.slice(0, 80) ?? `Post by ${post.business_name}`}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-200">
            <Camera className="h-10 w-10" />
          </div>
        )}

        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/25 transition-colors duration-200 flex items-center justify-center opacity-0 group-hover:opacity-100">
          {post.permalink && (
            <a href={post.permalink} target="_blank" rel="noopener noreferrer"
               className="bg-white/90 rounded-full p-2 hover:bg-white transition-colors">
              <ExternalLink className="h-4 w-4 text-gray-700" />
            </a>
          )}
        </div>
      </div>

      <div className="p-3">
        <a href={`/builder/${post.builder_id}`}
           className="text-sm font-medium text-neutral hover:text-primary transition-colors line-clamp-1">
          {post.business_name}
        </a>
        {post.location && (
          <p className="text-xs text-gray-400 mt-0.5">{post.location}</p>
        )}
        {post.caption && (
          <p className="text-xs text-gray-400 mt-1.5 line-clamp-2 leading-relaxed">
            {post.caption}
          </p>
        )}
        {post.post_date && (
          <p className="text-[10px] text-gray-300 mt-1.5">
            {new Date(post.post_date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
          </p>
        )}
      </div>
    </div>
  );
}

export default function BuilderFeed() {
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery<FeedResponse>({
    queryKey: ["/api/feed", page],
    queryFn: () => fetch(`/api/feed?page=${page}&limit=24`).then(r => r.json()),
  });

  const posts = data?.posts ?? [];

  return (
    <div className="min-h-screen bg-white">
      <UnifiedHeader />

      {/* Page header */}
      <div className="border-b border-gray-100 bg-white pt-8 pb-6 px-6">
        <div className="max-w-5xl mx-auto">
          <p className="text-[10px] tracking-widest uppercase text-gray-400 mb-1">Live from the shop</p>
          <h1 className="font-display text-2xl text-neutral">Building</h1>
          <p className="text-sm text-gray-400 mt-1">
            Real work from our builder community — in progress and newly finished.
          </p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        {isLoading && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="rounded-xl overflow-hidden">
                <div className="aspect-square bg-gray-100 animate-pulse" />
                <div className="p-3 space-y-1.5">
                  <div className="h-3 bg-gray-100 rounded animate-pulse w-3/4" />
                  <div className="h-2 bg-gray-100 rounded animate-pulse w-1/2" />
                </div>
              </div>
            ))}
          </div>
        )}

        {!isLoading && posts.length === 0 && (
          <div className="text-center py-24">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <Camera className="h-8 w-8 text-primary/40" />
            </div>
            <h2 className="font-display text-lg text-neutral mb-2">Nothing yet</h2>
            <p className="text-sm text-gray-400 max-w-sm mx-auto leading-relaxed">
              Builder posts will appear here once builders opt in and our team approves their content.
            </p>
          </div>
        )}

        {!isLoading && posts.length > 0 && (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {posts.map(post => <PostCard key={post.id} post={post} />)}
            </div>

            {(data?.pages ?? 1) > 1 && (
              <div className="flex justify-center gap-2 mt-10">
                <Button variant="outline" size="sm" disabled={page <= 1}
                  onClick={() => { setPage(p => p - 1); window.scrollTo(0, 0); }}>
                  Previous
                </Button>
                <span className="px-4 py-2 text-sm text-gray-400">
                  Page {data?.page} of {data?.pages}
                </span>
                <Button variant="outline" size="sm" disabled={page >= (data?.pages ?? 1)}
                  onClick={() => { setPage(p => p + 1); window.scrollTo(0, 0); }}>
                  Next
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
