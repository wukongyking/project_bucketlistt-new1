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
    return jsonResponse({ configured: false, reviews: [] }, 200);
  }

  const { searchParams } = new URL(req.url);
  const query = searchParams.get('q')?.trim();
  if (!query) {
    return jsonResponse({ error: 'Missing query parameter "q".' }, 400);
  }

  try {
    const data = await fetchGoogleJson<{
      places?: Array<{
        displayName?: { text?: string };
        rating?: number;
        userRatingCount?: number;
        reviews?: Array<{
          rating?: number;
          relativePublishTimeDescription?: string;
          text?: { text?: string };
          authorAttribution?: { displayName?: string };
        }>;
      }>;
    }>('https://places.googleapis.com/v1/places:searchText', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': key,
        'X-Goog-FieldMask':
          'places.displayName,places.rating,places.userRatingCount,places.reviews',
      },
      body: JSON.stringify({
        textQuery: `${query} Rishikesh Uttarakhand`,
        maxResultCount: 1,
      }),
    });

    const place = data.places?.[0];
    if (!place) {
      return jsonResponse({ configured: true, reviews: [] }, 200);
    }

    const reviews = (place.reviews || []).map((r, idx) => ({
      id: `gmaps-${idx}`,
      author: r.authorAttribution?.displayName || 'Verified Google Visitor',
      city: 'Google Maps Review',
      rating: r.rating || 5,
      dateLabel: r.relativePublishTimeDescription || 'Recent',
      title: place.displayName?.text || query,
      comment: r.text?.text || '',
      verifiedActivity: query,
      helpfulCount: 0,
    }));

    return jsonResponse({
      configured: true,
      rating: place.rating,
      userRatingCount: place.userRatingCount,
      reviews: reviews.filter((r) => Boolean(r.comment)),
    });
  } catch (err) {
    return jsonResponse(
      {
        configured: true,
        reviews: [],
        error: isTimeoutError(err) ? 'Timed out fetching Google Places details.' : 'Unavailable.',
      },
      200
    );
  }
}
