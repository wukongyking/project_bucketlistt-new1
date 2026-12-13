/**
 * Generates crisp local SVG data URIs so the gallery renders reliably offline
 * without external stock-photo links breaking. Replace `url` in destinations.ts
 * with your Bucketlistt CDN photo URLs in production.
 */
export function makeDestinationPoster(
  title: string,
  subtitle: string,
  accentHex: string,
  variant: 'peaks' | 'river' | 'coast' = 'peaks'
): string {
  const ridge =
    variant === 'coast'
      ? 'M0 240 Q160 205 320 235 T640 220 L640 360 L0 360 Z'
      : variant === 'river'
        ? 'M0 200 L140 135 L280 205 L440 120 L640 215 L640 360 L0 360 Z'
        : 'M0 230 L130 110 L260 195 L410 85 L540 185 L640 140 L640 360 L0 360 Z';

  const safeTitle = title.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const safeSub = subtitle.replace(/&/g, '&amp;').replace(/</g, '&lt;');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#0f172a"/>
        <stop offset="55%" stop-color="#1e293b"/>
        <stop offset="100%" stop-color="${accentHex}"/>
      </linearGradient>
    </defs>
    <rect width="640" height="360" fill="url(#bg)"/>
    <circle cx="520" cy="85" r="46" fill="${accentHex}" opacity="0.35"/>
    <path d="${ridge}" fill="#020617" opacity="0.65"/>
    <path d="M0 280 Q220 250 420 285 T640 270 L640 360 L0 360 Z" fill="#020617" opacity="0.88"/>
    <text x="32" y="295" fill="#f8fafc" font-family="system-ui, -apple-system, sans-serif" font-size="26" font-weight="700">${safeTitle}</text>
    <text x="32" y="325" fill="#cbd5e1" font-family="system-ui, -apple-system, sans-serif" font-size="14">${safeSub}</text>
  </svg>`;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
