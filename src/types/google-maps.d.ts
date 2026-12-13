declare namespace google.maps {
  function importLibrary(libraryName: string): Promise<any>;

  interface LatLngLiteral {
    lat: number;
    lng: number;
  }

  class LatLng {
    lat(): number;
    lng(): number;
  }

  class Map {
    constructor(mapDiv: HTMLElement, opts?: Record<string, any>);
    panTo(latLng: LatLngLiteral): void;
    setZoom(zoom: number): void;
  }

  class Circle {
    constructor(opts?: Record<string, any>);
    setMap(map: Map | null): void;
  }

  interface MapsLibrary {
    Map: typeof Map;
  }

  interface MarkerLibrary {
    AdvancedMarkerElement: new (opts?: Record<string, any>) => {
      addListener(eventName: string, handler: () => void): void;
      setMap?: (map: Map | null) => void;
    };
  }

  namespace places {
    interface PlaceResultItem {
      id: string;
      displayName?: string;
      location?: LatLng;
      rating?: number;
      userRatingCount?: number;
      priceLevel?: string;
      regularOpeningHours?: unknown;
      photos?: Array<{ getURI(opts: { maxWidth?: number; maxHeight?: number }): string }>;
      formattedAddress?: string;
      googleMapsURI?: string;
    }

    interface SearchNearbyRequest {
      fields: string[];
      locationRestriction: { center: LatLngLiteral; radius: number };
      includedPrimaryTypes?: string[];
      maxResultCount?: number;
      rankPreference?: string;
    }
  }

  interface PlacesLibrary {
    Place: {
      searchNearby(req: places.SearchNearbyRequest): Promise<{ places: places.PlaceResultItem[] }>;
    };
    SearchNearbyRankPreference: {
      POPULARITY: string;
      DISTANCE: string;
    };
  }

  interface StreetViewLibrary {
    StreetViewStatus: { OK: string };
    StreetViewService: new () => {
      getPanorama(
        req: { location: LatLngLiteral; radius: number },
        cb: (data: { location?: { latLng?: LatLng } } | null, status: string) => void
      ): void;
    };
    StreetViewPanorama: new (
      container: HTMLElement,
      opts?: Record<string, any>
    ) => unknown;
  }
}
