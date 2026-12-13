'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  MapPin,
  MessageSquarePlus,
  Star,
  ThumbsUp,
  X,
} from 'lucide-react';
import { ActivityCatalogItem, ActivityReview } from '../../data/activities';
import { formatIndianNumber } from '../../lib/format';

interface ReviewsSectionProps {
  activity: ActivityCatalogItem;
}

interface PlaceDetailsApiResponse {
  configured?: boolean;
  rating?: number;
  userRatingCount?: number;
  reviews?: ActivityReview[];
}

export const ReviewsSection: React.FC<ReviewsSectionProps> = ({ activity }) => {
  const [userReviews, setUserReviews] = useState<ActivityReview[]>([]);
  const [liveReviews, setLiveReviews] = useState<ActivityReview[]>([]);
  const [liveMeta, setLiveMeta] = useState<{
    configured: boolean;
    rating?: number;
    count?: number;
  }>({ configured: false });

  const [starFilter, setStarFilter] = useState<'all' | 5 | 4 | 3>('all');
  const [helpfulClicked, setHelpfulClicked] = useState<Record<string, boolean>>({});
  const [showForm, setShowForm] = useState(false);

  const [authorName, setAuthorName] = useState('');
  const [authorCity, setAuthorCity] = useState('');
  const [formRating, setFormRating] = useState<number>(5);
  const [formTitle, setFormTitle] = useState('');
  const [formComment, setFormComment] = useState('');
  const [justSubmitted, setJustSubmitted] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    setLiveReviews([]);
    setLiveMeta({ configured: false });

    fetch(`/api/place-details?q=${encodeURIComponent(activity.title)}`, {
      signal: controller.signal,
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: PlaceDetailsApiResponse | null) => {
        if (!data || controller.signal.aborted) return;
        if (data.configured) {
          setLiveMeta({
            configured: true,
            rating: data.rating,
            count: data.userRatingCount,
          });
          if (Array.isArray(data.reviews) && data.reviews.length > 0) {
            setLiveReviews(data.reviews);
          }
        }
      })
      .catch(() => {
        // Fallback silently to on-site Rishikesh reviews
      });

    return () => controller.abort();
  }, [activity.slug, activity.title]);

  const allReviews = useMemo(() => {
    const seen = new Set<string>();
    const combined: ActivityReview[] = [];
    for (const r of [...userReviews, ...liveReviews, ...activity.reviews]) {
      const dedupeKey = `${r.author.toLowerCase()}-${r.comment.slice(0, 40).toLowerCase()}`;
      if (!seen.has(dedupeKey)) {
        seen.add(dedupeKey);
        combined.push(r);
      }
    }
    return combined;
  }, [userReviews, liveReviews, activity.reviews]);

  const filteredReviews = useMemo(() => {
    if (starFilter === 'all') return allReviews;
    return allReviews.filter((r) => Math.round(r.rating) === starFilter);
  }, [allReviews, starFilter]);

  const ratingDistribution = useMemo(() => {
    const counts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    for (const r of allReviews) {
      const bucket = Math.min(5, Math.max(1, Math.round(r.rating))) as
        | 1
        | 2
        | 3
        | 4
        | 5;
      counts[bucket] += 1;
    }
    const total = Math.max(1, allReviews.length);
    return [5, 4, 3, 2, 1].map((stars) => ({
      stars,
      count: counts[stars as 1 | 2 | 3 | 4 | 5],
      pct: Math.round((counts[stars as 1 | 2 | 3 | 4 | 5] / total) * 100),
    }));
  }, [allReviews]);

  const displayedAverage = useMemo(() => {
    if (userReviews.length === 0 && liveMeta.rating) {
      return liveMeta.rating;
    }
    if (userReviews.length === 0) return activity.rating;
    const baseTotal = activity.rating * activity.reviewCount;
    const addedTotal = userReviews.reduce((acc, r) => acc + r.rating, 0);
    return Number(
      ((baseTotal + addedTotal) / (activity.reviewCount + userReviews.length)).toFixed(2)
    );
  }, [activity.rating, activity.reviewCount, userReviews, liveMeta.rating]);

  const displayedCount =
    (liveMeta.count || activity.reviewCount) + userReviews.length;

  const handleToggleHelpful = (id: string) => {
    setHelpfulClicked((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!authorName.trim() || !formComment.trim()) return;

    const newReview: ActivityReview = {
      id: `local-${Date.now()}`,
      author: authorName.trim(),
      city: authorCity.trim() || 'Rishikesh Traveler',
      rating: formRating,
      dateLabel: 'Just now',
      title: formTitle.trim() || `${activity.title} Review`,
      comment: formComment.trim(),
      verifiedActivity: activity.title,
      helpfulCount: 1,
    };

    setUserReviews((prev) => [newReview, ...prev]);
    setAuthorName('');
    setAuthorCity('');
    setFormRating(5);
    setFormTitle('');
    setFormComment('');
    setShowForm(false);
    setStarFilter('all');
    setJustSubmitted(true);
    setTimeout(() => setJustSubmitted(false), 3500);
  };

  return (
    <section
      id="reviews"
      className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900/60"
    >
      {/* Clean Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900 dark:text-white sm:text-lg">
            Traveler Reviews
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Verified feedback shown directly on this site
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-orange-400 hover:text-orange-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-orange-500 dark:hover:text-orange-300 cursor-pointer"
        >
          {showForm ? (
            <>
              <X className="h-3.5 w-3.5" />
              Close
            </>
          ) : (
            <>
              <MessageSquarePlus className="h-3.5 w-3.5 text-orange-500" />
              Write Review
            </>
          )}
        </button>
      </div>

      {justSubmitted && (
        <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800 dark:border-emerald-500/40 dark:bg-emerald-950/50 dark:text-emerald-200">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
          Review published to this Rishikesh page.
        </div>
      )}

      {/* Rating Summary Card */}
      <div className="mt-4 grid grid-cols-1 gap-4 rounded-xl border border-slate-100 bg-slate-50/75 p-4 dark:border-slate-800 dark:bg-slate-950/75 md:grid-cols-[180px_1fr]">
        <div className="flex flex-col justify-center border-b border-slate-200 pb-3 dark:border-slate-800 md:border-b-0 md:border-r md:pb-0 md:pr-4">
          <div className="flex items-baseline gap-1.5">
            <span className="text-3xl font-bold text-slate-900 dark:text-white">
              {displayedAverage.toFixed(1)}
            </span>
            <span className="text-xs text-slate-400">/ 5</span>
          </div>
          <div className="mt-1 flex items-center gap-0.5">
            {[1, 2, 3, 4, 5].map((n) => (
              <Star
                key={n}
                className={`h-3.5 w-3.5 ${
                  n <= Math.round(displayedAverage)
                    ? 'fill-amber-400 text-amber-400'
                    : 'text-slate-300 dark:text-slate-700'
                }`}
              />
            ))}
          </div>
          <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">
            {formatIndianNumber(displayedCount)} reviews
          </p>
          {liveMeta.configured && (
            <span className="mt-1.5 inline-flex w-fit items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-medium text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
              <MapPin className="h-3 w-3" />
              Live synced
            </span>
          )}
        </div>

        <div className="space-y-1.5">
          {ratingDistribution.map((row) => (
            <div key={row.stars} className="flex items-center gap-2.5 text-xs">
              <span className="w-7 shrink-0 font-medium text-slate-600 dark:text-slate-300">
                {row.stars}★
              </span>
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                <div
                  className="h-full rounded-full bg-amber-400 transition-all"
                  style={{ width: `${row.pct}%` }}
                />
              </div>
              <span className="w-7 shrink-0 text-right font-mono text-[11px] text-slate-400">
                {row.count}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Add Review Form */}
      {showForm && (
        <form
          onSubmit={handleSubmitReview}
          className="mt-4 space-y-3 rounded-xl border border-orange-200 bg-orange-50/30 p-4 dark:border-orange-500/30 dark:bg-slate-950/90"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs font-bold text-slate-900 dark:text-white">
              Your review for {activity.title}
            </h3>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((starValue) => (
                <button
                  key={starValue}
                  type="button"
                  onClick={() => setFormRating(starValue)}
                  aria-label={`Rate ${starValue} stars`}
                  className="p-0.5 cursor-pointer"
                >
                  <Star
                    className={`h-4 w-4 transition ${
                      starValue <= formRating
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-slate-300 dark:text-slate-600'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <input
              type="text"
              required
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
              placeholder="Your name"
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-orange-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:placeholder:text-slate-500"
            />
            <input
              type="text"
              value={authorCity}
              onChange={(e) => setAuthorCity(e.target.value)}
              placeholder="City (optional)"
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-orange-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:placeholder:text-slate-500"
            />
          </div>

          <input
            type="text"
            value={formTitle}
            onChange={(e) => setFormTitle(e.target.value)}
            placeholder="Short headline (optional)"
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-orange-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:placeholder:text-slate-500"
          />

          <textarea
            rows={3}
            required
            value={formComment}
            onChange={(e) => setFormComment(e.target.value)}
            placeholder="Share tips on safety briefing, views, crowd timing, or guides…"
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-orange-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:placeholder:text-slate-500"
          />

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-full bg-slate-900 px-4 py-1.5 text-xs font-semibold text-white hover:bg-orange-500 dark:bg-orange-500 dark:hover:bg-orange-400 cursor-pointer"
            >
              Publish Review
            </button>
          </div>
        </form>
      )}

      {/* Filter Chips */}
      <div className="mt-4 flex flex-wrap items-center gap-1.5">
        {(['all', 5, 4, 3] as const).map((tier) => {
          const active = starFilter === tier;
          return (
            <button
              key={String(tier)}
              type="button"
              onClick={() => setStarFilter(tier)}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition cursor-pointer ${
                active
                  ? 'bg-slate-900 text-white dark:bg-orange-500'
                  : 'border border-slate-200 bg-slate-50 text-slate-600 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-950/70 dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              {tier === 'all' ? `All (${allReviews.length})` : `${tier}★`}
            </button>
          );
        })}
      </div>

      {/* Review List */}
      <div className="mt-4 space-y-3">
        {filteredReviews.length === 0 ? (
          <div className="rounded-xl border border-slate-100 bg-slate-50 p-6 text-center text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400">
            No {starFilter}★ reviews yet.
          </div>
        ) : (
          filteredReviews.map((review) => {
            const liked = Boolean(helpfulClicked[review.id]);
            const displayHelpful = review.helpfulCount + (liked ? 1 : 0);

            return (
              <article
                key={review.id}
                className="rounded-xl border border-slate-100 bg-slate-50/70 p-4 transition hover:border-slate-200 dark:border-slate-800 dark:bg-slate-950/70 dark:hover:border-slate-700"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-orange-100 text-[11px] font-bold text-orange-700 dark:bg-orange-500/20 dark:text-orange-300">
                      {review.author
                        .split(' ')
                        .map((part) => part[0])
                        .slice(0, 2)
                        .join('')
                        .toUpperCase()}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-xs font-bold text-slate-900 dark:text-white">
                          {review.author}
                        </span>
                        <span className="text-[11px] text-slate-400">• {review.city}</span>
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {review.dateLabel}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star
                        key={n}
                        className={`h-3 w-3 ${
                          n <= Math.round(review.rating)
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-slate-300 dark:text-slate-700'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <h4 className="mt-2.5 text-xs font-bold text-slate-900 dark:text-slate-100">
                  {review.title}
                </h4>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {review.comment}
                </p>

                <div className="mt-2.5">
                  <button
                    type="button"
                    onClick={() => handleToggleHelpful(review.id)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition cursor-pointer ${
                      liked
                        ? 'border-orange-300 bg-orange-50 text-orange-700 dark:border-orange-500/50 dark:bg-orange-500/15 dark:text-orange-300'
                        : 'border-slate-200 bg-white text-slate-500 hover:text-slate-800 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                    }`}
                  >
                    <ThumbsUp className="h-3 w-3" />
                    Helpful ({displayHelpful})
                  </button>
                </div>
              </article>
            );
          })
        )}
      </div>
    </section>
  );
};
