import { useQuery } from "@tanstack/react-query";
import { MapPin } from "lucide-react";

interface GeoCoords {
  lat: number;
  lng: number;
  displayName: string;
}

async function geocodeLocation(zipCode?: string, location?: string): Promise<GeoCoords | null> {
  const q = zipCode
    ? `postalcode=${encodeURIComponent(zipCode)}&country=US`
    : `q=${encodeURIComponent(location || "")}&countrycodes=us`;
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?${q}&format=json&limit=1&addressdetails=1`,
      { headers: { "Accept-Language": "en" } }
    );
    const data = await res.json();
    if (data.length > 0) {
      return {
        lat: parseFloat(data[0].lat),
        lng: parseFloat(data[0].lon),
        displayName: data[0].display_name,
      };
    }
  } catch {}
  return null;
}

interface LocationMapProps {
  zipCode?: string;
  location?: string;
  height?: number;
  className?: string;
  zoom?: number;
}

export function LocationMap({
  zipCode,
  location,
  height = 180,
  className = "",
  zoom = 12,
}: LocationMapProps) {
  const key = zipCode || location || "";

  const { data: coords, isLoading } = useQuery<GeoCoords | null>({
    queryKey: ["geocode", key],
    queryFn: () => geocodeLocation(zipCode, location),
    enabled: !!key,
    staleTime: 1000 * 60 * 60,
    retry: false,
  });

  if (isLoading) {
    return (
      <div
        className={`bg-gray-100 rounded-lg animate-pulse flex items-center justify-center ${className}`}
        style={{ height }}
      >
        <MapPin className="h-5 w-5 text-gray-300" />
      </div>
    );
  }

  if (!coords) {
    return (
      <div
        className={`bg-gray-50 rounded-lg flex items-center justify-center border border-gray-100 ${className}`}
        style={{ height }}
      >
        <div className="flex items-center gap-2 text-gray-400 text-sm">
          <MapPin className="h-4 w-4" />
          {location || zipCode}
        </div>
      </div>
    );
  }

  const delta = zoom <= 11 ? 0.08 : 0.04;
  const bbox = `${coords.lng - delta},${coords.lat - delta},${coords.lng + delta},${coords.lat + delta}`;
  const src = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${coords.lat},${coords.lng}`;

  return (
    <div
      className={`rounded-lg overflow-hidden border border-gray-100 relative ${className}`}
      style={{ height }}
    >
      <iframe
        src={src}
        width="100%"
        height={height}
        style={{ border: 0, display: "block" }}
        title={`Map of ${location || zipCode}`}
        loading="lazy"
      />
      <div className="absolute bottom-2 left-2 bg-white/90 backdrop-blur-sm border border-gray-200 rounded-full px-2.5 py-1 flex items-center gap-1.5 shadow-sm pointer-events-none">
        <MapPin className="h-3 w-3 text-primary" />
        <span className="text-[11px] font-medium text-neutral">{location || zipCode}</span>
      </div>
    </div>
  );
}

interface StaticMapImageProps {
  zipCode?: string;
  location?: string;
  height?: number;
  className?: string;
}

export function StaticMapImage({ zipCode, location, height = 120, className = "" }: StaticMapImageProps) {
  const key = zipCode || location || "";

  const { data: coords, isLoading } = useQuery<GeoCoords | null>({
    queryKey: ["geocode", key],
    queryFn: () => geocodeLocation(zipCode, location),
    enabled: !!key,
    staleTime: 1000 * 60 * 60,
    retry: false,
  });

  if (isLoading) {
    return (
      <div
        className={`bg-gray-100 animate-pulse ${className}`}
        style={{ height }}
      />
    );
  }

  if (!coords) {
    return (
      <div
        className={`bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center ${className}`}
        style={{ height }}
      >
        <div className="flex flex-col items-center gap-1 text-gray-400">
          <MapPin className="h-5 w-5" />
          <span className="text-xs">{location || zipCode}</span>
        </div>
      </div>
    );
  }

  const zoom = 11;
  const src = `https://staticmap.openstreetmap.de/staticmap.php?center=${coords.lat},${coords.lng}&zoom=${zoom}&size=400x${height}&maptype=mapnik&markers=${coords.lat},${coords.lng},red-pushpin`;

  return (
    <div className={`relative overflow-hidden ${className}`} style={{ height }}>
      <img
        src={src}
        alt={`Map of ${location || zipCode}`}
        className="w-full h-full object-cover"
        loading="lazy"
        onError={(e) => {
          const el = e.currentTarget.parentElement;
          if (el) {
            el.innerHTML = `<div class="w-full h-full bg-gradient-to-br from-teal-50 to-emerald-100 flex items-center justify-center"><div class="text-center text-gray-500"><svg class="w-5 h-5 mx-auto mb-1 opacity-40" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/></svg><span class="text-xs">${location || zipCode}</span></div></div>`;
          }
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent pointer-events-none" />
    </div>
  );
}
