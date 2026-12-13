import {
  fetchGoogleJson,
  isTimeoutError,
  jsonResponse,
  optionsResponse,
} from '../../../lib/googleServer';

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
  const query = searchParams.get('q')?.trim();
  if (!query) {
    return jsonResponse({ error: 'Missing query parameter "q".' }, 400);
  }

  try {
    const geo = await fetchGoogleJson<{
      results?: Array<{
        formatted_address: string;
        geometry: { location: { lat: number; lng: number } };
      }>;
    }>(
      `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(
        query
      )}&key=${encodeURIComponent(key)}`
    );

    const first = geo.results?.[0];
    if (!first) {
      return jsonResponse({ error: 'Location not found.' }, 404);
    }

    return jsonResponse({
      formattedAddress: first.formatted_address,
      lat: first.geometry.location.lat,
      lng: first.geometry.location.lng,
    });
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
