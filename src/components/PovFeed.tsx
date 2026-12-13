'use client';

import React, { useState } from 'react';
import { ExternalLink, Play, Video } from 'lucide-react';
import { PovVideo } from '../types/explore';

export const PovFeed: React.FC<{ videos: PovVideo[] }> = ({ videos }) => {
  const [activeId, setActiveId] = useState<string | null>(null);
  const approved = videos.filter((v) => v.isApproved);

  if (approved.length === 0) {
    return (
      <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 text-xs text-slate-400">
        No curated POV clips linked yet for this destination. Add official YouTube IDs or Instagram
        Reel links in <code className="text-slate-200">src/data/destinations.ts</code>.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-3">
      {approved.map((video) => (
        <div
          key={video.id}
          className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900"
        >
          {video.provider === 'youtube' ? (
            activeId === video.id ? (
              <iframe
                className="aspect-video w-full bg-black"
                src={`https://www.youtube.com/embed/${encodeURIComponent(
                  video.videoIdOrUrl
                )}?autoplay=1&rel=0`}
                title={video.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
            ) : (
              <button
                type="button"
                onClick={() => setActiveId(video.id)}
                className="relative flex aspect-video w-full items-center justify-center bg-gradient-to-br from-slate-800 via-slate-900 to-orange-950/50 group"
              >
                <div className="flex flex-col items-center gap-2 px-4 text-center">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-orange-500 text-white shadow-lg transition group-hover:scale-110">
                    <Play className="h-5 w-5 fill-current ml-0.5" />
                  </span>
                  <span className="text-xs font-medium text-slate-200 line-clamp-1">
                    {video.title}
                  </span>
                </div>
                <span className="absolute top-2 left-2 rounded bg-black/70 px-2 py-0.5 text-[10px] font-medium text-slate-200">
                  YouTube POV • {video.durationLabel}
                </span>
              </button>
            )
          ) : (
            <div className="flex items-center justify-between gap-3 bg-gradient-to-r from-fuchsia-950/60 to-slate-900 p-3.5">
              <div className="flex items-start gap-2.5">
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-fuchsia-500/20 text-fuchsia-300">
                  <Video className="h-4 w-4" />
                </span>
                <div>
                  <div className="text-xs font-semibold text-white">{video.title}</div>
                  <div className="text-[11px] text-slate-400">
                    Instagram Reel • {video.activityTitle} • {video.durationLabel}
                  </div>
                </div>
              </div>
              <a
                href={video.originalPostUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="shrink-0 rounded-lg border border-fuchsia-500/40 bg-fuchsia-500/15 px-2.5 py-1.5 text-[11px] font-medium text-fuchsia-200 hover:bg-fuchsia-500/25"
              >
                Open Reel
              </a>
            </div>
          )}

          <div className="flex items-center justify-between border-t border-slate-800 px-3 py-2 text-[11px] text-slate-400">
            <span>
              Creator: <strong className="text-slate-200">{video.creatorHandle}</strong>
            </span>
            <a
              href={video.originalPostUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-orange-400 hover:text-orange-300"
            >
              Original post <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>
      ))}
    </div>
  );
};
