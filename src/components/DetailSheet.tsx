'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  Calendar,
  ChevronDown,
  ChevronUp,
  Compass,
  Copy,
  Eye,
  ExternalLink,
  Fuel,
  Hospital,
  Hotel,
  Landmark,
  MapPin,
  Navigation,
  ShieldCheck,
  Star,
  Utensils,
  X,
} from 'lucide-react';
import {
  Activity,
  Destination,
  ImHereState,
  NearbyCategory,
  NearbyPlaceItem,
} from '../types/explore';
import {
  buildGoogleDirectionsUrl,
  formatDistance,
  formatPriceLevel,
} from '../utils/geo';
import { checkStreetViewAvailable, mountStreetView } from '../services/googleMaps';
import { PovFeed } from './PovFeed';

interface DetailSheetProps {
  mapsApiKey?: string;
  destination: Destination | null;
  nearbyPlaces: NearbyPlaceItem[];
  nearbyLoading: boolean;
  nearbyCategory: NearbyCategory;
  radiusMeters: number;
  selectedPlace: NearbyPlaceItem | null;
  imHereState: ImHereState;
  routeSummary: { distanceText: string; durationText: string } | null;
  onChangeCategory: (cat: NearbyCategory) => void;
  onChangeRadius: (meters: number) => void;
  onSelectPlace: (place: NearbyPlaceItem | null) => void;
  onBookActivity: (activity: Activity, destination: Destination) => void;
  onRequestRoute: (target: { lat: number; lng: number; mode: 'WALKING' | 'DRIVING' }) => void;
}

const CATEGORIES: Array<{ id: NearbyCategory; label: string; icon: React.ReactNode }> = [
  { id: 'restaurant', label: 'Eat', icon: <Utensils className="h-3.5 w-3.5" /> },
  { id: 'lodging', label: 'Stay', icon: <Hotel className="h-3.5 w-3.5" /> },
  { id: 'atm', label: 'ATMs', icon: <Landmark className="h-3.5 w-3.5" /> },
  { id: 'hospital', label: 'Medical', icon: <Hospital className="h-3.5 w-3.5" /> },
  { id: 'gas_station', label: 'Fuel', icon: <Fuel className="h-3.5 w-3.5" /> },
];

export const DetailSheet: React.FC<DetailSheetProps> = ({
  mapsApiKey,
  destination,
  nearbyPlaces,
  nearbyLoading,
  nearbyCategory,
  radiusMeters,
  selectedPlace,
  imHereState,
  routeSummary,
  onChangeCategory,
  onChangeRadius,
  onSelectPlace,
  onBookActivity,
  onRequestRoute,
}) => {
  const [snap, setSnap] = useState<'peek' | 'half' | 'full'>('half');
  const [copiedCoords, setCopiedCoords] = useState(false);
  const [svAvailable, setSvAvailable] = useState(false);
  const [svOpen, setSvOpen] = useState(false);
  const svContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setSvOpen(false);
    setSvAvailable(false);
    if (!destination || !mapsApiKey) return;
    checkStreetViewAvailable(mapsApiKey, destination.camera).then(setSvAvailable);
  }, [destination, mapsApiKey]);

  useEffect(() => {
    if (!svOpen || !mapsApiKey || !destination || !svContainerRef.current) return;
    mountStreetView(mapsApiKey, svContainerRef.current, destination.camera);
  }, [svOpen, mapsApiKey, destination]);

  if (!destination) {
    return (
      <aside className="pointer-events-auto absolute bottom-3 left-3 right-3 z-20 rounded-2xl border border-slate-800 bg-slate-900/95 p-4 text-slate-200 shadow-2xl backdrop-blur md:top-16 md:bottom-auto md:left-4 md:right-auto md:w-96">
        <h2 className="text-base font-bold text-white">Explore Bucketlistt in 3D</h2>
        <p className="mt-1 text-xs text-slate-300">
          Tap any of the 14 adventure pins on the map (or select a destination pill above) to fly
          into 3D terrain, browse POV videos, and check nearby stays & food.
        </p>
      </aside>
    );
  }

  const heightClass =
    snap === 'peek'
      ? 'h-44'
      : snap === 'half'
        ? 'h-[58vh]'
        : 'h-[86vh]';

  const handleCopyCoords = async () => {
    const text = `${destination.camera.lat.toFixed(5)}, ${destination.camera.lng.toFixed(5)}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedCoords(true);
      setTimeout(() => setCopiedCoords(false), 1800);
    } catch {
      // Clipboard blocked on insecure origin; fail silently
    }
  };

  return (
    <>
      <aside
        className={`pointer-events-auto fixed bottom-0 left-0 right-0 z-30 flex flex-col rounded-t-3xl border-t border-slate-800 bg-slate-950/95 text-slate-100 shadow-2xl backdrop-blur-md transition-all duration-300 md:absolute md:top-16 md:bottom-4 md:left-4 md:right-auto md:h-auto md:w-[420px] md:rounded-2xl md:border ${heightClass}`}
      >
        {/* Mobile Drag / Snap Handle */}
        <div className="flex items-center justify-between border-b border-slate-800/80 px-4 py-2.5 md:hidden">
          <button
            type="button"
            onClick={() => setSnap((s) => (s === 'peek' ? 'half' : s === 'half' ? 'full' : 'peek'))}
            className="mx-auto flex items-center gap-1.5 text-[11px] font-medium text-slate-400"
          >
            <span className="h-1 w-9 rounded-full bg-slate-700" />
            {snap === 'full' ? (
              <ChevronDown className="h-3.5 w-3.5" />
            ) : (
              <ChevronUp className="h-3.5 w-3.5" />
            )}
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 pb-6 pt-3 space-y-5">
          {/* Header + Coordinates + Get Directions */}
          <div>
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="inline-flex items-center gap-1 rounded-full bg-orange-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-orange-300">
                  {destination.stateLabel}
                </span>
                <h2 className="mt-1 text-xl font-bold text-white">{destination.name}</h2>
              </div>
              <a
                href={buildGoogleDirectionsUrl(
                  destination.camera.lat,
                  destination.camera.lng,
                  destination.name
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-orange-500 px-3 py-2 text-xs font-semibold text-white shadow hover:bg-orange-400"
              >
                <Navigation className="h-3.5 w-3.5" />
                Directions
              </a>
            </div>

            <p className="mt-1.5 text-xs text-slate-300 leading-relaxed">
              {destination.shortDescription}
            </p>

            {/* Exact Pin + Address + Copy Coords + Street View */}
            <div className="mt-3 rounded-xl border border-slate-800 bg-slate-900/70 p-2.5 text-[11px] text-slate-300 space-y-1.5">
              <div className="flex items-start gap-1.5">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-orange-400 mt-0.5" />
                <span>{destination.formattedAddress}</span>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-800/80">
                <button
                  type="button"
                  onClick={handleCopyCoords}
                  className="inline-flex items-center gap-1 font-mono text-[11px] text-slate-300 hover:text-white"
                >
                  <Compass className="h-3 w-3 text-slate-400" />
                  {destination.camera.lat.toFixed(4)}, {destination.camera.lng.toFixed(4)}
                  <Copy className="h-3 w-3 ml-1 text-slate-400" />
                  {copiedCoords && <span className="text-emerald-400 ml-1">Copied!</span>}
                </button>
                {svAvailable && (
                  <button
                    type="button"
                    onClick={() => setSvOpen(true)}
                    className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-2 py-1 text-[11px] font-medium text-sky-300 hover:bg-slate-700"
                  >
                    <Eye className="h-3 w-3" />
                    Street View
                  </button>
                )}
              </div>
            </div>

            {/* In-App Route Controls when "I'm Here" is active */}
            {imHereState.userCoords && (
              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-500/30 bg-emerald-950/30 px-3 py-2 text-xs">
                <span className="text-emerald-200 font-medium">
                  Route from your location
                  {routeSummary ? `: ${routeSummary.distanceText} (${routeSummary.durationText})` : ''}
                </span>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      onRequestRoute({
                        lat: destination.camera.lat,
                        lng: destination.camera.lng,
                        mode: 'WALKING',
                      })
                    }
                    className="rounded-lg bg-emerald-500/20 px-2 py-1 text-[11px] font-semibold text-emerald-200 hover:bg-emerald-500/30"
                  >
                    Walk
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onRequestRoute({
                        lat: destination.camera.lat,
                        lng: destination.camera.lng,
                        mode: 'DRIVING',
                      })
                    }
                    className="rounded-lg bg-sky-500/20 px-2 py-1 text-[11px] font-semibold text-sky-200 hover:bg-sky-500/30"
                  >
                    Drive
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Photo Gallery */}
          <div>
            <div className="flex gap-2.5 overflow-x-auto pb-1">
              {destination.photos.map((photo) => (
                <figure
                  key={photo.id}
                  className="w-60 shrink-0 overflow-hidden rounded-xl border border-slate-800 bg-slate-900"
                >
                  <img
                    src={photo.url}
                    alt={photo.alt}
                    loading="lazy"
                    className="h-32 w-full object-cover"
                  />
                  {photo.caption && (
                    <figcaption className="px-2.5 py-1.5 text-[11px] text-slate-300 truncate">
                      {photo.caption}
                    </figcaption>
                  )}
                </figure>
              ))}
            </div>
          </div>

          {/* Season, Difficulty & Safety Info */}
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-2.5">
              <div className="flex items-center gap-1 text-[11px] text-slate-400">
                <Calendar className="h-3.5 w-3.5 text-orange-400" /> Best Season
              </div>
              <div className="mt-1 font-semibold text-slate-100">{destination.bestSeason}</div>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-2.5">
              <div className="flex items-center gap-1 text-[11px] text-slate-400">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" /> Difficulty
              </div>
              <div className="mt-1 font-semibold text-slate-100">
                {destination.difficultySummary}
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-3">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
              <ShieldCheck className="h-4 w-4" /> Safety Standards
            </div>
            <ul className="mt-1.5 space-y-1 text-[11px] text-slate-300 list-disc pl-4">
              {destination.safetyInfo.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </div>

          {/* Activities + Book Now */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Available Activities
            </h3>
            <div className="mt-2 space-y-2">
              {destination.activities.map((act) => (
                <div
                  key={act.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900/80 p-3"
                >
                  <div>
                    <div className="text-sm font-semibold text-white">{act.title}</div>
                    <div className="mt-0.5 flex items-center gap-2 text-[11px] text-slate-400">
                      <span>{act.durationLabel}</span>
                      <span>•</span>
                      <span className="capitalize">{act.difficulty}</span>
                      <span>•</span>
                      <span className="font-semibold text-slate-200">
                        ₹{act.priceInr.toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onBookActivity(act, destination)}
                    className="shrink-0 rounded-xl bg-orange-500 px-3.5 py-2 text-xs font-bold text-white shadow hover:bg-orange-400 active:scale-95 transition"
                  >
                    Book now
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Nearby Recommendations */}
          <div>
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Nearby Essentials
              </h3>
              <select
                value={radiusMeters}
                onChange={(e) => onChangeRadius(Number(e.target.value))}
                aria-label="Nearby search radius"
                className="rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-[11px] text-slate-200"
              >
                <option value={1000}>1 km radius</option>
                <option value={2000}>2 km radius</option>
                <option value={5000}>5 km radius</option>
              </select>
            </div>

            <div className="mt-2 flex gap-1.5 overflow-x-auto pb-1">
              {CATEGORIES.map((cat) => {
                const active = nearbyCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => onChangeCategory(cat.id)}
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition ${
                      active
                        ? 'bg-white text-slate-950'
                        : 'border border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    {cat.icon}
                    {cat.label}
                  </button>
                );
              })}
            </div>

            {/* Selected Nearby Place Detail Card */}
            {selectedPlace && (
              <div className="mt-2.5 rounded-xl border border-emerald-500/40 bg-emerald-950/25 p-3 text-xs">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-bold text-white">{selectedPlace.name}</div>
                    <div className="text-[11px] text-slate-300">
                      {formatDistance(selectedPlace.distanceMeters)} away •{' '}
                      {selectedPlace.isOpenNow ? 'Open now' : 'Check hours'}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectPlace(null)}
                    className="text-slate-400 hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                {selectedPlace.googleMapsUri && (
                  <a
                    href={selectedPlace.googleMapsUri}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-300 underline"
                  >
                    Open in Google Maps <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            )}

            <div className="mt-2.5 space-y-2">
              {nearbyLoading ? (
                <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-4 text-center text-xs text-slate-400">
                  Searching nearby places…
                </div>
              ) : nearbyPlaces.length === 0 ? (
                <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-4 text-center text-xs text-slate-400">
                  No places found within {radiusMeters / 1000} km. Try increasing radius.
                </div>
              ) : (
                nearbyPlaces.map((place) => (
                  <button
                    key={place.placeId}
                    type="button"
                    onClick={() => onSelectPlace(place)}
                    className={`flex w-full items-center gap-3 rounded-xl border p-2.5 text-left transition ${
                      selectedPlace?.placeId === place.placeId
                        ? 'border-emerald-400 bg-slate-800/90'
                        : 'border-slate-800 bg-slate-900/70 hover:border-slate-700'
                    }`}
                  >
                    {place.photoUri ? (
                      <img
                        src={place.photoUri}
                        alt={place.name}
                        loading="lazy"
                        className="h-14 w-14 shrink-0 rounded-lg object-cover"
                      />
                    ) : (
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-slate-800 text-slate-400">
                        <MapPin className="h-5 w-5" />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-xs font-semibold text-white">{place.name}</div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
                        {place.rating && (
                          <span className="inline-flex items-center gap-0.5 text-amber-300">
                            <Star className="h-3 w-3 fill-current" />
                            {place.rating}
                          </span>
                        )}
                        {place.priceLevel && <span>{formatPriceLevel(place.priceLevel)}</span>}
                        <span>{formatDistance(place.distanceMeters)}</span>
                        {typeof place.isOpenNow === 'boolean' && (
                          <span
                            className={place.isOpenNow ? 'text-emerald-400' : 'text-rose-400'}
                          >
                            {place.isOpenNow ? 'Open' : 'Closed'}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>

          {/* Curated POV Videos */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
              Real Adventure POVs
            </h3>
            <PovFeed videos={destination.povVideos} />
          </div>
        </div>
      </aside>

      {/* Street View Overlay Modal */}
      {svOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="relative h-[70vh] w-full max-w-3xl overflow-hidden rounded-2xl border border-slate-700 bg-slate-900">
            <button
              type="button"
              onClick={() => setSvOpen(false)}
              className="absolute right-3 top-3 z-10 rounded-full bg-black/70 p-2 text-white hover:bg-black"
            >
              <X className="h-4 w-4" />
            </button>
            <div ref={svContainerRef} className="h-full w-full" />
          </div>
        </div>
      )}
    </>
  );
};
