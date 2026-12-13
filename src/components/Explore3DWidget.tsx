'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Box,
  ChevronLeft,
  ChevronRight,
  Info,
  LocateFixed,
  Map as MapIcon,
  Play,
  Settings,
  X,
} from 'lucide-react';
import { DESTINATIONS } from '../data/destinations';
import {
  ActivityFocusId,
  RISHIKESH_CAMERA_PRESETS,
  RISHIKESH_OVERVIEW_PRESET,
} from '../data/rishikeshSceneData';
import {
  Activity,
  Destination,
  ImHereState,
  NearbyCategory,
  NearbyPlaceItem,
  PovVideo,
} from '../types/explore';
import { fetchNearbyPlaces } from '../services/googleMaps';
import { buildGoogleDirectionsUrl, formatDistance, haversineMeters } from '../utils/geo';
import { MapRenderMode, MapViewport } from './MapViewport';
import { DetailSheet } from './DetailSheet';

export interface Explore3DProps {
  mapsApiKey?: string;
  apiBaseUrl?: string;
  initialDestinationSlug?: string;
  defaultRadiusMeters?: number;
  destinations?: Destination[];
  onBookActivity?: (activity: Activity, destination: Destination) => void;
}

const LOCAL_KEY_STORAGE = 'bucketlistt_gmaps_api_key';

export const Explore3DWidget: React.FC<Explore3DProps> = ({
  mapsApiKey: propKey,
  apiBaseUrl,
  initialDestinationSlug = 'rishikesh',
  defaultRadiusMeters = 2000,
  destinations = DESTINATIONS,
  onBookActivity,
}) => {
  const [storedKey, setStoredKey] = useState<string>('');
  const [keyDraft, setKeyDraft] = useState<string>('');

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(LOCAL_KEY_STORAGE) || '';
      if (saved) {
        setStoredKey(saved);
        setKeyDraft(saved);
      }
    } catch {
      // Ignore storage access restriction
    }
  }, []);

  const activeApiKey = (propKey || storedKey || '').trim() || undefined;

  const [selectedDest, setSelectedDest] = useState<Destination | null>(() => {
    return (
      destinations.find((d) => d.slug === initialDestinationSlug) ?? destinations[0] ?? null
    );
  });

  // Focus on 3D Model by default; minimal UI drawer starts collapsed!
  const [renderMode, setRenderMode] = useState<MapRenderMode>('model3d');
  const [activityFocus, setActivityFocus] = useState<ActivityFocusId>('bungee');
  const [showDetailsDrawer, setShowDetailsDrawer] = useState(false);

  const [nearbyCategory, setNearbyCategory] = useState<NearbyCategory>('restaurant');
  const [radiusMeters, setRadiusMeters] = useState<number>(defaultRadiusMeters);
  const [nearbyPlaces, setNearbyPlaces] = useState<NearbyPlaceItem[]>([]);
  const [nearbyLoading, setNearbyLoading] = useState(false);
  const [selectedPlace, setSelectedPlace] = useState<NearbyPlaceItem | null>(null);

  const [imHereState, setImHereState] = useState<ImHereState>({
    status: 'idle',
    radiusMeters: 1500,
  });

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [bookingNotice, setBookingNotice] = useState<string | null>(null);
  const [activePovModal, setActivePovModal] = useState<PovVideo | null>(null);

  const searchCenter = useMemo(() => {
    if (
      imHereState.userCoords &&
      (imHereState.status === 'active_in_destination' ||
        imHereState.status === 'active_nearby_only')
    ) {
      return imHereState.userCoords;
    }
    if (selectedDest) {
      return { lat: selectedDest.camera.lat, lng: selectedDest.camera.lng };
    }
    return null;
  }, [imHereState, selectedDest]);

  useEffect(() => {
    if (!searchCenter) return;
    let cancelled = false;
    setNearbyLoading(true);
    setSelectedPlace(null);

    fetchNearbyPlaces({
      apiKey: activeApiKey,
      apiBaseUrl,
      center: searchCenter,
      radiusMeters,
      category: nearbyCategory,
    }).then((items) => {
      if (!cancelled) {
        setNearbyPlaces(items);
        setNearbyLoading(false);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [activeApiKey, apiBaseUrl, searchCenter, radiusMeters, nearbyCategory]);

  const handleSelectDestination = (dest: Destination) => {
    setSelectedDest(dest);
    setImHereState((prev) => ({ ...prev, status: 'idle', message: undefined }));
    if (dest.slug !== 'rishikesh' && renderMode === 'model3d') {
      // Non-Rishikesh destinations jump to Embedded Google Map
      setRenderMode('embed_gmap');
    }
  };

  const handleActivateImHere = () => {
    if (!navigator.geolocation) {
      setImHereState({
        status: 'unavailable',
        radiusMeters: 1500,
        message: 'Geolocation is not supported on this browser.',
      });
      return;
    }

    setImHereState((prev) => ({ ...prev, status: 'locating', message: 'Detecting location…' }));

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const userCoords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        let closest: { dest: Destination; dist: number } | null = null;

        for (const dest of destinations) {
          const dist = haversineMeters(userCoords, dest.camera);
          if (!closest || dist < closest.dist) {
            closest = { dest, dist };
          }
        }

        const withinHub = closest && closest.dist <= 25000;
        if (withinHub && closest) {
          setSelectedDest(closest.dest);
          setImHereState({
            status: 'active_in_destination',
            userCoords,
            matchedDestination: closest.dest,
            distanceToDestinationMeters: closest.dist,
            radiusMeters: 1500,
            message: `Live near ${closest.dest.name} (${formatDistance(closest.dist)} away)`,
          });
        } else {
          setImHereState({
            status: 'active_nearby_only',
            userCoords,
            distanceToDestinationMeters: closest?.dist,
            radiusMeters: 1500,
            message: closest
              ? `You are ${formatDistance(closest.dist)} from ${closest.dest.name} — showing Embedded Google Map`
              : 'Showing your live location',
          });
        }
        setRenderMode('embed_gmap');
      },
      () => {
        setImHereState({
          status: 'denied',
          radiusMeters: 1500,
          message: 'Location permission declined — staying in 3D Rishikesh view.',
        });
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 60000 }
    );
  };

  const handleBook = (activity: Activity, destination: Destination) => {
    if (onBookActivity) {
      onBookActivity(activity, destination);
      return;
    }
    setBookingNotice(`Booking "${activity.title}" in ${destination.name} (₹${activity.priceInr})`);
    setTimeout(() => setBookingNotice(null), 3500);
  };

  const handleBookBySlug = (slug: string) => {
    if (!selectedDest) return;
    const act =
      selectedDest.activities.find((a) => a.bookingSlug === slug) || selectedDest.activities[0];
    if (act) handleBook(act, selectedDest);
  };

  const handleSaveApiKey = (e: React.FormEvent) => {
    e.preventDefault();
    window.localStorage.setItem(LOCAL_KEY_STORAGE, keyDraft.trim());
    setStoredKey(keyDraft.trim());
    setSettingsOpen(false);
  };

  const foundPresetIndex = RISHIKESH_CAMERA_PRESETS.findIndex((p) => p.id === activityFocus);
  const isOverviewMode = activityFocus === 'overview' || foundPresetIndex === -1;
  const activePresetIndex = isOverviewMode ? -1 : foundPresetIndex;
  const activePreset = isOverviewMode
    ? RISHIKESH_OVERVIEW_PRESET
    : RISHIKESH_CAMERA_PRESETS[activePresetIndex];
  const nextPresetIndex = isOverviewMode
    ? 0
    : (activePresetIndex + 1) % RISHIKESH_CAMERA_PRESETS.length;
  const prevPresetIndex = isOverviewMode
    ? RISHIKESH_CAMERA_PRESETS.length - 1
    : (activePresetIndex - 1 + RISHIKESH_CAMERA_PRESETS.length) % RISHIKESH_CAMERA_PRESETS.length;
  const nextPreset = RISHIKESH_CAMERA_PRESETS[nextPresetIndex];
  const prevPreset = RISHIKESH_CAMERA_PRESETS[prevPresetIndex];

  const handleStepSlide = (delta: number) => {
    const targetIdx = delta > 0 ? nextPresetIndex : prevPresetIndex;
    setActivityFocus(RISHIKESH_CAMERA_PRESETS[targetIdx].id);
  };

  const activePovs = (selectedDest?.povVideos || []).filter((v) => v.isApproved);

  return (
    <div className="relative h-full w-full min-h-[540px] overflow-hidden bg-slate-950 font-sans text-white">
      {/* Minimal Floating Top Bar */}
      <header className="pointer-events-none absolute left-3 right-3 top-3 z-30 flex flex-wrap items-center justify-between gap-2">
        {/* Destination Switcher */}
        <div className="pointer-events-auto flex items-center gap-2 rounded-full border border-slate-700/80 bg-slate-900/90 px-3 py-1.5 backdrop-blur">
          <span className="h-2.5 w-2.5 rounded-full bg-orange-500" />
          <select
            value={selectedDest?.slug || 'rishikesh'}
            onChange={(e) => {
              const found = destinations.find((d) => d.slug === e.target.value);
              if (found) handleSelectDestination(found);
            }}
            aria-label="Choose destination"
            className="bg-transparent text-xs font-bold text-white focus:outline-none cursor-pointer"
          >
            {destinations.map((d) => (
              <option key={d.id} value={d.slug} className="bg-slate-900 text-white">
                {d.name}
              </option>
            ))}
          </select>
        </div>

        {/* 2-Way View Mode Switcher: 3D Activity Model | Embedded Google Map */}
        <div className="pointer-events-auto flex items-center rounded-full border border-slate-700/80 bg-slate-900/90 p-1 backdrop-blur">
          <button
            type="button"
            onClick={() => {
              const rishikesh = destinations.find((d) => d.slug === 'rishikesh');
              if (rishikesh) setSelectedDest(rishikesh);
              setRenderMode('model3d');
            }}
            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold transition ${
              renderMode === 'model3d'
                ? 'bg-orange-500 text-white shadow'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Box className="h-3.5 w-3.5" />
            3D Model
          </button>
          <button
            type="button"
            onClick={() => setRenderMode('embed_gmap')}
            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold transition ${
              renderMode === 'embed_gmap'
                ? 'bg-orange-500 text-white shadow'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <MapIcon className="h-3.5 w-3.5" />
            Google Map
          </button>
        </div>

        {/* Right Controls: Details Toggle + I'm Here + Settings */}
        <div className="pointer-events-auto flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowDetailsDrawer((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold backdrop-blur transition ${
              showDetailsDrawer
                ? 'border-orange-400 bg-orange-500 text-white'
                : 'border-slate-700 bg-slate-900/90 text-slate-100 hover:border-orange-400'
            }`}
          >
            <Info className="h-3.5 w-3.5" />
            <span>{showDetailsDrawer ? 'Hide Info' : 'Surroundings & Book'}</span>
          </button>

          <button
            type="button"
            onClick={handleActivateImHere}
            className="inline-flex items-center gap-1 rounded-full border border-emerald-500/50 bg-emerald-600/90 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500"
          >
            <LocateFixed className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">I&apos;m here</span>
          </button>

          {!propKey && (
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              title="Google Maps API Key"
              className="rounded-full border border-slate-700 bg-slate-900/90 p-2 text-slate-200 hover:bg-slate-800"
            >
              <Settings className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </header>

      {/* Status Notice Toast */}
      {(imHereState.message || bookingNotice) && (
        <div className="pointer-events-none absolute left-1/2 top-16 z-40 -translate-x-1/2">
          <div className="rounded-full border border-slate-700 bg-slate-900/95 px-4 py-1.5 text-xs font-medium text-slate-100 shadow-xl backdrop-blur">
            {bookingNotice || imHereState.message}
          </div>
        </div>
      )}

      {/* Full-Screen 3D Model / Embedded Google Map */}
      <MapViewport
        mode={renderMode}
        destinations={destinations}
        selectedDestination={selectedDest}
        imHereState={imHereState}
        activityFocus={activityFocus}
        onSelectActivityFocus={setActivityFocus}
        onBookSlug={handleBookBySlug}
      />

      {/* Single-Activity Slide Carousel (when in 3D Model mode & drawer is closed) */}
      {renderMode === 'model3d' && !showDetailsDrawer && (
        <div className="pointer-events-none absolute bottom-3 left-3 right-3 z-20 flex flex-col items-center gap-2">
          <div className="pointer-events-auto w-full max-w-2xl rounded-2xl border border-slate-700/80 bg-slate-950/88 p-3.5 shadow-2xl backdrop-blur-md">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-orange-500/20 px-2 py-0.5 text-[10px] font-bold text-orange-300">
                    {isOverviewMode
                      ? 'Overview'
                      : `Activity ${activePresetIndex + 1} / ${RISHIKESH_CAMERA_PRESETS.length}`}
                  </span>
                  <span className="text-xs font-bold text-white truncate">
                    {activePreset.label}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-slate-200 leading-snug">
                  {activePreset.howItWorks}
                </p>
              </div>

              <div className="flex flex-wrap shrink-0 items-center gap-1.5">
                {activePovs.map((pov) => (
                  <button
                    key={pov.id}
                    type="button"
                    onClick={() => setActivePovModal(pov)}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-800/90 px-2.5 py-1.5 text-[11px] font-medium text-slate-100 hover:border-orange-400"
                  >
                    <Play className="h-3 w-3 text-orange-400 fill-current" />
                    {pov.provider === 'youtube'
                      ? pov.durationLabel.includes('Tour')
                        ? 'Top 10 YT'
                        : 'YT POV'
                      : 'IG POV'}
                  </button>
                ))}
                {activePreset.bookingSlug && activePreset.priceInr && (
                  <button
                    type="button"
                    onClick={() => handleBookBySlug(activePreset.bookingSlug!)}
                    className="rounded-xl bg-orange-500 px-3.5 py-1.5 text-xs font-bold text-white shadow hover:bg-orange-400"
                  >
                    Book ₹{activePreset.priceInr.toLocaleString('en-IN')}
                  </button>
                )}
              </div>
            </div>

            {/* Slide Controls: Prev | Dots | Next */}
            <div className="mt-2.5 flex items-center justify-between border-t border-slate-800/80 pt-2">
              <button
                type="button"
                onClick={() => handleStepSlide(-1)}
                aria-label={`Previous: ${prevPreset.label}`}
                className="inline-flex items-center gap-1 rounded-full border border-slate-700 bg-slate-900/90 px-3 py-1 text-xs font-semibold text-slate-200 hover:border-orange-400 hover:text-white transition"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                <span>Prev</span>
                <span className="hidden sm:inline text-slate-400">({prevPreset.shortLabel})</span>
              </button>

              <div className="flex items-center gap-1.5">
                {RISHIKESH_CAMERA_PRESETS.map((preset, idx) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setActivityFocus(preset.id)}
                    aria-label={`Go to ${preset.label}`}
                    title={preset.label}
                    className={`h-2 rounded-full transition-all ${
                      idx === activePresetIndex
                        ? 'w-6 bg-orange-500'
                        : 'w-2 bg-slate-600 hover:bg-slate-400'
                    }`}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={() => handleStepSlide(1)}
                aria-label={`Next: ${nextPreset.label}`}
                className="inline-flex items-center gap-1 rounded-full bg-orange-500 px-3.5 py-1 text-xs font-semibold text-white shadow hover:bg-orange-400 transition"
              >
                <span>Next: {nextPreset.shortLabel}</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Optional Detail Drawer (opens only when user clicks "Surroundings & Book") */}
      {showDetailsDrawer && (
        <DetailSheet
          mapsApiKey={activeApiKey}
          destination={selectedDest}
          nearbyPlaces={nearbyPlaces}
          nearbyLoading={nearbyLoading}
          nearbyCategory={nearbyCategory}
          radiusMeters={radiusMeters}
          selectedPlace={selectedPlace}
          imHereState={imHereState}
          routeSummary={null}
          onChangeCategory={setNearbyCategory}
          onChangeRadius={setRadiusMeters}
          onSelectPlace={setSelectedPlace}
          onBookActivity={handleBook}
          onRequestRoute={(target) => {
            window.open(
              buildGoogleDirectionsUrl(target.lat, target.lng),
              '_blank',
              'noopener,noreferrer'
            );
          }}
        />
      )}

      {/* Official YouTube / Instagram POV Modal */}
      {activePovModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4">
          <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3">
              <div>
                <div className="text-xs font-bold text-white">{activePovModal.title}</div>
                <div className="text-[11px] text-slate-400">
                  Credit: {activePovModal.creatorHandle} ({activePovModal.provider.toUpperCase()})
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActivePovModal(null)}
                className="rounded-full bg-slate-800 p-1.5 text-slate-300 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {activePovModal.provider === 'youtube' ? (
              <iframe
                className="aspect-video w-full bg-black"
                src={`https://www.youtube.com/embed/${encodeURIComponent(
                  activePovModal.videoIdOrUrl
                )}?autoplay=1&rel=0`}
                title={activePovModal.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
            ) : (
              <div className="p-6 text-center space-y-3">
                <p className="text-xs text-slate-300">
                  Official Instagram Reel by <strong>{activePovModal.creatorHandle}</strong> for{' '}
                  {activePovModal.activityTitle}.
                </p>
                <a
                  href={activePovModal.originalPostUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-fuchsia-600 to-orange-500 px-4 py-2 text-xs font-bold text-white"
                >
                  Watch Reel on Instagram ↗
                </a>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Local API Key Modal */}
      {settingsOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <form
            onSubmit={handleSaveApiKey}
            className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white">Google Maps API Key (Optional)</h3>
              <button
                type="button"
                onClick={() => setSettingsOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              The <strong>3D Model</strong> and <strong>Embedded Google Map</strong> work right
              now without any key. Add a Google Maps Platform key here to enable live nearby place
              search and Street View.
            </p>
            <input
              type="text"
              value={keyDraft}
              onChange={(e) => setKeyDraft(e.target.value)}
              placeholder="Enter optional Google Maps browser key"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white focus:border-orange-500 focus:outline-none"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setKeyDraft('');
                  window.localStorage.removeItem(LOCAL_KEY_STORAGE);
                  setStoredKey('');
                  setSettingsOpen(false);
                }}
                className="rounded-xl border border-slate-700 px-3 py-2 text-xs text-slate-300 hover:bg-slate-800"
              >
                Clear Key
              </button>
              <button
                type="submit"
                className="rounded-xl bg-orange-500 px-4 py-2 text-xs font-semibold text-white hover:bg-orange-400"
              >
                Save API Key
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
