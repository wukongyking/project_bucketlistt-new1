import { jsonResponse, optionsResponse } from '../../../lib/googleServer';

export async function OPTIONS() {
  return optionsResponse();
}

export async function GET() {
  return jsonResponse({
    ok: true,
    hasServerKey: Boolean(process.env.GOOGLE_MAPS_API_KEY),
  });
}
