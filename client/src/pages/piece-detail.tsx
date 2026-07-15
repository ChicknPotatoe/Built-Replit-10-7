import { useQuery } from "@tanstack/react-query";
import { useParams, Link } from "wouter";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Hammer, Calendar, MapPin, Package, ExternalLink, Tag, ShoppingBag } from "lucide-react";

interface Piece {
  id: number;
  title: string;
  description: string;
  category: string;
  materials: string[];
  dimensions: string;
  finish: string;
  primaryImageUrl: string;
  imageUrls: string[];
  source: string;
  orderId: string;
  orderTitle: string;
  orderStatus: string;
  builderId: number;
  builderName: string;
  builderImage: string;
  builderCity: string;
  builderState: string;
  ownerId: string;
  ownerName: string;
  inCatalog: boolean;
  forSale: boolean;
  askingPrice: string;
  condition: string;
  yearBuilt: number;
  location: string;
  zipCode: string;
  buildNotes: string;
  status: string;
  createdAt: string;
}

const SOURCE_LABELS: Record<string, { label: string; color: string }> = {
  platform_order: { label: "Built on Platform", color: "bg-teal-50 text-teal-700 border-teal-200" },
  pre_platform:   { label: "Historic Build",    color: "bg-amber-50 text-amber-700 border-amber-200" },
  standalone:     { label: "Catalog Entry",     color: "bg-stone-50 text-stone-600 border-stone-200" },
};

export default function PieceDetail() {
  const { id } = useParams<{ id: string }>();

  const { data: piece, isLoading, isError } = useQuery<Piece>({
    queryKey: ["/api/pieces", id],
    queryFn: () => fetch(`/api/pieces/${id}`).then(r => {
      if (!r.ok) throw new Error("Not found");
      return r.json();
    }),
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-stone-50 py-10">
        <div className="max-w-4xl mx-auto px-4">
          <Skeleton className="h-6 w-32 mb-6" />
          <div className="grid md:grid-cols-2 gap-8">
            <Skeleton className="aspect-square rounded-lg" />
            <div className="space-y-3">
              <Skeleton className="h-8 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-24 w-full" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (isError || !piece) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center">
        <div className="text-center">
          <Package size={40} className="mx-auto text-stone-300 mb-3" />
          <p className="text-stone-500 text-sm">Piece not found.</p>
          <Link href="/catalog">
            <Button variant="link" className="mt-2 text-teal-600">Back to Catalog</Button>
          </Link>
        </div>
      </div>
    );
  }

  const src = SOURCE_LABELS[piece.source] || SOURCE_LABELS.standalone;
  const images = [piece.primaryImageUrl, ...(piece.imageUrls || [])].filter(Boolean) as string[];

  return (
    <div className="min-h-screen bg-stone-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Back */}
        <Link href="/catalog">
          <button className="flex items-center gap-1.5 text-stone-500 hover:text-stone-700 text-sm mb-6">
            <ArrowLeft size={14} />
            Back to Catalog
          </button>
        </Link>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Images */}
          <div className="space-y-3">
            <div className="aspect-square bg-stone-100 rounded-lg overflow-hidden">
              {images[0] ? (
                <img
                  src={images[0]}
                  alt={piece.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-stone-300">
                  <Package size={48} />
                  <span className="text-sm mt-2">No photo</span>
                </div>
              )}
            </div>
            {images.length > 1 && (
              <div className="grid grid-cols-4 gap-2">
                {images.slice(1, 5).map((img, i) => (
                  <div key={i} className="aspect-square bg-stone-100 rounded overflow-hidden">
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Details */}
          <div>
            <div className="flex flex-wrap gap-1.5 mb-3">
              <span className={`text-xs border rounded px-2 py-0.5 ${src.color}`}>
                {src.label}
              </span>
              {piece.category && (
                <span className="text-xs border rounded px-2 py-0.5 bg-stone-50 text-stone-500 border-stone-200 capitalize">
                  {piece.category}
                </span>
              )}
              {piece.forSale && (
                <span className="text-xs border rounded px-2 py-0.5 bg-green-50 text-green-700 border-green-200 flex items-center gap-1">
                  <Tag size={10} /> For Sale
                </span>
              )}
            </div>

            <h1 className="font-playfair text-2xl text-stone-800 mb-1">{piece.title}</h1>

            {piece.forSale && piece.askingPrice && (
              <p className="text-teal-700 font-semibold text-xl mb-3">
                ${parseFloat(piece.askingPrice).toLocaleString()}
                {piece.condition && (
                  <span className="text-stone-400 font-normal text-sm ml-2 capitalize">· {piece.condition}</span>
                )}
              </p>
            )}

            {piece.description && (
              <p className="text-stone-600 text-sm leading-relaxed mb-4">{piece.description}</p>
            )}

            {/* Meta grid */}
            <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm mb-4">
              {piece.builderName && (
                <div>
                  <span className="text-stone-400 text-xs block">Builder</span>
                  {piece.builderId ? (
                    <Link href={`/builder/${piece.builderId}`}>
                      <span className="text-teal-600 hover:underline flex items-center gap-1">
                        <Hammer size={11} /> {piece.builderName}
                      </span>
                    </Link>
                  ) : (
                    <span className="text-stone-700 flex items-center gap-1"><Hammer size={11} /> {piece.builderName}</span>
                  )}
                </div>
              )}
              {piece.yearBuilt && (
                <div>
                  <span className="text-stone-400 text-xs block">Year Built</span>
                  <span className="text-stone-700 flex items-center gap-1"><Calendar size={11} /> {piece.yearBuilt}</span>
                </div>
              )}
              {(piece.location || piece.zipCode || piece.builderCity) && (
                <div>
                  <span className="text-stone-400 text-xs block">Location</span>
                  <span className="text-stone-700 flex items-center gap-1">
                    <MapPin size={11} />
                    {piece.location || [piece.builderCity, piece.builderState].filter(Boolean).join(", ") || piece.zipCode}
                  </span>
                </div>
              )}
              {piece.dimensions && (
                <div>
                  <span className="text-stone-400 text-xs block">Dimensions</span>
                  <span className="text-stone-700">{piece.dimensions}</span>
                </div>
              )}
              {piece.finish && (
                <div>
                  <span className="text-stone-400 text-xs block">Finish</span>
                  <span className="text-stone-700">{piece.finish}</span>
                </div>
              )}
              {piece.ownerName && (
                <div>
                  <span className="text-stone-400 text-xs block">Owner</span>
                  <span className="text-stone-700">{piece.ownerName}</span>
                </div>
              )}
            </div>

            {/* Materials */}
            {piece.materials && piece.materials.length > 0 && (
              <div className="mb-4">
                <span className="text-stone-400 text-xs block mb-1">Materials</span>
                <div className="flex flex-wrap gap-1">
                  {piece.materials.map((m, i) => (
                    <span key={i} className="text-xs bg-stone-100 text-stone-600 rounded px-2 py-0.5">
                      {m}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Build notes */}
            {piece.buildNotes && (
              <div className="mb-4 bg-stone-50 border border-stone-200 rounded p-3">
                <span className="text-stone-400 text-xs block mb-1">Build Notes</span>
                <p className="text-stone-600 text-sm">{piece.buildNotes}</p>
              </div>
            )}

            {/* Linked order */}
            {piece.orderId && (
              <div className="mb-4 border border-stone-200 rounded p-3 bg-white">
                <span className="text-stone-400 text-xs block mb-1">Source Order</span>
                <Link href={`/orders/${piece.orderId}`}>
                  <span className="text-teal-600 hover:underline text-sm flex items-center gap-1">
                    <ExternalLink size={11} />
                    {piece.orderTitle || "View Order"}
                  </span>
                </Link>
              </div>
            )}

            {/* CTAs */}
            <div className="flex gap-2 flex-wrap mt-2">
              {piece.forSale ? (
                <Link href={`/marketplace/browse`}>
                  <Button size="sm" className="bg-teal-600 hover:bg-teal-700 text-white gap-1.5">
                    <ShoppingBag size={13} /> View in Marketplace
                  </Button>
                </Link>
              ) : (
                piece.builderId && (
                  <Link href={`/builder/${piece.builderId}`}>
                    <Button size="sm" variant="outline" className="border-stone-300 text-stone-700 gap-1.5">
                      <Hammer size={13} /> View Builder
                    </Button>
                  </Link>
                )
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
