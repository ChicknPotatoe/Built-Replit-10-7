import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ExternalLink, Instagram, Camera } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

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
    <div className="group relative overflow-hidden rounded-lg bg-white border border-gray-100 shadow-sm hover:shadow-md transition-all duration-200">
      <div className="aspect-square overflow-hidden bg-gray-50">
        {!imgError ? (
          <img
            src={post.image_url}
            alt={post.caption?.slice(0, 80) ?? `Post by ${post.business_name}`}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-300">
            <Camera className="h-10 w-10" />
          </div>
        )}

        {/* hover overlay */}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors duration-200 flex items-center justify-center opacity-0 group-hover:opacity-100">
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
           className="text-sm font-medium text-gray-800 hover:text-teal-700 transition-colors line-clamp-1">
          {post.business_name}
        </a>
        {post.location && (
          <p className="text-xs text-gray-400 mt-0.5">{post.location}</p>
        )}
        {post.caption && (
          <p className="text-xs text-gray-500 mt-1.5 line-clamp-2 leading-relaxed">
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
  const [page, setPage]           = useState(1);
  const [builderFilter, setBuilderFilter] = useState<string>("all");

  const { data, isLoading } = useQuery<FeedResponse>({
    queryKey: ["/api/feed", page, builderFilter],
    queryFn: () => {
      const params = new URLSearchParams({ page: String(page), limit: "24" });
      if (builderFilter !== "all") params.set("builder_id", builderFilter);
      return fetch(`/api/feed?${params}`).then(r => r.json());
    },
  });

  const posts = data?.posts ?? [];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Instagram className="h-5 w-5 text-[#E1306C]" />
                <span className="text-xs font-medium uppercase tracking-widest text-gray-400">From the Shop</span>
              </div>
              <h1 className="text-3xl font-serif text-gray-800">Builder Feed</h1>
              <p className="text-sm text-gray-500 mt-1">
                Real work from our builder community — curated and approved by our team.
              </p>
            </div>

            {(data?.total ?? 0) > 0 && (
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <Badge variant="secondary">{data?.total} posts</Badge>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        {/* Loading */}
        {isLoading && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="rounded-lg overflow-hidden">
                <div className="aspect-square bg-gray-200 animate-pulse" />
                <div className="p-3 space-y-1.5">
                  <div className="h-3 bg-gray-200 rounded animate-pulse w-3/4" />
                  <div className="h-2 bg-gray-200 rounded animate-pulse w-1/2" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Empty */}
        {!isLoading && posts.length === 0 && (
          <div className="text-center py-24">
            <Instagram className="h-14 w-14 text-gray-200 mx-auto mb-4" />
            <h2 className="text-lg font-medium text-gray-500">No posts yet</h2>
            <p className="text-sm text-gray-400 mt-1 max-w-sm mx-auto">
              Builder posts will appear here once builders opt in and our team approves their content.
            </p>
          </div>
        )}

        {/* Grid */}
        {!isLoading && posts.length > 0 && (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {posts.map(post => <PostCard key={post.id} post={post} />)}
            </div>

            {/* Pagination */}
            {(data?.pages ?? 1) > 1 && (
              <div className="flex justify-center gap-2 mt-10">
                <Button
                  variant="outline" size="sm"
                  disabled={page <= 1}
                  onClick={() => { setPage(p => p - 1); window.scrollTo(0, 0); }}
                >
                  Previous
                </Button>
                <span className="px-4 py-2 text-sm text-gray-500">
                  Page {data?.page} of {data?.pages}
                </span>
                <Button
                  variant="outline" size="sm"
                  disabled={page >= (data?.pages ?? 1)}
                  onClick={() => { setPage(p => p + 1); window.scrollTo(0, 0); }}
                >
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
