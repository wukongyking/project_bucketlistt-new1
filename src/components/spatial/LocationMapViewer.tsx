'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  Map as MapLibreMap,
  Marker,
  NavigationControl,
  setWorkerUrl,
  type LayerSpecification,
  type SourceSpecification,
  type StyleSpecification,
} from 'maplibre-gl';
import {
  Clock,
  CloudSun,
  Compass,
  Globe,
  Layers,
  Mountain,
  Sparkles,
} from 'lucide-react';
import { ActivityCatalogItem } from '../../data/activities';
import {
  AiAnimationKeyframe,
  buildKeyframesForActivity,
} from '../../lib/aiCatalog';

export type MapCameraMode = 'map3d' | 'topdown';

interface LocationMapViewerProps {
  activity: ActivityCatalogItem;
  mode: MapCameraMode;
  onChangeMode: (nextMode: MapCameraMode) => void;
  aiAnimate?: boolean;
  onToggleAiAnimate?: (next: boolean) => void;
  aiKeyframes?: AiAnimationKeyframe[];
}

const OPENFREEMAP_LIBERTY_STYLE = 'https://tiles.openfreemap.org/styles/liberty';
const TERRARIUM_DEM_TILES =
  'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png';
const ESRI_SATELLITE_TILES =
  'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';

const FALLBACK_BASE_STYLE: StyleSpecification = {
  version: 8,
  sources: {},
  layers: [
    {
      id: 'fallback-background',
      type: 'background',
      paint: {
        'background-color': '#0b1322',
      },
    },
  ],
};

function createPulsingMarkerElement(label: string): HTMLElement {
  const wrapper = document.createElement('div');
  wrapper.className = 'flex flex-col items-center pointer-events-none select-none';
  wrapper.innerHTML = `
    <div style="background: rgba(2,6,23,0.9); color: #fff; border: 1px solid rgba(251,146,60,0.65); padding: 3px 9px; border-radius: 9999px; font-size: 11px; font-weight: 700; white-space: nowrap; box-shadow: 0 8px 20px rgba(0,0,0,0.45); margin-bottom: 6px;">
      ${label}
    </div>
    <div style="position: relative; width: 20px; height: 20px; display: flex; align-items: center; justify-content: center;">
      <span class="spatial-marker-ping" style="position: absolute; inset: 0; border-radius: 9999px; background: rgba(249, 115, 22, 0.55);"></span>
      <span style="position: relative; width: 12px; height: 12px; border-radius: 9999px; background: #f97316; border: 2px solid #ffffff; box-shadow: 0 2px 6px rgba(0,0,0,0.5);"></span>
    </div>
  `;
  return wrapper;
}

function createParkingMarkerElement(label: string): HTMLElement {
  const wrapper = document.createElement('div');
  wrapper.className = 'flex items-center gap-1 pointer-events-none select-none';
  wrapper.innerHTML = `
    <div style="display:flex; align-items:center; gap:5px; background: rgba(15,23,42,0.92); color: #e2e8f0; border: 1px solid rgba(56,189,248,0.55); padding: 3px 8px; border-radius: 9999px; font-size: 10px; font-weight: 600; white-space: nowrap; box-shadow: 0 6px 14px rgba(0,0,0,0.4);">
      <span style="display:inline-flex; align-items:center; justify-content:center; width:14px; height:14px; border-radius:4px; background:#0284c7; color:#fff; font-weight:800; font-size:9px;">P</span>
      <span>${label}</span>
    </div>
  `;
  return wrapper;
}

export const LocationMapViewer: React.FC<LocationMapViewerProps> = ({
  activity,
  mode,
  onChangeMode,
  aiAnimate = false,
  onToggleAiAnimate,
  aiKeyframes,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const layersReadyRef = useRef(false);
  const modeRef = useRef<MapCameraMode>(mode);
  modeRef.current = mode;

  const [tileWarning, setTileWarning] = useState(false);
  const [satelliteIn3D, setSatelliteIn3D] = useState(true);
  const [flyCaption, setFlyCaption] = useState<string | null>(null);
  const satelliteIn3DRef = useRef(satelliteIn3D);
  satelliteIn3DRef.current = satelliteIn3D;

  const applyLayerVisibility = (
    map: MapLibreMap,
    targetMode: MapCameraMode,
    useSatIn3D: boolean
  ) => {
    const isTopDown = targetMode === 'topdown';
    const showSatellite = isTopDown || useSatIn3D;

    if (!layersReadyRef.current) return;

    if (map.getSource('terrarium-dem')) {
      map.setTerrain(
        isTopDown ? null : { source: 'terrarium-dem', exaggeration: 1.4 }
      );
    }
    if (map.getLayer('esri-satellite-layer')) {
      map.setLayoutProperty(
        'esri-satellite-layer',
        'visibility',
        showSatellite ? 'visible' : 'none'
      );
    }
    if (map.getLayer('3d-buildings-extrusion')) {
      map.setLayoutProperty(
        '3d-buildings-extrusion',
        'visibility',
        isTopDown ? 'none' : 'visible'
      );
    }
    if (map.getLayer('activity-boundary-fill')) {
      map.setPaintProperty(
        'activity-boundary-fill',
        'fill-opacity',
        isTopDown ? 0.2 : 0.1
      );
    }
  };

  const applyModeLayersAndCamera = (
    map: MapLibreMap,
    targetMode: MapCameraMode,
    animate: boolean
  ) => {
    const isTopDown = targetMode === 'topdown';
    applyLayerVisibility(map, targetMode, satelliteIn3DRef.current);

    const baseCamera = {
      center: [activity.coordinates.lng, activity.coordinates.lat] as [number, number],
      zoom: isTopDown ? activity.coordinates.zoomTopDown : activity.coordinates.zoom3d,
      pitch: isTopDown ? 0 : 60,
      bearing: isTopDown ? 0 : activity.coordinates.bearing3d,
    };

    if (animate) {
      map.easeTo({ ...baseCamera, duration: 1100 });
    } else {
      map.jumpTo(baseCamera);
    }
  };

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let cancelled = false;
    let fallbackAttempted = false;
    layersReadyRef.current = false;
    setTileWarning(false);

    // Explicitly point MapLibre v6 worker to the locally hosted ESM worker
    // so Next.js bundled chunks never attempt to fetch missing /_next/static/chunks/maplibre-gl-worker.mjs
    if (typeof window !== 'undefined') {
      setWorkerUrl(`${window.location.origin}/workers/maplibre-gl-worker.mjs`);
    }

    const map = new MapLibreMap({
      container,
      style: OPENFREEMAP_LIBERTY_STYLE,
      center: [activity.coordinates.lng, activity.coordinates.lat],
      zoom:
        modeRef.current === 'topdown'
          ? activity.coordinates.zoomTopDown
          : activity.coordinates.zoom3d,
      pitch: modeRef.current === 'topdown' ? 0 : 60,
      bearing: modeRef.current === 'topdown' ? 0 : activity.coordinates.bearing3d,
      maxPitch: 75,
    });

    map.addControl(
      new NavigationControl({ visualizePitch: true }),
      'bottom-right'
    );

    const setupSpatialLayers = () => {
      if (cancelled || layersReadyRef.current) return;

      try {
        // 1. Free AWS Terrarium DEM source for 3D terrain elevation
        if (!map.getSource('terrarium-dem')) {
          map.addSource('terrarium-dem', {
            type: 'raster-dem',
            tiles: [TERRARIUM_DEM_TILES],
            encoding: 'terrarium',
            tileSize: 256,
            maxzoom: 15,
          });
        }

        // 2. Free Esri World Imagery source for Top-Down Aerial view
        if (!map.getSource('esri-satellite')) {
          map.addSource('esri-satellite', {
            type: 'raster',
            tiles: [ESRI_SATELLITE_TILES],
            tileSize: 256,
            maxzoom: 18,
            attribution: 'Esri World Imagery',
          });
        }

        const style = map.getStyle();
        const firstSymbolLayerId = style?.layers?.find(
          (l: LayerSpecification) => l.type === 'symbol'
        )?.id;

        if (!map.getLayer('esri-satellite-layer')) {
          const initialShowSat =
            modeRef.current === 'topdown' || satelliteIn3DRef.current;
          map.addLayer(
            {
              id: 'esri-satellite-layer',
              type: 'raster',
              source: 'esri-satellite',
              layout: {
                visibility: initialShowSat ? 'visible' : 'none',
              },
              paint: {
                'raster-opacity': 0.98,
                'raster-saturation': 0.12,
                'raster-contrast': 0.08,
              },
            },
            firstSymbolLayerId
          );
        }

        // Atmospheric Himalayan valley sky & distant fog blending
        try {
          map.setSky({
            'sky-color': '#0284c7',
            'horizon-color': '#fed7aa',
            'fog-color': '#cbd5e1',
            'sky-horizon-blend': 0.45,
            'horizon-fog-blend': 0.55,
            'fog-ground-blend': 0.88,
            'atmosphere-blend': 0.75,
          });
        } catch {
          // Ignore if terrain sky isn't supported in fallback style
        }

        // 3. 3D Extruded Buildings from OpenFreeMap vector source (when present)
        const sources = (style?.sources || {}) as Record<string, SourceSpecification>;
        const vectorSourceEntry = Object.entries(sources).find(
          ([, src]) => src.type === 'vector'
        );
        if (vectorSourceEntry && !map.getLayer('3d-buildings-extrusion')) {
          const [vectorSourceId] = vectorSourceEntry;
          map.addLayer(
            {
              id: '3d-buildings-extrusion',
              type: 'fill-extrusion',
              source: vectorSourceId,
              'source-layer': 'building',
              minzoom: 14,
              layout: {
                visibility: modeRef.current === 'topdown' ? 'none' : 'visible',
              },
              paint: {
                'fill-extrusion-color': '#475569',
                'fill-extrusion-height': [
                  'coalesce',
                  ['get', 'render_height'],
                  ['get', 'height'],
                  10,
                ],
                'fill-extrusion-base': [
                  'coalesce',
                  ['get', 'render_min_height'],
                  ['get', 'min_height'],
                  0,
                ],
                'fill-extrusion-opacity': 0.72,
              },
            },
            firstSymbolLayerId
          );
        }

        // 4. Venue Boundary Polygon (GeoJSON)
        if (!map.getSource('activity-boundary')) {
          map.addSource('activity-boundary', {
            type: 'geojson',
            data: {
              type: 'Feature',
              properties: { name: activity.title },
              geometry: {
                type: 'Polygon',
                coordinates: [activity.boundaryPolygon],
              },
            },
          });
        }

        if (!map.getLayer('activity-boundary-fill')) {
          map.addLayer({
            id: 'activity-boundary-fill',
            type: 'fill',
            source: 'activity-boundary',
            paint: {
              'fill-color': '#f97316',
              'fill-opacity': modeRef.current === 'topdown' ? 0.24 : 0.12,
            },
          });
        }

        if (!map.getLayer('activity-boundary-outline')) {
          map.addLayer({
            id: 'activity-boundary-outline',
            type: 'line',
            source: 'activity-boundary',
            paint: {
              'line-color': '#fb923c',
              'line-width': 2.5,
              'line-dasharray': [2, 1.5],
            },
          });
        }

        // 5. Optional GeoJSON Route Line (rafting run, zipline cable, bridge span, flight loop)
        if (
          activity.routeLine &&
          activity.routeLine.length >= 2 &&
          !map.getSource('activity-route')
        ) {
          map.addSource('activity-route', {
            type: 'geojson',
            data: {
              type: 'Feature',
              properties: { name: activity.title },
              geometry: {
                type: 'LineString',
                coordinates: activity.routeLine,
              },
            },
          });

          map.addLayer({
            id: 'activity-route-casing',
            type: 'line',
            source: 'activity-route',
            layout: { 'line-cap': 'round', 'line-join': 'round' },
            paint: {
              'line-color': '#0f172a',
              'line-width': 6,
              'line-opacity': 0.75,
            },
          });

          map.addLayer({
            id: 'activity-route-line',
            type: 'line',
            source: 'activity-route',
            layout: { 'line-cap': 'round', 'line-join': 'round' },
            paint: {
              'line-color': '#38bdf8',
              'line-width': 3.2,
              'line-dasharray': [2, 1.2],
            },
          });
        }

        layersReadyRef.current = true;
        applyModeLayersAndCamera(map, modeRef.current, false);
      } catch {
        setTileWarning(true);
      }
    };

    map.on('load', setupSpatialLayers);

    map.on('error', (ev) => {
      const msg = String(
        (ev as { error?: { message?: string } })?.error?.message || ''
      ).toLowerCase();
      // Only fall back when the initial base style fails offline; ignore isolated tile hiccups once ready
      if (!layersReadyRef.current && !fallbackAttempted && !cancelled && !msg.includes('worker')) {
        fallbackAttempted = true;
        setTileWarning(true);
        try {
          map.setStyle(FALLBACK_BASE_STYLE);
          map.once('styledata', setupSpatialLayers);
        } catch {
          // Keep current map surface without crashing
        }
      }
    });

    // Main pulsing marker + Parking/Check-In marker
    const mainMarker = new Marker({
      element: createPulsingMarkerElement(activity.title),
      anchor: 'bottom',
    })
      .setLngLat([activity.coordinates.lng, activity.coordinates.lat])
      .addTo(map);

    const parkingMarker = new Marker({
      element: createParkingMarkerElement(activity.parkingCoordinates.label),
      anchor: 'center',
    })
      .setLngLat([activity.parkingCoordinates.lng, activity.parkingCoordinates.lat])
      .addTo(map);

    mapRef.current = map;

    return () => {
      cancelled = true;
      mainMarker.remove();
      parkingMarker.remove();
      map.remove();
      mapRef.current = null;
      layersReadyRef.current = false;
    };
  }, [activity]);

  // Smoothly transition MapLibre camera & layers when switching between 'map3d' and 'topdown'
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    applyModeLayersAndCamera(map, mode, true);
  }, [mode]);

  // Toggle draped Esri satellite vs OpenFreeMap vector base in 3D view without resetting camera
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    applyLayerVisibility(map, modeRef.current, satelliteIn3D);
  }, [satelliteIn3D]);

  // AI auto-created 3D Terrain orbital canyon flythrough
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !aiAnimate) {
      setFlyCaption(null);
      return;
    }

    const frames =
      aiKeyframes && aiKeyframes.length > 0
        ? aiKeyframes
        : buildKeyframesForActivity(
            activity,
            activity.routeLine ? 'river-follow' : 'orbit-gorge'
          );

    if (frames.length === 0) return;

    let step = 0;
    const runFlyStep = () => {
      const kf = frames[step % frames.length];
      setFlyCaption(`${kf.title} • ${kf.caption}`);
      map.easeTo({
        center: [kf.lng, kf.lat],
        zoom: modeRef.current === 'topdown' ? activity.coordinates.zoomTopDown : kf.zoom,
        pitch: modeRef.current === 'topdown' ? 0 : kf.pitch,
        bearing: kf.bearing,
        duration: 3400,
        easing: (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2),
      });
      step += 1;
    };

    const startTimeout = window.setTimeout(runFlyStep, 250);
    const interval = window.setInterval(runFlyStep, 3900);

    const stopUser = () => onToggleAiAnimate?.(false);
    map.on('dragstart', stopUser);
    map.on('wheel', stopUser);
    map.on('touchstart', stopUser);

    return () => {
      window.clearTimeout(startTimeout);
      window.clearInterval(interval);
      map.off('dragstart', stopUser);
      map.off('wheel', stopUser);
      map.off('touchstart', stopUser);
      setFlyCaption(null);
    };
  }, [aiAnimate, activity, aiKeyframes, onToggleAiAnimate]);

  const handleResetNorth = () => {
    const map = mapRef.current;
    if (!map) return;
    map.easeTo({
      center: [activity.coordinates.lng, activity.coordinates.lat],
      zoom:
        mode === 'topdown'
          ? activity.coordinates.zoomTopDown
          : activity.coordinates.zoom3d,
      pitch: mode === 'topdown' ? 0 : 60,
      bearing: 0,
      duration: 850,
    });
  };

  return (
    <div className="relative h-full w-full min-h-[400px] overflow-hidden bg-slate-100 dark:bg-slate-950">
      <div ref={containerRef} className="h-full w-full" />

      {/* Minimal Top-Left Weather & ETA Pill */}
      <div className="pointer-events-none absolute left-3.5 top-3.5 z-20 flex flex-col gap-1.5">
        <div className="pointer-events-auto inline-flex w-fit items-center gap-2 rounded-full border border-slate-200/85 bg-white/92 px-3 py-1.5 text-[11px] font-medium text-slate-800 shadow-sm backdrop-blur-md dark:border-white/15 dark:bg-slate-950/80 dark:text-slate-100">
          <span className="inline-flex items-center gap-1 font-semibold text-amber-600 dark:text-amber-300">
            <CloudSun className="h-3.5 w-3.5" />
            {activity.weatherBadge.tempC}°C
          </span>
          <span className="text-slate-400 dark:text-slate-600">•</span>
          <span className="hidden sm:inline text-slate-600 dark:text-slate-300">
            {activity.weatherBadge.condition}
          </span>
          <span className="hidden sm:inline text-slate-400 dark:text-slate-600">•</span>
          <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-300">
            <Clock className="h-3 w-3" />
            {activity.weatherBadge.etaLabel}
          </span>
        </div>

        {tileWarning && (
          <div className="inline-flex w-fit items-center rounded-full border border-amber-400/50 bg-amber-50/95 px-2.5 py-1 text-[10px] font-medium text-amber-800 dark:border-amber-500/40 dark:bg-amber-950/85 dark:text-amber-200">
            Offline boundary mode (map tiles need internet)
          </div>
        )}
      </div>

      {/* Compact Top-Right Map Controls */}
      <div className="pointer-events-auto absolute right-3.5 top-3.5 z-20 flex flex-wrap items-center justify-end gap-1.5">
        {onToggleAiAnimate && (
          <button
            type="button"
            onClick={() => onToggleAiAnimate(!aiAnimate)}
            title="Toggle AI animated flythrough"
            className={`inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-[11px] font-semibold shadow-sm backdrop-blur-md transition cursor-pointer ${
              aiAnimate
                ? 'border-orange-400 bg-orange-500 text-white'
                : 'border-slate-200/85 bg-white/92 text-slate-700 hover:border-orange-400 dark:border-white/15 dark:bg-slate-950/80 dark:text-slate-200'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>{aiAnimate ? 'Flying' : 'AI Fly'}</span>
          </button>
        )}

        {mode === 'map3d' && (
          <button
            type="button"
            onClick={() => setSatelliteIn3D((prev) => !prev)}
            title="Switch between Satellite and Vector base"
            className={`inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-[11px] font-semibold shadow-sm backdrop-blur-md transition cursor-pointer ${
              satelliteIn3D
                ? 'border-sky-300 bg-sky-50/95 text-sky-800 dark:border-sky-400/50 dark:bg-sky-950/80 dark:text-sky-200'
                : 'border-slate-200/85 bg-white/92 text-slate-700 hover:text-slate-950 dark:border-white/15 dark:bg-slate-950/80 dark:text-slate-200'
            }`}
          >
            <Globe className="h-3.5 w-3.5 text-sky-500 dark:text-sky-400" />
            <span>{satelliteIn3D ? 'Satellite' : 'Vector'}</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => onChangeMode(mode === 'topdown' ? 'map3d' : 'topdown')}
          className="inline-flex items-center gap-1 rounded-full border border-slate-200/85 bg-white/92 px-3 py-1.5 text-[11px] font-semibold text-slate-800 shadow-sm backdrop-blur-md transition hover:border-orange-400 dark:border-white/15 dark:bg-slate-950/80 dark:text-white cursor-pointer"
        >
          {mode === 'topdown' ? (
            <>
              <Mountain className="h-3.5 w-3.5 text-orange-500" />
              <span>3D Tilt</span>
            </>
          ) : (
            <>
              <Layers className="h-3.5 w-3.5 text-emerald-500" />
              <span>Aerial 2D</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => {
            onToggleAiAnimate?.(false);
            handleResetNorth();
          }}
          title="Reset North & Recenter"
          aria-label="Reset North and Recenter"
          className="inline-flex items-center gap-1 rounded-full border border-slate-200/85 bg-white/92 p-1.5 text-[11px] font-medium text-slate-700 shadow-sm backdrop-blur-md transition hover:border-orange-400 dark:border-white/15 dark:bg-slate-950/80 dark:text-slate-200 sm:px-2.5 cursor-pointer"
        >
          <Compass className="h-3.5 w-3.5 text-orange-500" />
          <span className="hidden sm:inline">North</span>
        </button>
      </div>

      {flyCaption && (
        <div className="pointer-events-none absolute left-3.5 bottom-16 z-20 inline-flex max-w-xs sm:max-w-md items-center gap-1.5 rounded-full border border-orange-300/60 bg-white/92 px-3 py-1 text-[11px] font-medium text-slate-800 shadow-sm backdrop-blur-md dark:border-orange-500/40 dark:bg-slate-950/85 dark:text-orange-200">
          <Sparkles className="h-3 w-3 text-orange-500 shrink-0" />
          <span className="truncate">{flyCaption}</span>
        </div>
      )}
    </div>
  );
};
