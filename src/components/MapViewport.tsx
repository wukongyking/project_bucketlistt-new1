'use client';

import React from 'react';
import { Destination, ImHereState } from '../types/explore';
import { ActivityFocusId } from '../data/rishikeshSceneData';
import { Rishikesh3DModel } from './Rishikesh3DModel';

export type MapRenderMode = 'model3d' | 'embed_gmap';

interface MapViewportProps {
  mode: MapRenderMode;
  destinations: Destination[];
  selectedDestination: Destination | null;
  imHereState: ImHereState;
  activityFocus: ActivityFocusId;
  onSelectActivityFocus: (id: ActivityFocusId) => void;
  onBookSlug?: (slug: string) => void;
}

export const MapViewport: React.FC<MapViewportProps> = ({
  mode,
  destinations,
  selectedDestination,
  imHereState,
  activityFocus,
  onSelectActivityFocus,
  onBookSlug,
}) => {
  const activeDest = selectedDestination || destinations[0];

  // 1. Default: Real Interactive 3D Place & Activity Model (Three.js)
  if (mode === 'model3d') {
    return (
      <Rishikesh3DModel
        focusId={activityFocus}
        onSelectFocus={onSelectActivityFocus}
        povVideos={activeDest.povVideos}
        onBookSlug={onBookSlug}
      />
    );
  }

  // 2. Embedded Google Map (Satellite / Hybrid Iframe — works with ZERO API key)
  const center =
    imHereState.userCoords && imHereState.status !== 'idle'
      ? imHereState.userCoords
      : { lat: activeDest.camera.lat, lng: activeDest.camera.lng };

  const embedSrc = `https://maps.google.com/maps?q=${center.lat},${center.lng}&t=k&z=15&output=embed`;

  return (
    <div className="relative h-full w-full bg-slate-950">
      <iframe
        title={`Google Map of ${activeDest.name}`}
        src={embedSrc}
        className="h-full w-full border-0"
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
      />
      <div className="pointer-events-none absolute bottom-20 right-4 z-20 rounded-full border border-slate-700 bg-slate-950/90 px-3 py-1.5 text-[11px] text-slate-200 backdrop-blur">
        Embedded Google Satellite Map • {activeDest.name} ({center.lat.toFixed(4)}, {center.lng.toFixed(4)})
      </div>
    </div>
  );
};
