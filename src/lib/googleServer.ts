import { NextResponse } from 'next/server';
import { NearbyCategory, NearbyPlaceItem } from '../types/explore';
import { haversineMeters } from '../utils/geo';

export const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

export const CATEGORY_TO_INCLUDED_TYPES: Record<NearbyCategory, string[]> = {
  restaurant: ['restaurant', 'cafe'],
  lodging: ['hotel', 'hostel', 'lodging', 'resort_hotel', 'bed_and_breakfast'],
  atm: ['atm'],
  hospital: ['hospital'],
  gas_station: ['gas_station'],
};

const CACHE_TTL_MS = 15 * 60 * 1000;
const nearbyCache = new Map<string, { expiresAt: number; places: NearbyPlaceItem[] }>();

export function jsonResponse(payload: unknown, status = 200): NextResponse {
  return NextResponse.json(payload, { status, headers: CORS_HEADERS });
}

export function optionsResponse(): NextResponse {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

export function isTimeoutError(err: unknown): boolean {
  return (
    typeof err === 'object' &&
    err !== null &&
    'name' in err &&
    (err.name === 'TimeoutError' || err.name === 'AbortError')
  );
}

export async function fetchGoogleJson<T = Record<string, any>>(
  url: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await fetch(url, { ...options, signal: AbortSignal.timeout(15000) });
  const body = (await response.json()) as T & { error?: unknown; status?: string };
  if (
    !response.ok ||
    body.error ||
    (body.status && !['OK', 'ZERO_RESULTS'].includes(body.status))
  ) {
    throw new Error(
      'Google Maps could not complete the search. Check API access, billing, and key restrictions.'
    );
  }
  return body;
}

function classifyPlaceCategory(place: {
  types?: string[];
  primaryType?: string;
}): NearbyCategory {
  const types = new Set([...(place.types || []), place.primaryType].filter(Boolean));
  if (types.has('restaurant') || types.has('cafe')) return 'restaurant';
  if (
    types.has('lodging') ||
    types.has('hotel') ||
    types.has('hostel') ||
    types.has('resort_hotel') ||
    types.has('bed_and_breakfast')
  ) {
    return 'lodging';
  }
  if (types.has('atm')) return 'atm';
  if (types.has('hospital')) return 'hospital';
  if (types.has('gas_station')) return 'gas_station';
  return 'restaurant';
}

export function getCachedNearby(cacheKey: string): NearbyPlaceItem[] | null {
  const cached = nearbyCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.places;
  }
  return null;
}

export function setCachedNearby(cacheKey: string, places: NearbyPlaceItem[]): void {
  nearbyCache.set(cacheKey, { expiresAt: Date.now() + CACHE_TTL_MS, places });
}

interface RawGooglePlace {
  id: string;
  displayName?: { text?: string };
  formattedAddress?: string;
  location?: { latitude: number; longitude: number };
  rating?: number;
  userRatingCount?: number;
  priceLevel?: NearbyPlaceItem['priceLevel'];
  googleMapsUri?: string;
  primaryType?: string;
  types?: string[];
  regularOpeningHours?: { openNow?: boolean };
}

export function mapGooglePlaces(
  rawPlaces: RawGooglePlace[],
  origin: { lat: number; lng: number }
): NearbyPlaceItem[] {
  return rawPlaces
    .filter((p) => Boolean(p.location))
    .map((p) => {
      const placeLat = p.location!.latitude;
      const placeLng = p.location!.longitude;
      return {
        placeId: p.id,
        category: classifyPlaceCategory(p),
        name: p.displayName?.text || 'Unnamed Place',
        formattedAddress: p.formattedAddress,
        rating: p.rating,
        userRatingCount: p.userRatingCount,
        priceLevel: p.priceLevel,
        isOpenNow: p.regularOpeningHours?.openNow,
        distanceMeters: haversineMeters(origin, { lat: placeLat, lng: placeLng }),
        location: { lat: placeLat, lng: placeLng },
        googleMapsUri: p.googleMapsUri,
        source: 'google_places' as const,
      };
    })
    .sort((a, b) => a.distanceMeters - b.distanceMeters);
}
