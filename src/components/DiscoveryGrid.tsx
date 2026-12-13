'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Compass,
  MapPin,
  Search,
  Star,
} from 'lucide-react';
import { ACTIVITIES, RishikeshFilterGroup } from '../data/activities';
import { trackInterestEvent } from '../lib/aiInterestTracker';
import { formatIndianNumber } from '../lib/format';
import { ActivityIcon, getActivityAccentClasses } from './ActivityIcon';
import { ThemeToggle } from './ThemeToggle';
import { GeminiLiveAssistant } from './ai/GeminiLiveAssistant';
import { WorldLoader } from './landing/world/WorldLoader';
import { CardShowcase } from './landing/CardShowcase';
import { InteractiveBox } from './landing/InteractiveBox';
import '../styles/landing.css';

const FILTER_GROUPS: Array<{ id: RishikeshFilterGroup; label: string }> = [
  { id: 'All', label: 'All' },
  { id: 'Activities', label: 'Activities' },
  { id: 'Best Places', label: 'Best Places' },
];

export const DiscoveryGrid: React.FC = () => {
  const [selectedGroup, setSelectedGroup] = useState<RishikeshFilterGroup>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const quickActivities = useMemo(
    () => ACTIVITIES.filter((act) => act.kind === 'activity'),
    []
  );

  const counts = useMemo(
    () => ({
      All: ACTIVITIES.length,
      Activities: ACTIVITIES.filter((a) => a.kind === 'activity').length,
      'Best Places': ACTIVITIES.filter((a) => a.kind === 'place').length,
    }),
    []
  );

  const filteredActivities = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ACTIVITIES.filter((act) => {
      const matchesGroup =
        selectedGroup === 'All' ||
        (selectedGroup === 'Activities' && act.kind === 'activity') ||
        (selectedGroup === 'Best Places' && act.kind === 'place');
      const matchesQuery =
        !q ||
        act.title.toLowerCase().includes(q) ||
        act.locationLabel.toLowerCase().includes(q) ||
        act.categoryLabel.toLowerCase().includes(q) ||
        act.subtitle.toLowerCase().includes(q);
      return matchesGroup && matchesQuery;
    });
  }, [selectedGroup, searchQuery]);

  const handleCardImgError = (
    e: React.SyntheticEvent<HTMLImageElement>,
    fallbackSrc: string
  ) => {
    const img = e.currentTarget;
    if (img.dataset.fallbackApplied === '1') return;
    img.dataset.fallbackApplied = '1';
    img.src = fallbackSrc;
  };

  return (
    <div className="ppt-landing">
      <WorldLoader />

      {/* Minimal Sticky Header */}
      <header className="ppt-topbar sticky top-0 z-30">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl border-2 border-[#141414] bg-[#E32919] text-white shadow-[3px_3px_0px_#141414]">
              <Compass className="h-4 w-4" />
            </span>
            <div className="flex items-baseline gap-2">
              <span className="ppt-display text-sm font-bold tracking-tight text-[#141414]">
                bucketlistt
              </span>
              <span className="hidden text-xs font-semibold text-[#141414]/65 sm:inline">
                Spatial Explorer
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-2.5">
            <div className="relative hidden w-64 sm:block">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#141414]/60" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  const val = e.target.value;
                  setSearchQuery(val);
                  if (val.trim().length >= 3) {
                    trackInterestEvent({ searchTerm: val });
                  }
                }}
                placeholder="Search activities or places…"
                className="w-full rounded-full border-2 border-[#141414] bg-[#FFF9EC] py-1.5 pl-8 pr-3 text-xs font-medium text-[#141414] placeholder:text-[#141414]/50 focus:bg-white focus:outline-none"
              />
            </div>

            <GeminiLiveAssistant />
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Clean Compact Hero & Filter Bar */}
      <section className="relative z-10 mx-auto max-w-7xl px-4 pt-8 pb-6 sm:px-6">
        <InteractiveBox className="ppt-card-cream rounded-3xl p-5 sm:p-7">
          <div className="flex flex-col gap-5">
            <div className="max-w-2xl">
              <h1 className="text-2xl font-bold tracking-tight text-[#141414] sm:text-4xl">
                Explore <span className="text-[#E32919]">bucketlistt</span> in real view
              </h1>
              <p className="mt-1.5 text-sm font-medium text-[#141414]/80">
                Preview adventures and sacred ghats through 360° panoramas, 3D satellite maps, real video, and verified traveler reviews.
              </p>
            </div>

            {/* Quick-Jump Activity Pills with Specific Icons */}
            <div className="flex items-center gap-2.5 overflow-x-auto pb-1.5 no-scrollbar">
              {quickActivities.map((act) => (
                <Link
                  key={act.slug}
                  href={`/activity/${act.slug}`}
                  className="ppt-pill inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold"
                >
                  <ActivityIcon slug={act.slug} className="h-3.5 w-3.5 text-[#E32919]" />
                  <span>{act.title}</span>
                </Link>
              ))}
            </div>

            {/* Mobile Search + Segmented Category Control */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="inline-flex w-fit items-center gap-1.5 rounded-full border-2 border-[#141414] bg-[#FFF9EC] p-1 shadow-[3px_3px_0px_#141414]">
                {FILTER_GROUPS.map((group) => {
                  const active = selectedGroup === group.id;
                  return (
                    <button
                      key={group.id}
                      type="button"
                      onClick={() => {
                        setSelectedGroup(group.id);
                        trackInterestEvent({ filterLabel: group.label });
                      }}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                        active
                          ? 'bg-[#E32919] text-white border border-[#141414]'
                          : 'text-[#141414] hover:bg-[#F4B41A]/35'
                      }`}
                    >
                      {group.label}
                      <span
                        className={`ml-1.5 text-[11px] ${
                          active ? 'text-white/90' : 'text-[#141414]/65'
                        }`}
                      >
                        {counts[group.id]}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="relative sm:hidden">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#141414]/60" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search activities or places…"
                  className="w-full rounded-full border-2 border-[#141414] bg-[#FFF9EC] py-2 pl-9 pr-4 text-xs font-medium text-[#141414] placeholder:text-[#141414]/50 focus:bg-white focus:outline-none"
                />
              </div>
            </div>
          </div>
        </InteractiveBox>
      </section>

      {/* 3-Second 3D Animated Card Showcase */}
      <section className="relative z-10 mx-auto max-w-7xl px-4 pb-8 sm:px-6">
        <CardShowcase items={ACTIVITIES} />
      </section>

      {/* Clean Uncluttered Cards Grid */}
      <main className="relative z-10 mx-auto max-w-7xl px-4 pb-14 sm:px-6">
        {filteredActivities.length === 0 ? (
          <InteractiveBox className="ppt-panel rounded-2xl p-10 text-center">
            <p className="text-sm font-semibold text-[#141414]">
              No Rishikesh experiences matched your filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedGroup('All');
                setSearchQuery('');
              }}
              className="mt-3 rounded-full border-2 border-[#141414] bg-[#E32919] px-4 py-1.5 text-xs font-bold text-white shadow-[3px_3px_0px_#141414] cursor-pointer"
            >
              Reset Filters
            </button>
          </InteractiveBox>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredActivities.map((activity, idx) => {
              const isPlace = activity.kind === 'place';
              const accentClass = getActivityAccentClasses(activity.slug);

              return (
                <InteractiveBox
                  key={activity.id}
                  className="ppt-card group flex flex-col overflow-hidden rounded-2xl"
                >
                  <Link
                    href={`/activity/${activity.slug}`}
                    className="relative aspect-[16/10] w-full overflow-hidden border-b-[2.5px] border-[#141414] bg-slate-200"
                  >
                    <img
                      src={activity.heroImage}
                      alt={activity.title}
                      loading={idx < 3 ? 'eager' : 'lazy'}
                      onError={(e) => handleCardImgError(e, activity.fallbackImage)}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent" />

                    <div className="absolute left-3 top-3">
                      <span className="ppt-badge-gold inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold">
                        <ActivityIcon
                          slug={activity.slug}
                          className="h-3.5 w-3.5 text-[#141414]"
                        />
                        {activity.categoryLabel}
                      </span>
                    </div>
                  </Link>

                  <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border-2 border-[#141414] ${accentClass}`}
                          >
                            <ActivityIcon slug={activity.slug} className="h-3.5 w-3.5" />
                          </span>
                          <h2 className="truncate text-base font-bold text-[#141414] transition group-hover:text-[#E32919]">
                            {activity.title}
                          </h2>
                        </div>

                        <span className="ppt-panel inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-xs font-bold text-[#141414]">
                          <Star className="h-3.5 w-3.5 fill-[#F4B41A] text-[#141414]" />
                          {activity.rating.toFixed(1)}
                        </span>
                      </div>

                      <div className="mt-2 flex items-center gap-1.5 text-xs font-medium text-[#141414]/75">
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-[#E32919]" />
                        <span className="truncate">{activity.locationLabel}</span>
                        <span>•</span>
                        <span className="shrink-0">{activity.durationLabel}</span>
                      </div>

                      <p className="mt-2.5 text-xs leading-relaxed text-[#141414]/85 line-clamp-1">
                        {activity.subtitle}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-end border-t-2 border-[#141414]/15 pt-3.5">
                      <Link
                        href={`/activity/${activity.slug}`}
                        className="inline-flex items-center gap-1 rounded-full border-2 border-[#141414] bg-[#E32919] px-3.5 py-2 text-xs font-bold text-white shadow-[3px_3px_0px_#141414] transition hover:bg-[#141414]"
                      >
                        <span>{isPlace ? 'Explore' : 'View'}</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </InteractiveBox>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};
