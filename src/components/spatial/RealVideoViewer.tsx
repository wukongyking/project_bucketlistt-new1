'use client';

import React, { useState } from 'react';
import { PlayCircle, Video } from 'lucide-react';

interface RealVideoViewerProps {
  youtubeId: string;
  youtubeTitle: string;
  webmUrl?: string;
  caption: string;
  posterImage: string;
}

export const RealVideoViewer: React.FC<RealVideoViewerProps> = ({
  youtubeId,
  youtubeTitle,
  webmUrl,
  caption,
  posterImage,
}) => {
  const [sourceMode, setSourceMode] = useState<'youtube' | 'webm'>(
    webmUrl ? 'webm' : 'youtube'
  );
  const [webmFailed, setWebmFailed] = useState(false);

  const activeMode = sourceMode === 'webm' && webmUrl && !webmFailed ? 'webm' : 'youtube';

  return (
    <div className="relative flex h-full w-full min-h-[400px] flex-col items-center justify-center overflow-hidden bg-slate-950">
      {/* Subtle Top-Left Video Caption */}
      <div className="pointer-events-none absolute left-3.5 top-3.5 z-20 max-w-xs sm:max-w-md">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-white/90 px-3 py-1 text-[11px] font-semibold text-slate-800 shadow-sm backdrop-blur-md dark:border-white/15 dark:bg-slate-950/80 dark:text-slate-100">
          <Video className="h-3.5 w-3.5 text-orange-500 shrink-0" />
          <span className="truncate">{caption}</span>
        </div>
      </div>

      {/* Compact Source Switcher */}
      {webmUrl && !webmFailed && (
        <div className="pointer-events-auto absolute right-3.5 top-3.5 z-20 flex items-center gap-1 rounded-full border border-slate-200/80 bg-white/90 p-1 shadow-sm backdrop-blur-md dark:border-white/15 dark:bg-slate-950/80">
          <button
            type="button"
            onClick={() => setSourceMode('webm')}
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer ${
              activeMode === 'webm'
                ? 'bg-slate-900 text-white dark:bg-orange-500'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
            }`}
          >
            <PlayCircle className="h-3 w-3" />
            Clip
          </button>
          <button
            type="button"
            onClick={() => setSourceMode('youtube')}
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer ${
              activeMode === 'youtube'
                ? 'bg-slate-900 text-white dark:bg-orange-500'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
            }`}
          >
            Full Video
          </button>
        </div>
      )}

      {/* Video Surface */}
      <div className="h-full w-full bg-black">
        {activeMode === 'webm' && webmUrl ? (
          <video
            key={webmUrl}
            src={webmUrl}
            poster={posterImage}
            controls
            autoPlay
            muted
            loop
            playsInline
            onError={() => {
              setWebmFailed(true);
              setSourceMode('youtube');
            }}
            className="h-full w-full object-contain bg-black"
          />
        ) : (
          <iframe
            key={youtubeId}
            className="h-full w-full border-0 bg-black"
            src={`https://www.youtube.com/embed/${encodeURIComponent(youtubeId)}?rel=0`}
            title={youtubeTitle}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        )}
      </div>
    </div>
  );
};
