import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import {
  ArrowLeft,
  Check,
  Clock,
  MapPin,
  ShieldCheck,
} from 'lucide-react';
import { ACTIVITIES, getActivityBySlug } from '../../../data/activities';
import { SpatialViewerContainer } from '../../../components/spatial/SpatialViewerContainer';
import { PhotoGalleryStrip } from '../../../components/spatial/PhotoGalleryStrip';
import { ReviewsSection } from '../../../components/reviews/ReviewsSection';
import { BookingPanel } from '../../../components/booking/BookingPanel';
import {
  ActivityIcon,
  getActivityAccentClasses,
} from '../../../components/ActivityIcon';
import { ThemeToggle } from '../../../components/ThemeToggle';
import { GeminiLiveAssistant } from '../../../components/ai/GeminiLiveAssistant';

interface ActivityPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return ACTIVITIES.map((activity) => ({ slug: activity.slug }));
}

export async function generateMetadata({
  params,
}: ActivityPageProps): Promise<Metadata> {
  const { slug } = await params;
  const activity = getActivityBySlug(slug);
  if (!activity) {
    return { title: 'Experience Not Found — Rishikesh Explorer' };
  }
  return {
    title: `${activity.title} — Rishikesh Explorer`,
    description: activity.subtitle,
  };
}

export default async function ActivityDetailPage({ params }: ActivityPageProps) {
  const { slug } = await params;
  const activity = getActivityBySlug(slug);

  if (!activity) {
    notFound();
  }

  const accentClass = getActivityAccentClasses(activity.slug);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Clean Sticky Top Bar */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/88 backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-950/90">
        <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              href="/"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs transition hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-slate-700"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Rishikesh</span>
            </Link>

            <span
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${accentClass}`}
            >
              <ActivityIcon slug={activity.slug} className="h-4 w-4" />
            </span>

            <div className="min-w-0">
              <h1 className="truncate text-sm font-bold text-slate-900 dark:text-white sm:text-base">
                {activity.title}
              </h1>
              <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center gap-1 truncate">
                  <MapPin className="h-3 w-3 text-orange-500 shrink-0" />
                  {activity.locationLabel}
                </span>
                <span className="hidden sm:inline">•</span>
                <span className="hidden sm:inline-flex items-center gap-1">
                  <Clock className="h-3 w-3 text-sky-500 shrink-0" />
                  {activity.durationLabel}
                </span>
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <GeminiLiveAssistant currentSlug={activity.slug} />
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Main Responsive Two-Column Stage */}
      <main className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_390px] xl:grid-cols-[minmax(0,1fr)_410px] lg:items-start">
          {/* Primary Column */}
          <div className="min-w-0 space-y-6">
            <SpatialViewerContainer activity={activity} initialMode="360" />

            {/* Clean Overview & Safety Pair */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900/60">
                <h2 className="text-xs font-bold uppercase tracking-wider text-orange-600 dark:text-orange-400">
                  Highlights
                </h2>
                <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                  {activity.highlights.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs dark:border-slate-800 dark:bg-slate-900/60">
                <h2 className="text-xs font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400">
                  Safety &amp; Check-In
                </h2>
                <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                  {activity.safetyNotes.map((note) => (
                    <li key={note} className="flex items-start gap-2">
                      <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" />
                      <span>{note}</span>
                    </li>
                  ))}
                </ul>
              </section>
            </div>

            <PhotoGalleryStrip activity={activity} />

            <ReviewsSection activity={activity} />
          </div>

          {/* Sticky Booking Sidebar */}
          <div className="w-full">
            <BookingPanel activity={activity} />
          </div>
        </div>
      </main>
    </div>
  );
}
