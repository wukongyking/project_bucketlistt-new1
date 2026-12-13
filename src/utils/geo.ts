export function haversineMeters(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number }
): number {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const sinDLat = Math.sin(dLat / 2);
  const sinDLng = Math.sin(dLng / 2);
  const h =
    sinDLat * sinDLat +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * sinDLng * sinDLng;
  return Math.round(2 * R * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h)));
}

export function formatDistance(meters: number): string {
  if (meters < 1000) return `${meters} m`;
  return `${(meters / 1000).toFixed(1)} km`;
}

export function buildGoogleDirectionsUrl(lat: number, lng: number, label?: string): string {
  const query = label ? `${lat},${lng}` : `${lat},${lng}`;
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(query)}`;
}

export function formatPriceLevel(level?: string): string {
  switch (level) {
    case 'INEXPENSIVE':
      return '₹';
    case 'MODERATE':
      return '₹₹';
    case 'EXPENSIVE':
      return '₹₹₹';
    case 'VERY_EXPENSIVE':
      return '₹₹₹₹';
    default:
      return '₹₹';
  }
}

export function buildCircleCoords(
  center: { lat: number; lng: number },
  radiusMeters: number,
  segments = 48
): Array<{ lat: number; lng: number; altitude: number }> {
  const coords: Array<{ lat: number; lng: number; altitude: number }> = [];
  const latOffset = radiusMeters / 111320;
  const lngOffset = radiusMeters / (111320 * Math.cos((center.lat * Math.PI) / 180));

  for (let i = 0; i <= segments; i++) {
    const theta = (i / segments) * Math.PI * 2;
    coords.push({
      lat: center.lat + Math.sin(theta) * latOffset,
      lng: center.lng + Math.cos(theta) * lngOffset,
      altitude: 0,
    });
  }
  return coords;
}
