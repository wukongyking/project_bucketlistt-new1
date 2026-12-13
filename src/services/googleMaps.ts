import { NearbyCategory, NearbyPlaceItem } from '../types/explore';
import { getLocalPreviewNearbyPlaces } from '../data/destinations';
import { haversineMeters } from '../utils/geo';

let loadedKey: string | null = null;
let loadPromise: Promise<void> | null = null;

export function supports3DWebGL(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
    const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
    const lowMemory = typeof mem === 'number' && mem < 2;
    return Boolean(gl) && !lowMemory;
  } catch {
    return false;
  }
}

export function loadGoogleMapsApi(apiKey: string): Promise<void> {
  if (!apiKey) return Promise.reject(new Error('Missing Google Maps API key'));
  const g = (window as unknown as { google?: { maps?: { importLibrary?: unknown } } }).google;
  if (g?.maps?.importLibrary && loadedKey === apiKey) {
    return Promise.resolve();
  }
  if (loadPromise && loadedKey === apiKey) {
    return loadPromise;
  }

  loadedKey = apiKey;
  loadPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector('script[data-bl-gmaps="true"]');
    if (existing) existing.remove();

    const script = document.createElement('script');
    script.dataset.blGmaps = 'true';
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(
      apiKey
    )}&v=beta&libraries=maps3d,maps,marker,places,routes,streetView`;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      loadPromise = null;
      reject(new Error('Google Maps JS failed to load. Check key & referrer restrictions.'));
    };
    document.head.appendChild(script);
  });

  return loadPromise;
}

const CATEGORY_TO_PRIMARY_TYPES: Record<NearbyCategory, string[]> = {
  restaurant: ['restaurant', 'cafe'],
  lodging: ['hotel', 'hostel', 'lodging', 'resort_hotel', 'bed_and_breakfast'],
  atm: ['atm'],
  hospital: ['hospital'],
  gas_station: ['gas_station'],
};

const nearbyMemoryCache = new Map<string, { expiresAt: number; items: NearbyPlaceItem[] }>();

export async function fetchNearbyPlaces(params: {
  apiKey?: string;
  apiBaseUrl?: string;
  center: { lat: number; lng: number };
  radiusMeters: number;
  category: NearbyCategory;
}): Promise<NearbyPlaceItem[]> {
  const cacheKey = `${params.center.lat.toFixed(3)}:${params.center.lng.toFixed(3)}:${params.radiusMeters}:${params.category}:${Boolean(params.apiKey)}:${params.apiBaseUrl || ''}`;
  const cached = nearbyMemoryCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.items;
  }

  // 1. Prefer server-side proxy (/api/nearby) so GOOGLE_MAPS_API_KEY stays off the client
  try {
    const base = (params.apiBaseUrl || '').replace(/\/$/, '');
    const res = await fetch(
      `${base}/api/nearby?lat=${params.center.lat}&lng=${params.center.lng}&radius=${params.radiusMeters}&category=${encodeURIComponent(
        params.category
      )}`,
      { signal: AbortSignal.timeout(8000) }
    );
    if (res.ok) {
      const data = (await res.json()) as { places?: NearbyPlaceItem[] };
      if (data.places && data.places.length > 0) {
        nearbyMemoryCache.set(cacheKey, {
          expiresAt: Date.now() + 15 * 60_000,
          items: data.places,
        });
        return data.places;
      }
    }
  } catch {
    // Server not running or returned 503 (demo mode); continue to client/preview fallback
  }

  if (!params.apiKey) {
    const preview = getLocalPreviewNearbyPlaces(
      params.center,
      params.category,
      params.radiusMeters
    );
    nearbyMemoryCache.set(cacheKey, { expiresAt: Date.now() + 60_000, items: preview });
    return preview;
  }

  try {
    await loadGoogleMapsApi(params.apiKey);
    const { Place, SearchNearbyRankPreference } = (await google.maps.importLibrary(
      'places'
    )) as google.maps.PlacesLibrary;

    const { places } = await Place.searchNearby({
      fields: [
        'id',
        'displayName',
        'location',
        'rating',
        'userRatingCount',
        'priceLevel',
        'regularOpeningHours',
        'photos',
        'formattedAddress',
        'googleMapsURI',
      ],
      locationRestriction: {
        center: params.center,
        radius: params.radiusMeters,
      },
      includedPrimaryTypes: CATEGORY_TO_PRIMARY_TYPES[params.category],
      maxResultCount: 12,
      rankPreference: SearchNearbyRankPreference.POPULARITY,
    });

    const mapped: NearbyPlaceItem[] = (places || [])
      .filter((p) => p.location)
      .map((p) => {
        const loc = { lat: p.location!.lat(), lng: p.location!.lng() };
        return {
          placeId: p.id,
          category: params.category,
          name: p.displayName || 'Unnamed Place',
          rating: p.rating ?? undefined,
          userRatingCount: p.userRatingCount ?? undefined,
          priceLevel: (p.priceLevel as NearbyPlaceItem['priceLevel']) ?? undefined,
          isOpenNow: p.regularOpeningHours ? true : undefined,
          distanceMeters: haversineMeters(params.center, loc),
          location: loc,
          formattedAddress: p.formattedAddress ?? undefined,
          photoUri: p.photos?.[0]?.getURI({ maxWidth: 480, maxHeight: 320 }),
          googleMapsUri: p.googleMapsURI ?? undefined,
          source: 'google_places' as const,
        };
      })
      .sort((a, b) => a.distanceMeters - b.distanceMeters);

    nearbyMemoryCache.set(cacheKey, {
      expiresAt: Date.now() + 15 * 60_000,
      items: mapped,
    });
    return mapped;
  } catch (err) {
    console.warn('Places API error, falling back to local preview:', err);
    return getLocalPreviewNearbyPlaces(params.center, params.category, params.radiusMeters);
  }
}

export async function checkStreetViewAvailable(
  apiKey: string | undefined,
  location: { lat: number; lng: number }
): Promise<boolean> {
  if (!apiKey) return false;
  try {
    await loadGoogleMapsApi(apiKey);
    const { StreetViewService, StreetViewStatus } = (await google.maps.importLibrary(
      'streetView'
    )) as google.maps.StreetViewLibrary;
    const svc = new StreetViewService();
    return await new Promise<boolean>((resolve) => {
      svc.getPanorama({ location, radius: 150 }, (_data, status) => {
        resolve(status === StreetViewStatus.OK);
      });
    });
  } catch {
    return false;
  }
}

export async function mountStreetView(
  apiKey: string,
  container: HTMLElement,
  location: { lat: number; lng: number }
): Promise<boolean> {
  await loadGoogleMapsApi(apiKey);
  const { StreetViewService, StreetViewPanorama, StreetViewStatus } =
    (await google.maps.importLibrary('streetView')) as google.maps.StreetViewLibrary;

  const svc = new StreetViewService();
  return new Promise((resolve) => {
    svc.getPanorama({ location, radius: 150 }, (data, status) => {
      if (status !== StreetViewStatus.OK || !data?.location?.latLng) {
        resolve(false);
        return;
      }
      new StreetViewPanorama(container, {
        position: data.location.latLng,
        pov: { heading: 0, pitch: 4 },
        addressControl: false,
      });
      resolve(true);
    });
  });
}
