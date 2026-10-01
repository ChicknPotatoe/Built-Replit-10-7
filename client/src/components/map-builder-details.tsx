import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { ChevronLeft, ChevronRight, ExternalLink, MapPin, X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface MapBuilderDetailsProps {
  builder: any;
  onClose: () => void;
}

interface WorkItem {
  id?: number | string;
  title?: string;
  description?: string;
  category?: string;
  materials?: string[] | string;
  dimensions?: string;
  finish?: string;
  yearBuilt?: number | string;
  condition?: string;
  primaryImageUrl?: string;
  imageUrls?: string[];
  imageUrl?: string;
  price?: string | number;
  forSale?: boolean;
  askingPrice?: string | number;
}

function WorkCarousel({
  title,
  items,
  isLoading,
  isError,
  emptyMessage,
  catalog = false,
}: {
  title: string;
  items?: WorkItem[];
  isLoading: boolean;
  isError: boolean;
  emptyMessage: string;
  catalog?: boolean;
}) {
  const railRef = useRef<HTMLDivElement>(null);
  const [canScrollBack, setCanScrollBack] = useState(false);
  const [canScrollForward, setCanScrollForward] = useState(false);

  const updateScrollButtons = () => {
    const rail = railRef.current;
    if (!rail) return;
    setCanScrollBack(rail.scrollLeft > 0);
    setCanScrollForward(rail.scrollLeft + rail.clientWidth < rail.scrollWidth - 1);
  };

  useEffect(() => {
    updateScrollButtons();
    const rail = railRef.current;
    if (!rail) return;
    rail.addEventListener("scroll", updateScrollButtons, { passive: true });
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(updateScrollButtons) : null;
    observer?.observe(rail);
    return () => {
      rail.removeEventListener("scroll", updateScrollButtons);
      observer?.disconnect();
    };
  }, [items]);

  const scroll = (direction: -1 | 1) => {
    const rail = railRef.current;
    if (!rail) return;
    rail.scrollBy({ left: direction * Math.max(220, rail.clientWidth * 0.8), behavior: "smooth" });
  };

  return (
    <section className="mt-5" aria-label={title}>
      <div className="mb-2 flex items-center justify-between gap-2">
        <h4 className="text-sm font-semibold text-stone-800">{title}</h4>
        {!isLoading && !isError && (items?.length ?? 0) > 1 && (
          <div className="flex gap-1">
            <Button type="button" variant="outline" size="icon" className="h-8 w-8" aria-label={`Scroll ${title} backward`} disabled={!canScrollBack} onClick={() => scroll(-1)}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button type="button" variant="outline" size="icon" className="h-8 w-8" aria-label={`Scroll ${title} forward`} disabled={!canScrollForward} onClick={() => scroll(1)}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        )}
      </div>

      {isLoading ? (
        <p className="py-3 text-xs text-stone-500" role="status">Loading {title.toLowerCase()}…</p>
      ) : isError ? (
        <p className="py-3 text-xs text-red-700" role="alert">Could not load {title.toLowerCase()}. Please try again later.</p>
      ) : !items?.length ? (
        <p className="py-3 text-xs text-stone-500">{emptyMessage}</p>
      ) : (
        <div
          ref={railRef}
          className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-3 touch-pan-x overscroll-x-contain"
          tabIndex={0}
          role="region"
          aria-label={`${title} carousel. Use the left and right arrow keys to scroll.`}
          onKeyDown={(event) => {
            if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
              event.preventDefault();
              scroll(event.key === "ArrowRight" ? 1 : -1);
            }
          }}
        >
          {items.map((item, index) => {
            const image = item.primaryImageUrl || item.imageUrls?.[0] || item.imageUrl;
            const materials = Array.isArray(item.materials) ? item.materials.join(", ") : item.materials;
            const card = (
              <article className="h-full w-56 shrink-0 snap-start overflow-hidden rounded-lg border border-stone-200 bg-white">
                <div className="aspect-[4/3] bg-stone-100">
                  {image ? (
                    <img src={image} alt={item.title || "Builder work"} loading="lazy" className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full items-center justify-center text-xs text-stone-400">No image available</div>
                  )}
                </div>
                <div className="space-y-1.5 p-3">
                  <h5 className="line-clamp-2 text-sm font-medium text-stone-800">{item.title || "No title provided"}</h5>
                  {item.description && <p className="line-clamp-2 text-xs leading-5 text-stone-600">{item.description}</p>}
                  <div className="flex flex-wrap gap-x-2 gap-y-1 text-[11px] text-stone-500">
                    {item.category && <span>{item.category}</span>}
                    {materials && <span>{materials}</span>}
                    {item.dimensions && <span>{item.dimensions}</span>}
                    {item.finish && <span>Finish: {item.finish}</span>}
                    {item.yearBuilt && <span>{item.yearBuilt}</span>}
                    {item.condition && <span>{item.condition}</span>}
                    {item.forSale && item.askingPrice && <span>For sale · ${item.askingPrice}</span>}
                    {!catalog && item.price && <span>Price: ${item.price}</span>}
                  </div>
                  {catalog && <span className="inline-flex items-center gap-1 text-xs font-medium text-teal-700">View piece <ExternalLink className="h-3 w-3" /></span>}
                </div>
              </article>
            );

            return catalog && item.id ? (
              <Link key={item.id} href={`/pieces/${item.id}`} className="block focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2 rounded-lg">
                {card}
              </Link>
            ) : <div key={item.id ?? `${item.title}-${index}`}>{card}</div>;
          })}
        </div>
      )}
    </section>
  );
}

export function MapBuilderDetails({ builder, onClose }: MapBuilderDetailsProps) {
  const builderId = Number(builder?.id);
  const validBuilderId = Number.isInteger(builderId) && builderId > 0;
  const { data: portfolio, isLoading: portfolioLoading, isError: portfolioError } = useQuery<WorkItem[]>({
    queryKey: ["/api/builders", builderId, "portfolio"],
    queryFn: async () => {
      const response = await fetch(`/api/builders/${builderId}/portfolio`);
      if (!response.ok) throw new Error("Failed to fetch builder portfolio");
      return response.json();
    },
    enabled: validBuilderId,
  });
  const { data: pieces, isLoading: piecesLoading, isError: piecesError } = useQuery<WorkItem[]>({
    queryKey: ["/api/pieces", { builderId, catalogOnly: true }],
    queryFn: async () => {
      const response = await fetch(`/api/pieces?builderId=${builderId}&catalogOnly=true&limit=12`);
      if (!response.ok) throw new Error("Failed to fetch builder catalog");
      return response.json();
    },
    enabled: validBuilderId,
  });

  if (!builder) return null;

  const publicLinks = [
    ["Website", builder.websiteUrl],
    ["Instagram", builder.instagramUrl],
  ].filter(([, value]) => typeof value === "string" && /^https?:\/\//i.test(value)) as [string, string][];

  return (
    <div className="min-w-0">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="truncate text-sm font-semibold text-stone-800">{builder.businessName || builder.name || "Furniture maker"}</h3>
          {(builder.location || builder.nearestCity) && (
            <p className="mt-1 flex items-center gap-1 text-xs text-stone-500">
              <MapPin className="h-3 w-3 shrink-0" />
              {builder.location || builder.nearestCity}
            </p>
          )}
        </div>
        <button type="button" aria-label="Close builder details" onClick={onClose} className="shrink-0 rounded-full p-1 text-stone-400 hover:bg-stone-100 hover:text-stone-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600">
          <X className="h-5 w-5" />
        </button>
      </div>

      {builder.bio && <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-stone-600">{builder.bio}</p>}
      {Array.isArray(builder.specialties) && builder.specialties.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {builder.specialties.map((specialty: string) => <span key={specialty} className="rounded-full bg-teal-50 px-2 py-1 text-[11px] text-teal-800">{specialty}</span>)}
        </div>
      )}
      {typeof builder.specialties === "string" && builder.specialties.trim() && (
        <p className="mt-3 text-sm text-stone-600">{builder.specialties}</p>
      )}
      {publicLinks.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs">
          {publicLinks.map(([label, href]) => <a key={label} href={href} target="_blank" rel="noreferrer" className="text-teal-700 underline underline-offset-2">{label}</a>)}
        </div>
      )}

      <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
        <Button asChild variant="outline" className="w-full">
          <Link href={`/builder/${builder.id}`}>View builder profile</Link>
        </Button>
        {validBuilderId ? (
          <Button asChild className="w-full">
            <Link href={`/create-order?builderId=${builderId}`}>Contact / Request this builder</Link>
          </Button>
        ) : (
          <Button type="button" className="w-full" disabled>Contact / Request this builder</Button>
        )}
      </div>

      {validBuilderId && (
        <>
          <WorkCarousel title="Catalog" items={pieces} isLoading={piecesLoading} isError={piecesError} emptyMessage="No catalog pieces are available yet." catalog />
          <WorkCarousel title="Recent work" items={portfolio} isLoading={portfolioLoading} isError={portfolioError} emptyMessage="No portfolio work is available yet." />
        </>
      )}

    </div>
  );
}