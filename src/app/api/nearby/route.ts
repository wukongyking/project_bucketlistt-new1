import {
  CATEGORY_TO_INCLUDED_TYPES,
  fetchGoogleJson,
  getCachedNearby,
  isTimeoutError,
  jsonResponse,
  mapGooglePlaces,
  optionsResponse,
  setCachedNearby,
} from '../../../lib/googleServer';
import { NearbyCategory } from '../../../types/explore';

export async function OPTIONS() {
  return optionsResponse();
}

export async function GET(req: Request) {
  const key = process.env.GOOGLE_MAPS_API_KEY || '';
  if (!key) {
    return jsonResponse(
      { error: 'Live search requires a Google Maps API key. You can explore the demo instead.' },
      503
    );
  }

  const { searchParams } = new URL(req.url);
  const lat = Number(searchParams.get('lat'));
  const lng = Number(searchParams.get('lng'));
  const radius = Math.min(5000, Math.max(500, Number(searchParams.get('radius') || 2000)));
  const rawCategory = (searchParams.get('category') || 'restaurant') as NearbyCategory;
  const includedTypes = CATEGORY_TO_INCLUDED_TYPES[rawCategory] || ['restaurant'];

  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    return jsonResponse({ error: 'Invalid lat/lng coordinates.' }, 400);
  }

  const cacheKey = `${lat.toFixed(3)}:${lng.toFixed(3)}:${radius}:${rawCategory}`;
  const cached = getCachedNearby(cacheKey);
  if (cached) {
    return jsonResponse({ places: cached, cached: true });
  }

  try {
    const result = await fetchGoogleJson<{ places?: any[] }>(
      'https://places.googleapis.com/v1/places:searchNearby',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Goog-Api-Key': key,
          'X-Goog-FieldMask':
            'places.id,places.displayName,places.formattedAddress,places.location,places.rating,places.userRatingCount,places.priceLevel,places.googleMapsUri,places.primaryType,places.types,places.businessStatus,places.regularOpeningHours.openNow',
        },
        body: JSON.stringify({
          includedTypes,
          maxResultCount: 12,
          rankPreference: 'POPULARITY',
          locationRestriction: {
            circle: {
              center: { latitude: lat, longitude: lng },
              radius,
            },
          },
        }),
      }
    );

    const places = mapGooglePlaces(result.places || [], { lat, lng });
    setCachedNearby(cacheKey, places);
    return jsonResponse({ places, cached: false });
  } catch (err) {
    return jsonResponse(
      {
        error: isTimeoutError(err)
          ? 'Search timed out. Please try again.'
          : 'Search is unavailable. Check Google Maps API configuration and try again.',
      },
      isTimeoutError(err) ? 504 : 502
    );
  }
}
