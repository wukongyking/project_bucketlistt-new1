'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, MapPin, Star } from 'lucide-react';
import type { RishikeshActivity } from '../../data/activities';
import { formatIndianNumber } from '../../lib/format';
import { InteractiveBox } from './InteractiveBox';

interface CardShowcaseProps {
  items: RishikeshActivity[];
}

export const CardShowcase: React.FC<CardShowcaseProps> = ({ items }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (items.length <= 1 || isPaused || reducedMotion) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % items.length);
    }, 3000);
    return () => window.clearInterval(timer);
  }, [items.length, isPaused, reducedMotion]);

  if (items.length === 0) return null;

  const handleImgError = (
    e: React.SyntheticEvent<HTMLImageElement>,
    fallbackSrc: string
  ) => {
    const img = e.currentTarget;
    if (img.dataset.fallbackApplied === '1') return;
    img.dataset.fallbackApplied = '1';
    img.src = fallbackSrc;
  };

  const getOffset = (idx: number) => {
    const total = items.length;
    let diff = idx - activeIndex;
    if (diff > total / 2) diff -= total;
    if (diff < -total / 2) diff += total;
    return diff;
  };

  return (
    <div
      className="relative"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocusCapture={() => setIsPaused(true)}
      onBlurCapture={() => setIsPaused(false)}
    >
      <div className="ppt-showcase-stage relative mx-auto h-[370px] w-full max-w-4xl overflow-visible sm:h-[400px]">
        {items.map((act, idx) => {
          const offset = getOffset(idx);
          const abs = Math.abs(offset);
          const isVisible = abs <= 2;
          const isActive = offset === 0;

          const translateX = offset * 155;
          const translateZ = -abs * 110;
          const rotateY = offset * -14;
          const scale = isActive ? 1 : Math.max(0.76, 1 - abs * 0.12);
          const opacity = isVisible ? (isActive ? 1 : 0.84 - abs * 0.15) : 0;

          return (
            <div
              key={act.slug}
              role="button"
              tabIndex={isVisible ? 0 : -1}
              aria-label={act.title}
              aria-pressed={isActive}
              onClick={() => setActiveIndex(idx)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setActiveIndex(idx);
                }
              }}
              className="ppt-showcase-card absolute top-0 left-1/2 w-[270px] -translate-x-1/2 cursor-pointer sm:w-[310px]"
              style={{
                transform: `translate3d(${translateX}px, 0, ${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`,
                opacity,
                zIndex: 30 - abs * 5,
                pointerEvents: isVisible ? 'auto' : 'none',
              }}
            >
              <InteractiveBox className="ppt-card overflow-hidden rounded-2xl">
                <div className="relative h-44 w-full overflow-hidden border-b-[2.5px] border-[#141414] bg-slate-200">
                  <img
                    src={act.heroImage}
                    alt={act.title}
                    onError={(e) => handleImgError(e, act.fallbackImage)}
                    className="h-full w-full object-cover"
                  />
                  <div className="ppt-badge-gold absolute top-3 left-3 rounded-full px-2.5 py-0.5 text-[11px] font-bold">
                    {act.categoryLabel}
                  </div>
                  <div className="ppt-panel absolute top-3 right-3 flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-bold">
                    <Star className="h-3.5 w-3.5 fill-[#F4B41A] text-[#141414]" />
                    <span>{act.rating.toFixed(1)}</span>
                  </div>
                </div>

                <div className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-base font-bold leading-snug text-[#141414]">
                      {act.title}
                    </h3>
                  </div>

                  <p className="mt-1 line-clamp-2 text-xs text-[#141414]/80">
                    {act.subtitle}
                  </p>

                  <div className="mt-3 flex items-center justify-between gap-2 border-t-2 border-[#141414]/15 pt-2.5 text-xs">
                    <span className="flex items-center gap-1 font-medium text-[#141414]/80">
                      <MapPin className="h-3.5 w-3.5 text-[#E32919]" />
                      <span className="truncate max-w-[140px]">
                        {act.locationLabel}
                      </span>
                    </span>

                    <Link
                      href={`/activity/${act.slug}`}
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1 font-bold text-[#E32919] hover:underline"
                    >
                      Explore
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </InteractiveBox>
            </div>
          );
        })}
      </div>

      {/* Tab / dot selector */}
      <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
        {items.map((act, idx) => {
          const active = idx === activeIndex;
          return (
            <button
              key={act.slug}
              type="button"
              onClick={() => setActiveIndex(idx)}
              aria-label={`Show ${act.title}`}
              className={`h-2.5 rounded-full border-2 border-[#141414] transition-all ${
                active ? 'w-7 bg-[#E32919]' : 'w-2.5 bg-[#FFF9EC] hover:bg-[#F4B41A]'
              }`}
            />
          );
        })}
      </div>
    </div>
  );
};
