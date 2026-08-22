// Minimal ambient declarations for the Google Maps JS API surface used in this app.
// The full @types/google.maps package is not installed; this covers only the
// classes and shapes referenced by builder-map.tsx and marketplace-browse.tsx.
declare namespace google {
  namespace maps {
    interface LatLngLiteral {
      lat: number;
      lng: number;
    }

    interface LatLng {
      lat(): number;
      lng(): number;
    }

    class Size {
      constructor(width: number, height: number, widthUnit?: string, heightUnit?: string);
      width: number;
      height: number;
    }

    interface Icon {
      url: string;
      scaledSize?: Size;
    }

    interface MapOptions {
      center?: LatLngLiteral | LatLng;
      zoom?: number;
      styles?: unknown[];
      [key: string]: unknown;
    }

    class Map {
      constructor(element: HTMLElement, opts?: MapOptions);
      getZoom(): number | undefined;
      setZoom(zoom: number): void;
      addListener(eventName: string, handler: (...args: unknown[]) => void): unknown;
      fitBounds(bounds: LatLngBounds): void;
    }

    interface MarkerOptions {
      position?: LatLngLiteral | LatLng;
      map?: Map | null;
      title?: string;
      icon?: string | Icon;
    }

    class Marker {
      constructor(opts?: MarkerOptions);
      setMap(map: Map | null): void;
      getPosition(): LatLng | null | undefined;
      addListener(eventName: string, handler: (...args: unknown[]) => void): unknown;
    }

    class LatLngBounds {
      constructor();
      extend(point: LatLng | LatLngLiteral): LatLngBounds;
    }
  }
}

interface Window {
  google: typeof google;
}
