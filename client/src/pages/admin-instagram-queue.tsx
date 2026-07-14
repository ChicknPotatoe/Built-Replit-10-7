import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, XCircle, Trash2, RefreshCw, ExternalLink, Instagram, Clock, Camera } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient as qc } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface QueuePost {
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
  fetched_at: string;
  status: string;
  reviewed_by: string | null;
  reviewed_at: string | null;
  review_notes: string | null;
}

interface Stats { pending: number; approved: number; rejected: number }

function PostCard({
  post,
  onApprove,
  onReject,
  onDelete,
  busy,
}: {
  post: QueuePost;
  onApprove: (id: number, notes?: string) => void;
  onReject:  (id: number, notes?: string) => void;
  onDelete:  (id: number) => void;
  busy: boolean;
}) {
  const [note, setNote]         = useState("");
  const [showNote, setShowNote] = useState(false);
  const [imgError, setImgError] = useState(false);

  return (
    <div className="bg-white border border-gray-100 rounded-xl overflow-hidden shadow-sm flex flex-col">
      {/* Image */}
      <div className="aspect-square relative overflow-hidden bg-gray-50">
        {!imgError ? (
          <img
            src={post.image_url}
            alt={post.caption?.slice(0, 60) ?? "Instagram post"}
            className="w-full h-full object-cover"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-200">
            <Camera className="h-10 w-10" />
          </div>
        )}
        {post.permalink && (
          <a href={post.permalink} target="_blank" rel="noopener noreferrer"
             className="absolute top-2 right-2 bg-white/80 rounded-full p-1.5 hover:bg-white transition-colors">
            <ExternalLink className="h-3 w-3 text-gray-600" />
          </a>
        )}
      </div>

      {/* Meta */}
      <div className="p-3 flex-1 flex flex-col gap-2">
        <div>
          <p className="font-medium text-sm text-gray-800 line-clamp-1">{post.business_name}</p>
          {post.location && <p className="text-xs text-gray-400">{post.location}</p>}
        </div>

        {post.caption && (
          <p className="text-xs text-gray-500 line-clamp-3 leading-relaxed">{post.caption}</p>
        )}

        <div className="flex items-center gap-1.5 flex-wrap">
          <Badge variant="outline" className="text-[10px]">{post.post_type}</Badge>
          {post.post_date && (
            <span className="text-[10px] text-gray-400">
              {new Date(post.post_date).toLocaleDateString()}
            </span>
          )}
        </div>

        <p className="text-[10px] text-gray-300">
          Fetched {new Date(post.fetched_at).toLocaleDateString()}
        </p>

        {post.review_notes && (
          <p className="text-xs text-amber-600 bg-amber-50 rounded px-2 py-1">{post.review_notes}</p>
        )}

        {/* Review note input (collapsible) */}
        {showNote && (
          <Textarea
            placeholder="Optional note…"
            value={note}
            onChange={e => setNote(e.target.value)}
            className="text-xs min-h-[60px]"
          />
        )}

        {post.status === "pending" && (
          <div className="flex gap-1.5 mt-auto pt-1">
            <Button
              size="sm" variant="ghost"
              className="flex-1 text-green-700 hover:bg-green-50 text-xs h-8"
              disabled={busy}
              onClick={() => onApprove(post.id, note || undefined)}
            >
              <CheckCircle2 className="h-3.5 w-3.5 mr-1" /> Approve
            </Button>
            <Button
              size="sm" variant="ghost"
              className="flex-1 text-red-600 hover:bg-red-50 text-xs h-8"
              disabled={busy}
              onClick={() => onReject(post.id, note || undefined)}
            >
              <XCircle className="h-3.5 w-3.5 mr-1" /> Reject
            </Button>
            <Button
              size="sm" variant="ghost"
              className="text-gray-400 hover:bg-gray-50 text-xs h-8 px-2"
              onClick={() => setShowNote(s => !s)}
              title="Add note"
            >
              ✎
            </Button>
            <Button
              size="sm" variant="ghost"
              className="text-gray-300 hover:bg-gray-50 text-xs h-8 px-2"
              disabled={busy}
              onClick={() => onDelete(post.id)}
              title="Delete"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        )}

        {post.status !== "pending" && (
          <div className="flex items-center justify-between mt-auto pt-1">
            <Badge className={post.status === "approved"
              ? "bg-green-100 text-green-800 border-0"
              : "bg-red-100 text-red-800 border-0"}>
              {post.status === "approved" ? "Approved" : "Rejected"}
            </Badge>
            <Button
              size="sm" variant="ghost"
              className="text-gray-300 hover:bg-gray-50 text-xs h-7 px-2"
              disabled={busy}
              onClick={() => onDelete(post.id)}
            >
              <Trash2 className="h-3 w-3" />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function AdminInstagramQueue() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("pending");

  const { data: stats } = useQuery<Stats>({
    queryKey: ["/api/admin/instagram-queue/stats"],
  });

  const { data: posts = [], isLoading } = useQuery<QueuePost[]>({
    queryKey: ["/api/admin/instagram-queue", activeTab],
    queryFn: () => fetch(`/api/admin/instagram-queue?status=${activeTab}`, { credentials: "include" }).then(r => r.json()),
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["/api/admin/instagram-queue"] });
    queryClient.invalidateQueries({ queryKey: ["/api/admin/instagram-queue/stats"] });
  };

  const approveMutation = useMutation({
    mutationFn: ({ id, notes }: { id: number; notes?: string }) =>
      apiRequest("POST", `/api/admin/instagram-queue/${id}/approve`, { notes }),
    onSuccess: () => { toast({ title: "Post approved" }); invalidate(); },
    onError:   () => toast({ title: "Error", variant: "destructive" }),
  });

  const rejectMutation = useMutation({
    mutationFn: ({ id, notes }: { id: number; notes?: string }) =>
      apiRequest("POST", `/api/admin/instagram-queue/${id}/reject`, { notes }),
    onSuccess: () => { toast({ title: "Post rejected" }); invalidate(); },
    onError:   () => toast({ title: "Error", variant: "destructive" }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => apiRequest("DELETE", `/api/admin/instagram-queue/${id}`, {}),
    onSuccess: () => { toast({ title: "Post deleted" }); invalidate(); },
    onError:   () => toast({ title: "Error", variant: "destructive" }),
  });

  const busy = approveMutation.isPending || rejectMutation.isPending || deleteMutation.isPending;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-[#E1306C]/10 rounded-lg">
              <Instagram className="h-5 w-5 text-[#E1306C]" />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-gray-800">Instagram Feed Queue</h1>
              <p className="text-sm text-gray-500">Review and approve builder Instagram posts before they appear publicly.</p>
            </div>
          </div>
          <a href="/builder-feed" target="_blank">
            <Button variant="outline" size="sm" className="gap-1.5">
              <ExternalLink className="h-3.5 w-3.5" /> View Live Feed
            </Button>
          </a>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          {[
            { label: "Pending Review", count: stats?.pending ?? 0, color: "text-amber-600", bg: "bg-amber-50" },
            { label: "Approved",       count: stats?.approved ?? 0, color: "text-green-700", bg: "bg-green-50" },
            { label: "Rejected",       count: stats?.rejected ?? 0, color: "text-red-600",   bg: "bg-red-50"   },
          ].map(s => (
            <Card key={s.label} className="border-0 shadow-sm">
              <CardContent className={`p-4 ${s.bg} rounded-lg`}>
                <p className={`text-2xl font-bold ${s.color}`}>{s.count}</p>
                <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Note about opt-in builders */}
        <div className="bg-blue-50 border border-blue-100 rounded-lg px-4 py-3 mb-6 text-sm text-blue-700 flex items-start gap-2">
          <Clock className="h-4 w-4 mt-0.5 shrink-0" />
          <span>
            Posts appear here after a builder opts in and syncs their Instagram account. Approve or reject each post — 
            only <strong>approved</strong> posts are visible on the public Builder Feed. No content is ever auto-published.
          </span>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-3 mb-6 max-w-sm">
            <TabsTrigger value="pending">
              Pending {stats?.pending ? <Badge className="ml-1.5 bg-amber-500 text-white text-[10px] px-1.5 py-0">{stats.pending}</Badge> : null}
            </TabsTrigger>
            <TabsTrigger value="approved">Approved</TabsTrigger>
            <TabsTrigger value="rejected">Rejected</TabsTrigger>
          </TabsList>

          {["pending", "approved", "rejected"].map(tab => (
            <TabsContent key={tab} value={tab}>
              {isLoading && (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
                  {Array.from({ length: 10 }).map((_, i) => (
                    <div key={i} className="rounded-xl overflow-hidden">
                      <div className="aspect-square bg-gray-200 animate-pulse" />
                      <div className="p-3 space-y-2">
                        <div className="h-3 bg-gray-200 rounded animate-pulse w-3/4" />
                        <div className="h-2 bg-gray-200 rounded animate-pulse w-1/2" />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {!isLoading && posts.length === 0 && (
                <div className="text-center py-20 text-gray-400">
                  <Instagram className="h-12 w-12 mx-auto mb-3 opacity-30" />
                  <p className="text-sm">No {tab} posts</p>
                </div>
              )}

              {!isLoading && posts.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
                  {posts.map(post => (
                    <PostCard
                      key={post.id}
                      post={post}
                      busy={busy}
                      onApprove={(id, notes) => approveMutation.mutate({ id, notes })}
                      onReject={(id, notes)  => rejectMutation.mutate({ id, notes })}
                      onDelete={(id)         => deleteMutation.mutate(id)}
                    />
                  ))}
                </div>
              )}
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </div>
  );
}
