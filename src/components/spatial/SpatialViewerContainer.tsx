'use client';

import React, { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import {
  Compass,
  Layers,
  Mountain,
  PackageCheck,
  Sparkles,
  Video,
  X,
} from 'lucide-react';
import { ActivityCatalogItem } from '../../data/activities';
import { AiCurationPlan, SpatialViewMode } from '../../lib/aiCatalog';
import {
  AI_COMMAND_EVENT,
  AiCommandPayload,
  readActiveAiPlan,
  trackInterestEvent,
} from '../../lib/aiInterestTracker';
import { SpatialLoadingSkeleton } from './SpatialLoadingSkeleton';

export type SpatialMode = SpatialViewMode;

const PanoramaViewer360 = dynamic(
  () => import('./PanoramaViewer360').then((m) => m.PanoramaViewer360),
  {
    ssr: false,
    loading: () => <SpatialLoadingSkeleton label="Loading 360° Panorama…" />,
  }
);

const LocationMapViewer = dynamic(
  () => import('./LocationMapViewer').then((m) => m.LocationMapViewer),
  {
    ssr: false,
    loading: () => <SpatialLoadingSkeleton label="Loading 3D Satellite Terrain…" />,
  }
);

const RealVideoViewer = dynamic(
  () => import('./RealVideoViewer').then((m) => m.RealVideoViewer),
  {
    ssr: false,
    loading: () => <SpatialLoadingSkeleton label="Loading Rishikesh Video…" />,
  }
);

interface SpatialViewerContainerProps {
  activity: ActivityCatalogItem;
  initialMode?: SpatialMode;
}

const MODES: Array<{
  id: SpatialMode;
  label: string;
  shortLabel: string;
  icon: React.ReactNode;
}> = [
  {
    id: '360',
    label: '360° View',
    shortLabel: '360°',
    icon: <Compass className="h-3.5 w-3.5" />,
  },
  {
    id: 'map3d',
    label: '3D Terrain',
    shortLabel: '3D Map',
    icon: <Mountain className="h-3.5 w-3.5" />,
  },
  {
    id: 'topdown',
    label: 'Top-Down',
    shortLabel: 'Aerial',
    icon: <Layers className="h-3.5 w-3.5" />,
  },
  {
    id: 'video',
    label: 'Real Video',
    shortLabel: 'Video',
    icon: <Video className="h-3.5 w-3.5" />,
  },
];

export const SpatialViewerContainer: React.FC<SpatialViewerContainerProps> = ({
  activity,
  initialMode = '360',
}) => {
  const [activeMode, setActiveMode] = useState<SpatialMode>(initialMode);
  const [aiAnimate, setAiAnimate] = useState(false);
  const [aiPlan, setAiPlan] = useState<AiCurationPlan | null>(null);
  const [showKitCard, setShowKitCard] = useState(false);

  // Track user's Rishikesh interest signal & restore URL / saved AI plan
  useEffect(() => {
    trackInterestEvent({ viewedSlug: activity.slug });

    const params = new URLSearchParams(window.location.search);
    const paramMode = params.get('mode') as SpatialMode | null;
    if (paramMode && ['360', 'map3d', 'topdown', 'video'].includes(paramMode)) {
      setActiveMode(paramMode);
    }
    if (params.get('animate') === '1') {
      setAiAnimate(true);
    }

    const stored = readActiveAiPlan(activity.slug);
    if (stored) {
      setAiPlan(stored);
    }
  }, [activity.slug]);

  // React instantly to commands from Gemini 4 Live or Gemini 4 Hydrogen
  useEffect(() => {
    const onAiCommand = (ev: Event) => {
      const cmd = (ev as CustomEvent<AiCommandPayload>).detail;
      if (!cmd) return;
      if (cmd.activitySlug && cmd.activitySlug !== activity.slug) return;

      if (cmd.viewMode) {
        setActiveMode(cmd.viewMode);
      }
      if (typeof cmd.animate === 'boolean') {
        setAiAnimate(cmd.animate);
      }
      if (cmd.plan && cmd.plan.recommendedSlug === activity.slug) {
        setAiPlan(cmd.plan);
        setShowKitCard(true);
      }
    };

    window.addEventListener(AI_COMMAND_EVENT, onAiCommand);
    return () => window.removeEventListener(AI_COMMAND_EVENT, onAiCommand);
  }, [activity.slug]);

  const handleSelectMode = (nextMode: SpatialMode) => {
    setActiveMode(nextMode);
    trackInterestEvent({ mode: nextMode });
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      if (e.key === '1') handleSelectMode('360');
      if (e.key === '2') handleSelectMode('map3d');
      if (e.key === '3') handleSelectMode('topdown');
      if (e.key === '4') handleSelectMode('video');
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div className="relative h-[54vh] min-h-[400px] w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-sm dark:border-slate-800 dark:bg-slate-950 dark:shadow-2xl lg:h-[calc(100vh-10rem)] lg:min-h-[520px]">
      <div className="h-full w-full">
        {activeMode === '360' && (
          <PanoramaViewer360
            panoramaUrl={activity.panorama360.url}
            fallbackUrl={activity.panorama360.fallbackUrl}
            fallbackTheme={activity.panorama360.fallbackTheme}
            caption={activity.panorama360.caption}
            defaultYaw={activity.panorama360.defaultYaw}
            defaultPitch={activity.panorama360.defaultPitch}
            quickLookAngles={activity.panorama360.quickLookAngles}
            aiAnimate={aiAnimate}
            onToggleAiAnimate={setAiAnimate}
            aiKeyframes={aiPlan?.keyframes}
          />
        )}

        {(activeMode === 'map3d' || activeMode === 'topdown') && (
          <LocationMapViewer
            activity={activity}
            mode={activeMode}
            onChangeMode={(next) => handleSelectMode(next)}
            aiAnimate={aiAnimate}
            onToggleAiAnimate={setAiAnimate}
            aiKeyframes={aiPlan?.keyframes}
          />
        )}

        {activeMode === 'video' && (
          <RealVideoViewer
            youtubeId={activity.videoPreview.youtubeId}
            youtubeTitle={activity.videoPreview.youtubeTitle}
            webmUrl={activity.videoPreview.webmUrl}
            caption={activity.videoPreview.caption}
            posterImage={activity.heroImage}
          />
        )}
      </div>

      {/* Compact Auto-Modeled Resource Kit Overlay when AI Plan exists */}
      {aiPlan && showKitCard && (
        <div className="pointer-events-auto absolute left-3.5 top-14 z-30 w-72 rounded-2xl border border-slate-200/90 bg-white/95 p-3.5 text-xs text-slate-800 shadow-xl backdrop-blur-md dark:border-slate-700 dark:bg-slate-950/92 dark:text-slate-100">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-orange-600 dark:text-orange-400">
                <Sparkles className="h-3 w-3" />
                {aiPlan.detectedProfile}
              </span>
              <div className="mt-0.5 font-bold text-slate-900 dark:text-white">
                Auto-Modeled Resources
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowKitCard(false)}
              aria-label="Close AI resource kit"
              className="rounded-full p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <ul className="mt-2 space-y-1 text-[11px] text-slate-600 dark:text-slate-300">
            {aiPlan.resourceModel.gearKit.map((item) => (
              <li key={item} className="flex items-start gap-1.5">
                <PackageCheck className="mt-0.5 h-3 w-3 shrink-0 text-emerald-500" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="mt-2.5 flex items-center justify-between border-t border-slate-100 pt-2 text-[11px] dark:border-slate-800">
            <span className="text-slate-500 dark:text-slate-400">
              {aiPlan.participants} pax • {aiPlan.recommendedSlotLabel}
            </span>
            <button
              type="button"
              onClick={() => {
                if (activeMode === 'video') handleSelectMode('map3d');
                setAiAnimate((prev) => !prev);
              }}
              className="font-semibold text-orange-600 hover:text-orange-500 dark:text-orange-400 cursor-pointer"
            >
              {aiAnimate ? 'Pause Tour' : 'Play AI Tour'}
            </button>
          </div>
        </div>
      )}

      {/* Clean Floating Mode Switcher Dock */}
      <div className="pointer-events-none absolute inset-x-3 bottom-3.5 z-30 flex items-center justify-center gap-2">
        <nav
          aria-label="Viewer modes"
          className="pointer-events-auto flex max-w-full items-center gap-1 overflow-x-auto rounded-full border border-slate-200/90 bg-white/92 p-1 shadow-lg backdrop-blur-md dark:border-white/15 dark:bg-slate-950/85 no-scrollbar"
        >
          {MODES.map((m) => {
            const active = activeMode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => handleSelectMode(m.id)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
                  active
                    ? 'bg-slate-900 text-white shadow-sm dark:bg-orange-500 dark:text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white'
                }`}
              >
                {m.icon}
                <span className="hidden sm:inline">{m.label}</span>
                <span className="sm:hidden">{m.shortLabel}</span>
              </button>
            );
          })}

          {aiPlan && (
            <button
              type="button"
              onClick={() => setShowKitCard((v) => !v)}
              title="View AI auto-modeled gear & resources"
              className={`inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-2 text-xs font-semibold transition cursor-pointer ${
                showKitCard
                  ? 'bg-orange-100 text-orange-700 dark:bg-orange-500/20 dark:text-orange-300'
                  : 'text-orange-600 hover:bg-orange-50 dark:text-orange-400 dark:hover:bg-white/10'
              }`}
            >
              <PackageCheck className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Kit</span>
            </button>
          )}
        </nav>
      </div>
    </div>
  );
};
