'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Viewer } from '@photo-sphere-viewer/core';
import {
  Compass,
  Maximize2,
  Minus,
  Plus,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { QuickLookAngle } from '../../data/activities';
import { AiAnimationKeyframe } from '../../lib/aiCatalog';

interface PanoramaViewer360Props {
  panoramaUrl: string;
  fallbackUrl?: string;
  fallbackTheme: 'canyon' | 'river' | 'alpine' | 'ghat';
  caption: string;
  defaultYaw: number;
  defaultPitch: number;
  quickLookAngles: QuickLookAngle[];
  aiAnimate?: boolean;
  onToggleAiAnimate?: (next: boolean) => void;
  aiKeyframes?: AiAnimationKeyframe[];
}

function createProceduralEquirectangularDataUrl(
  theme: 'canyon' | 'river' | 'alpine' | 'ghat',
  caption: string
): string {
  const width = 2048;
  const height = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const palette = {
    canyon: {
      skyTop: '#1d4ed8',
      skyMid: '#38bdf8',
      horizon: '#fef3c7',
      groundTop: '#166534',
      groundBot: '#0f766e',
      accent: '#fb923c',
    },
    river: {
      skyTop: '#0369a1',
      skyMid: '#38bdf8',
      horizon: '#fef3c7',
      groundTop: '#0d9488',
      groundBot: '#0f172a',
      accent: '#2dd4bf',
    },
    alpine: {
      skyTop: '#1e40af',
      skyMid: '#7dd3fc',
      horizon: '#f8fafc',
      groundTop: '#365314',
      groundBot: '#1e293b',
      accent: '#38bdf8',
    },
    ghat: {
      skyTop: '#1e1b4b',
      skyMid: '#ea580c',
      horizon: '#fde68a',
      groundTop: '#78716c',
      groundBot: '#0f766e',
      accent: '#f59e0b',
    },
  }[theme];

  const skyGrad = ctx.createLinearGradient(0, 0, 0, height / 2);
  skyGrad.addColorStop(0, palette.skyTop);
  skyGrad.addColorStop(0.6, palette.skyMid);
  skyGrad.addColorStop(1, palette.horizon);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, width, height / 2);

  const groundGrad = ctx.createLinearGradient(0, height / 2, 0, height);
  groundGrad.addColorStop(0, palette.groundTop);
  groundGrad.addColorStop(1, palette.groundBot);
  ctx.fillStyle = groundGrad;
  ctx.fillRect(0, height / 2, width, height / 2);

  ctx.fillStyle = 'rgba(15, 23, 42, 0.55)';
  ctx.beginPath();
  ctx.moveTo(0, height / 2);
  for (let x = 0; x <= width; x += 8) {
    const theta = (x / width) * Math.PI * 2;
    const ridge =
      Math.sin(theta * 3) * 42 +
      Math.cos(theta * 7) * 20 +
      Math.sin(theta * 11) * 10;
    ctx.lineTo(x, height / 2 - Math.max(0, ridge + 28));
  }
  ctx.lineTo(width, height / 2);
  ctx.closePath();
  ctx.fill();

  const sunGrad = ctx.createRadialGradient(
    width * 0.25,
    height * 0.34,
    8,
    width * 0.25,
    height * 0.34,
    150
  );
  sunGrad.addColorStop(0, 'rgba(255, 251, 235, 0.95)');
  sunGrad.addColorStop(0.35, 'rgba(253, 186, 116, 0.45)');
  sunGrad.addColorStop(1, 'rgba(253, 186, 116, 0)');
  ctx.fillStyle = sunGrad;
  ctx.fillRect(0, 0, width, height / 2);

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 8; i++) {
    const gx = (i / 8) * width;
    ctx.beginPath();
    ctx.moveTo(gx, height / 2);
    ctx.lineTo(gx, height);
    ctx.stroke();
  }
  ctx.strokeStyle = palette.accent;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, height / 2 + 2);
  ctx.lineTo(width, height / 2 + 2);
  ctx.stroke();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.font = 'bold 26px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ['NORTH', 'EAST', 'SOUTH', 'WEST'].forEach((dir, idx) => {
    ctx.fillText(dir, (idx + 0.5) * (width / 4), height / 2 - 18);
  });

  ctx.fillStyle = 'rgba(255, 255, 255, 0.62)';
  ctx.font = '600 20px system-ui, -apple-system, sans-serif';
  ctx.fillText(caption, width * 0.5, height * 0.72);

  return canvas.toDataURL('image/jpeg', 0.86);
}

export const PanoramaViewer360: React.FC<PanoramaViewer360Props> = ({
  panoramaUrl,
  fallbackUrl,
  fallbackTheme,
  caption,
  defaultYaw,
  defaultPitch,
  quickLookAngles,
  aiAnimate = false,
  onToggleAiAnimate,
  aiKeyframes,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const viewerRef = useRef<Viewer | null>(null);

  const [loading, setLoading] = useState(true);
  const [usingProceduralFallback, setUsingProceduralFallback] = useState(false);
  const [activeAngleIdx, setActiveAngleIdx] = useState(0);
  const [tourCaption, setTourCaption] = useState<string | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let cancelled = false;
    setLoading(true);
    setUsingProceduralFallback(false);
    setActiveAngleIdx(0);

    const mountViewer = (src: string, isProcedural: boolean) => {
      if (cancelled || !containerRef.current) return;
      if (viewerRef.current) {
        viewerRef.current.destroy();
        viewerRef.current = null;
      }

      const viewer = new Viewer({
        container: containerRef.current,
        panorama: src,
        defaultYaw,
        defaultPitch,
        defaultZoomLvl: 50,
        navbar: false,
        mousewheel: true,
        mousemove: true,
        touchmoveTwoFingers: false,
        size: { width: '100%', height: '100%' },
      });

      viewer.addEventListener('ready', () => {
        if (!cancelled) {
          setLoading(false);
          setUsingProceduralFallback(isProcedural);
        }
      });

      viewerRef.current = viewer;
    };

    const tryLoadImage = (url: string, onSuccess: () => void, onFail: () => void) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = onSuccess;
      img.onerror = onFail;
      img.src = url;
    };

    tryLoadImage(
      panoramaUrl,
      () => mountViewer(panoramaUrl, false),
      () => {
        if (fallbackUrl && fallbackUrl !== panoramaUrl) {
          tryLoadImage(
            fallbackUrl,
            () => mountViewer(fallbackUrl, false),
            () => mountViewer(createProceduralEquirectangularDataUrl(fallbackTheme, caption), true)
          );
        } else {
          mountViewer(createProceduralEquirectangularDataUrl(fallbackTheme, caption), true);
        }
      }
    );

    return () => {
      cancelled = true;
      if (viewerRef.current) {
        viewerRef.current.destroy();
        viewerRef.current = null;
      }
    };
  }, [panoramaUrl, fallbackUrl, fallbackTheme, caption, defaultYaw, defaultPitch]);

  // AI auto-created 360° scenic tour animation
  useEffect(() => {
    if (!aiAnimate || loading) {
      setTourCaption(null);
      return;
    }

    const stops =
      aiKeyframes && aiKeyframes.length > 0
        ? aiKeyframes.map((k) => ({
            yaw: k.yawRad,
            pitch: k.pitchRad,
            label: `${k.title} — ${k.caption}`,
          }))
        : quickLookAngles.map((q) => ({
            yaw: q.yaw,
            pitch: q.pitch,
            label: q.label,
          }));

    if (stops.length === 0) return;

    let stepIdx = 0;
    const runStep = () => {
      const target = stops[stepIdx % stops.length];
      setActiveAngleIdx(stepIdx % Math.max(1, quickLookAngles.length));
      setTourCaption(target.label);
      viewerRef.current?.animate({
        yaw: target.yaw,
        pitch: target.pitch,
        speed: '1800ms',
      });
      stepIdx += 1;
    };

    runStep();
    const timer = window.setInterval(runStep, 3600);

    const stopOnUserTouch = () => {
      onToggleAiAnimate?.(false);
    };
    const el = containerRef.current;
    el?.addEventListener('pointerdown', stopOnUserTouch, { passive: true });
    el?.addEventListener('wheel', stopOnUserTouch, { passive: true });

    return () => {
      window.clearInterval(timer);
      el?.removeEventListener('pointerdown', stopOnUserTouch);
      el?.removeEventListener('wheel', stopOnUserTouch);
      setTourCaption(null);
    };
  }, [aiAnimate, loading, aiKeyframes, quickLookAngles, onToggleAiAnimate]);

  const handleLookAt = (angle: QuickLookAngle, idx: number) => {
    setActiveAngleIdx(idx);
    viewerRef.current?.animate({
      yaw: angle.yaw,
      pitch: angle.pitch,
      speed: '750ms',
    });
  };

  const handleReset = () => {
    setActiveAngleIdx(0);
    viewerRef.current?.animate({
      yaw: defaultYaw,
      pitch: defaultPitch,
      zoom: 50,
      speed: '750ms',
    });
  };

  return (
    <div className="relative h-full w-full min-h-[400px] overflow-hidden bg-slate-100 dark:bg-slate-950">
      <div ref={containerRef} className="h-full w-full" />

      {/* Minimal Top-Left 360° Caption */}
      <div className="pointer-events-none absolute left-3.5 top-3.5 z-20 flex max-w-xs flex-col gap-1.5 sm:max-w-md">
        <div className="inline-flex w-fit items-center gap-1.5 rounded-full border border-slate-200/85 bg-white/92 px-3 py-1 text-[11px] font-semibold text-slate-800 shadow-sm backdrop-blur-md dark:border-white/15 dark:bg-slate-950/80 dark:text-slate-100">
          <Compass className="h-3.5 w-3.5 text-sky-500 shrink-0" />
          <span className="truncate">{caption}</span>
        </div>
        {usingProceduralFallback && (
          <div className="inline-flex w-fit items-center rounded-full border border-amber-400/50 bg-amber-50/95 px-2.5 py-0.5 text-[10px] font-medium text-amber-800 dark:border-amber-500/40 dark:bg-amber-950/80 dark:text-amber-200">
            Interactive 360° horizon preview
          </div>
        )}
      </div>

      {loading && (
        <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-slate-100/70 backdrop-blur-xs dark:bg-slate-950/60">
          <div className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 shadow-sm dark:border-white/15 dark:bg-slate-900 dark:text-slate-200">
            Loading 360° panorama…
          </div>
        </div>
      )}

      {/* Top-Right Compact Controls */}
      <div className="pointer-events-auto absolute right-3.5 top-3.5 z-20 flex items-center gap-1.5">
        {onToggleAiAnimate && (
          <button
            type="button"
            onClick={() => onToggleAiAnimate(!aiAnimate)}
            title="Toggle AI scenic 360° tour"
            className={`inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-[11px] font-semibold shadow-sm backdrop-blur-md transition cursor-pointer ${
              aiAnimate
                ? 'border-orange-400 bg-orange-500 text-white'
                : 'border-slate-200/85 bg-white/92 text-slate-700 hover:border-orange-400 dark:border-white/15 dark:bg-slate-950/80 dark:text-slate-200'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{aiAnimate ? 'Touring' : 'AI Tour'}</span>
          </button>
        )}

        <div className="flex items-center overflow-hidden rounded-full border border-slate-200/85 bg-white/92 shadow-sm backdrop-blur-md dark:border-white/15 dark:bg-slate-950/80">
          <button
            type="button"
            onClick={() => viewerRef.current?.zoomIn(15)}
            aria-label="Zoom in 360 view"
            className="p-2 text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => viewerRef.current?.zoomOut(15)}
            aria-label="Zoom out 360 view"
            className="border-l border-slate-200/80 p-2 text-slate-700 hover:bg-slate-100 dark:border-white/10 dark:text-slate-200 dark:hover:bg-slate-800 cursor-pointer"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
        </div>

        <button
          type="button"
          onClick={handleReset}
          title="Reset orientation"
          aria-label="Reset 360 orientation"
          className="rounded-full border border-slate-200/85 bg-white/92 p-2 text-slate-700 shadow-sm backdrop-blur-md hover:border-sky-400 dark:border-white/15 dark:bg-slate-950/80 dark:text-slate-200 cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          onClick={() => viewerRef.current?.toggleFullscreen()}
          title="Toggle fullscreen"
          aria-label="Fullscreen 360 view"
          className="rounded-full border border-slate-200/85 bg-white/92 p-2 text-slate-700 shadow-sm backdrop-blur-md hover:border-sky-400 dark:border-white/15 dark:bg-slate-950/80 dark:text-slate-200 cursor-pointer"
        >
          <Maximize2 className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Quick-Look Camera Angles */}
      <div className="pointer-events-auto absolute bottom-16 left-3.5 z-20 flex flex-wrap items-center gap-1 rounded-full border border-slate-200/85 bg-white/92 p-1 shadow-sm backdrop-blur-md dark:border-white/15 dark:bg-slate-950/80">
        {quickLookAngles.map((angle, idx) => (
          <button
            key={angle.label}
            type="button"
            onClick={() => {
              onToggleAiAnimate?.(false);
              handleLookAt(angle, idx);
            }}
            className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer ${
              activeAngleIdx === idx
                ? 'bg-slate-900 text-white shadow-xs dark:bg-sky-500'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
            }`}
          >
            {angle.label}
          </button>
        ))}
      </div>

      {tourCaption && (
        <div className="pointer-events-none absolute right-3.5 bottom-16 z-20 hidden sm:inline-flex items-center gap-1.5 rounded-full border border-orange-300/60 bg-white/92 px-3 py-1 text-[11px] font-medium text-slate-800 shadow-sm backdrop-blur-md dark:border-orange-500/40 dark:bg-slate-950/85 dark:text-orange-200">
          <Sparkles className="h-3 w-3 text-orange-500" />
          <span>{tourCaption}</span>
        </div>
      )}
    </div>
  );
};
