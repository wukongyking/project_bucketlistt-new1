# Bucketlistt — 3D Explore (Next.js App Router)

Interactive, responsive 3D destination explorer built for **Bucketlistt** on **Next.js (App Router)** with built-in Next.js API Route Handlers (`/api/nearby`, `/api/geocode`, `/api/health`) and an embeddable Web Component widget.

## 1. Run Locally with Next.js

```bash
npm install
npm run dev
```

Or build and run in production mode:

```bash
npm run build
npm start
```

This runs Next.js at `http://127.0.0.1:3000`:
- Main Next.js app: `http://127.0.0.1:3000/` (`src/app/page.tsx`)
- Embed demo page: `http://127.0.0.1:3000/embed-demo.html`
- API Route Handlers:
  - `/api/health` (`src/app/api/health/route.ts`)
  - `/api/nearby` (`src/app/api/nearby/route.ts`, Places API New proxy + 15-min cache)
  - `/api/geocode` (`src/app/api/geocode/route.ts`, Geocoding API proxy)

## 2. Environment Variables (`.env.local`)
Edit `.env.local` inside this folder (gitignored via `.gitignore`):
- `GOOGLE_MAPS_API_KEY`: Server-only key used exclusively inside Next.js API routes (`/api/nearby` and `/api/geocode`) — never exposed in client code.
- `NEXT_TELEMETRY_DISABLED=1`: Disables Next.js telemetry.

The 4-mode Spatial Viewer (`3D Model`, `360° View`, `3D Map`, and `Top-Down View`) runs completely free (`$0`) with zero API keys required using Three.js, Photo Sphere Viewer, OpenFreeMap, AWS Terrarium DEM, and Esri World Imagery.

## 3. Embed / Merge into Existing Websites

### Option A: React / Next.js
Import `Explore3DWidget` from `src/index.ts` and hook your checkout flow into `onBookActivity`:

```tsx
<Explore3DWidget
  apiBaseUrl="https://api.bucketlistt.com"
  initialDestinationSlug="rishikesh"
  onBookActivity={(activity, destination) => {
    router.push(`/checkout/${activity.bookingSlug}`);
  }}
/>
```

### Option B: Any Website (HTML, WordPress, Webflow, Shopify)
Build and embed `dist-widget/explore-3d.iife.js` (see `public/embed-demo.html`):

```bash
npm run build:widget
```
