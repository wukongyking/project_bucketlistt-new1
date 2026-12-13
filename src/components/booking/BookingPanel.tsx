'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Clock,
  Copy,
  MapPin,
  Minus,
  Plus,
  ShieldCheck,
  Sparkles,
  Star,
  Ticket,
  Users,
  X,
} from 'lucide-react';
import { ActivityCatalogItem } from '../../data/activities';
import {
  AI_COMMAND_EVENT,
  AiCommandPayload,
  readActiveAiPlan,
} from '../../lib/aiInterestTracker';
import { formatIndianNumber } from '../../lib/format';

interface BookingPanelProps {
  activity: ActivityCatalogItem;
}

interface UpcomingDateOption {
  iso: string;
  dayLabel: string;
  dateLabel: string;
}

function getUpcomingDates(daysCount = 5): UpcomingDateOption[] {
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const monthNames = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ];
  const base = new Date();
  const list: UpcomingDateOption[] = [];

  for (let i = 0; i < daysCount; i++) {
    const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + i);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    list.push({
      iso: `${yyyy}-${mm}-${dd}`,
      dayLabel: i === 0 ? 'Today' : i === 1 ? 'Tmrw' : dayNames[d.getDay()],
      dateLabel: `${d.getDate()} ${monthNames[d.getMonth()]}`,
    });
  }
  return list;
}

export const BookingPanel: React.FC<BookingPanelProps> = ({ activity }) => {
  const firstAvailableSlot =
    activity.timeSlots.find((s) => s.spotsLeft > 0) || activity.timeSlots[0];

  const [upcomingDates, setUpcomingDates] = useState<UpcomingDateOption[]>([]);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedSlotId, setSelectedSlotId] = useState<string>(
    firstAvailableSlot?.id || ''
  );
  const [participants, setParticipants] = useState<number>(2);
  const [selectedAddOnIds, setSelectedAddOnIds] = useState<string[]>([]);
  const [confirmationRef, setConfirmationRef] = useState<string | null>(null);
  const [copiedRef, setCopiedRef] = useState(false);
  const [aiBadgeLabel, setAiBadgeLabel] = useState<string | null>(null);

  const applyAiPreferences = (
    opts: {
      dateIso?: string;
      timeSlotLabel?: string;
      participants?: number;
      addOnIds?: string[];
      bookNow?: boolean;
      label?: string;
    },
    availableDates: UpcomingDateOption[]
  ) => {
    if (opts.dateIso && availableDates.some((d) => d.iso === opts.dateIso)) {
      setSelectedDate(opts.dateIso);
    }

    let resolvedSlot = firstAvailableSlot;
    if (opts.timeSlotLabel) {
      const needle = opts.timeSlotLabel.toLowerCase();
      const matched = activity.timeSlots.find(
        (s) => s.spotsLeft > 0 && s.timeLabel.toLowerCase().includes(needle)
      );
      if (matched) {
        resolvedSlot = matched;
        setSelectedSlotId(matched.id);
      }
    }

    if (typeof opts.participants === 'number' && opts.participants > 0) {
      const limit = Math.max(1, resolvedSlot?.spotsLeft || 4);
      setParticipants(Math.min(limit, Math.max(1, Math.round(opts.participants))));
    }

    if (Array.isArray(opts.addOnIds)) {
      const validIds = activity.addOns
        .filter((a) => opts.addOnIds?.includes(a.id))
        .map((a) => a.id);
      setSelectedAddOnIds(validIds);
    }

    if (opts.label) {
      setAiBadgeLabel(opts.label);
    }

    if (opts.bookNow && resolvedSlot && resolvedSlot.spotsLeft > 0) {
      const code = `RSK-${Math.random().toString(36).slice(2, 6).toUpperCase()}-${resolvedSlot.timeLabel.slice(0, 2)}`;
      setConfirmationRef(code);
      setCopiedRef(false);
    }
  };

  useEffect(() => {
    const computedDates = getUpcomingDates(5);
    setUpcomingDates(computedDates);
    setSelectedDate(computedDates[0]?.iso || '');

    const params = new URLSearchParams(window.location.search);
    const paramDate = params.get('date') || undefined;
    const paramSlot = params.get('slot') || undefined;
    const paramPax = params.get('pax') ? Number(params.get('pax')) : undefined;
    const paramAddOns = params.get('addons')
      ? params.get('addons')!.split(',').filter(Boolean)
      : undefined;
    const paramBook = params.get('book') === '1';

    if (paramDate || paramSlot || paramPax || paramAddOns || paramBook) {
      applyAiPreferences(
        {
          dateIso: paramDate,
          timeSlotLabel: paramSlot,
          participants: paramPax,
          addOnIds: paramAddOns,
          bookNow: paramBook,
          label: 'Configured by Gemini AI',
        },
        computedDates
      );
    } else {
      const storedPlan = readActiveAiPlan(activity.slug);
      if (storedPlan) {
        applyAiPreferences(
          {
            dateIso: storedPlan.recommendedDateIso,
            timeSlotLabel: storedPlan.recommendedSlotLabel,
            participants: storedPlan.participants,
            addOnIds: storedPlan.resourceModel.recommendedAddOnIds,
            label: `${storedPlan.detectedProfile} • Auto-Modeled`,
          },
          computedDates
        );
      }
    }

    const onAiCommand = (ev: Event) => {
      const cmd = (ev as CustomEvent<AiCommandPayload>).detail;
      if (!cmd) return;
      if (cmd.activitySlug && cmd.activitySlug !== activity.slug) return;
      applyAiPreferences(
        {
          dateIso: cmd.dateIso ?? cmd.plan?.recommendedDateIso,
          timeSlotLabel: cmd.timeSlotLabel ?? cmd.plan?.recommendedSlotLabel,
          participants: cmd.participants ?? cmd.plan?.participants,
          addOnIds: cmd.addOnIds ?? cmd.plan?.resourceModel.recommendedAddOnIds,
          bookNow: cmd.bookNow,
          label: cmd.plan?.detectedProfile
            ? `${cmd.plan.detectedProfile} • AI Selected`
            : 'Updated by Gemini Live',
        },
        computedDates
      );
    };

    window.addEventListener(AI_COMMAND_EVENT, onAiCommand);
    return () => window.removeEventListener(AI_COMMAND_EVENT, onAiCommand);
  }, [activity.slug]);

  const selectedSlot =
    activity.timeSlots.find((s) => s.id === selectedSlotId) || firstAvailableSlot;

  const maxParticipants = Math.max(1, selectedSlot?.spotsLeft || 1);
  const safeParticipants = Math.min(participants, maxParticipants);

  const addOnPerPerson = useMemo(() => {
    return activity.addOns
      .filter((a) => selectedAddOnIds.includes(a.id))
      .reduce((sum, a) => sum + a.priceInr, 0);
  }, [activity.addOns, selectedAddOnIds]);

  const baseSubtotal = activity.priceInr * safeParticipants;
  const addOnsSubtotal = addOnPerPerson * safeParticipants;
  const gstTax = Math.round((baseSubtotal + addOnsSubtotal) * 0.18);
  const grandTotal = baseSubtotal + addOnsSubtotal + gstTax;

  const toggleAddOn = (id: string) => {
    setSelectedAddOnIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSelectSlot = (slotId: string, spotsLeft: number) => {
    if (spotsLeft <= 0) return;
    setSelectedSlotId(slotId);
    if (participants > spotsLeft) {
      setParticipants(spotsLeft);
    }
  };

  const handleConfirmBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSlot || selectedSlot.spotsLeft <= 0) return;
    const code = `RSK-${Math.random().toString(36).slice(2, 6).toUpperCase()}-${selectedSlot.timeLabel.slice(0, 2)}`;
    setConfirmationRef(code);
    setCopiedRef(false);
  };

  const handleCopyBookingRef = async () => {
    if (!confirmationRef) return;
    try {
      await navigator.clipboard.writeText(confirmationRef);
      setCopiedRef(true);
      setTimeout(() => setCopiedRef(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <>
      <aside className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900/75 dark:shadow-xl lg:sticky lg:top-20">
        {/* Price & Rating Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-orange-600 dark:text-orange-400">
              {activity.isFreeVisit ? 'Walk-in Free • Guided Pass' : 'Instant Booking'}
            </div>
            <div className="mt-1 flex items-baseline gap-1.5">
              <span className="text-2xl font-bold text-slate-900 dark:text-white">
                {activity.isFreeVisit && activity.priceInr === 0
                  ? 'Free'
                  : `₹${formatIndianNumber(activity.priceInr)}`}
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {activity.isFreeVisit ? '/ guide pass' : '/ person'}
              </span>
            </div>
          </div>

          <a
            href="#reviews"
            className="flex flex-col items-end group"
          >
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              {activity.rating.toFixed(1)}
            </span>
            <span className="mt-1 text-[11px] text-slate-500 group-hover:text-orange-600 dark:text-slate-400 dark:group-hover:text-orange-300">
              {formatIndianNumber(activity.reviewCount)} reviews
            </span>
          </a>
        </div>

        <form onSubmit={handleConfirmBooking} className="mt-4 space-y-5">
          {aiBadgeLabel && (
            <div className="flex items-center gap-1.5 rounded-xl border border-orange-200 bg-orange-50/70 px-3 py-2 text-[11px] font-semibold text-orange-700 dark:border-orange-500/35 dark:bg-orange-500/10 dark:text-orange-300">
              <Sparkles className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{aiBadgeLabel}</span>
            </div>
          )}

          {/* Date Selector */}
          <div>
            <div className="flex items-center justify-between">
              <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                <Calendar className="h-3.5 w-3.5 text-orange-500" />
                Date
              </label>
              <input
                type="date"
                value={selectedDate}
                min={upcomingDates[0]?.iso}
                onChange={(e) => setSelectedDate(e.target.value)}
                aria-label="Choose custom date"
                className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] text-slate-700 focus:border-orange-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
              />
            </div>

            <div className="mt-2 grid grid-cols-5 gap-1.5">
              {upcomingDates.length === 0
                ? [0, 1, 2, 3, 4].map((skeletonIdx) => (
                    <div
                      key={skeletonIdx}
                      className="h-[46px] rounded-xl border border-slate-200 bg-slate-50/70 animate-pulse dark:border-slate-800 dark:bg-slate-950/70"
                    />
                  ))
                : upcomingDates.map((d) => {
                    const active = selectedDate === d.iso;
                    return (
                      <button
                        key={d.iso}
                        type="button"
                        onClick={() => setSelectedDate(d.iso)}
                        className={`rounded-xl border px-1 py-2 text-center transition cursor-pointer ${
                          active
                            ? 'border-slate-900 bg-slate-900 text-white shadow-xs dark:border-orange-400 dark:bg-orange-500/20 dark:text-white'
                            : 'border-slate-200 bg-slate-50/70 text-slate-700 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-950/70 dark:text-slate-300 dark:hover:border-slate-700'
                        }`}
                      >
                        <div
                          className={`text-[10px] font-medium uppercase ${
                            active ? 'text-white/75' : 'text-slate-400'
                          }`}
                        >
                          {d.dayLabel}
                        </div>
                        <div className="mt-0.5 text-[11px] font-bold">{d.dateLabel}</div>
                      </button>
                    );
                  })}
            </div>
          </div>

          {/* Time Slots */}
          <div>
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                <Clock className="h-3.5 w-3.5 text-orange-500" />
                Time Slot
              </span>
              <span className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                Live spots
              </span>
            </div>

            <div className="mt-2 grid grid-cols-2 gap-2">
              {activity.timeSlots.map((slot) => {
                const soldOut = slot.spotsLeft <= 0;
                const active = selectedSlot?.id === slot.id && !soldOut;
                return (
                  <button
                    key={slot.id}
                    type="button"
                    disabled={soldOut}
                    onClick={() => handleSelectSlot(slot.id, slot.spotsLeft)}
                    className={`flex flex-col items-start rounded-xl border p-2.5 text-left transition ${
                      soldOut
                        ? 'cursor-not-allowed border-slate-100 bg-slate-50 opacity-45 dark:border-slate-800/60 dark:bg-slate-950/40'
                        : active
                          ? 'cursor-pointer border-orange-500 bg-orange-50/70 dark:border-orange-400 dark:bg-orange-500/15'
                          : 'cursor-pointer border-slate-200 bg-slate-50/70 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-950/80 dark:hover:border-slate-700'
                    }`}
                  >
                    <div className="flex w-full items-center justify-between gap-1">
                      <span className="text-xs font-bold text-slate-900 dark:text-white">
                        {slot.timeLabel}
                      </span>
                      {slot.badge && !soldOut && (
                        <span className="rounded bg-orange-100 px-1.5 py-0.5 text-[9px] font-bold text-orange-700 dark:bg-orange-500/20 dark:text-orange-300">
                          {slot.badge}
                        </span>
                      )}
                    </div>
                    <span
                      className={`mt-1 text-[11px] ${
                        soldOut
                          ? 'text-rose-500 dark:text-rose-400'
                          : slot.spotsLeft <= 3
                            ? 'text-amber-600 font-medium dark:text-amber-300'
                            : 'text-emerald-600 dark:text-emerald-400'
                      }`}
                    >
                      {soldOut ? 'Sold out' : `${slot.spotsLeft} left`}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Participants */}
          <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-950/70">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-orange-500 shadow-2xs dark:bg-slate-800">
                <Users className="h-4 w-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-slate-900 dark:text-white">
                  Participants
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  Max {maxParticipants} per slot
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setParticipants((p) => Math.max(1, p - 1))}
                aria-label="Decrease participants"
                className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:border-orange-400 dark:border-slate-700 dark:bg-slate-900 dark:text-white cursor-pointer"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="w-5 text-center text-sm font-bold text-slate-900 dark:text-white">
                {safeParticipants}
              </span>
              <button
                type="button"
                onClick={() => setParticipants((p) => Math.min(maxParticipants, p + 1))}
                aria-label="Increase participants"
                className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:border-orange-400 dark:border-slate-700 dark:bg-slate-900 dark:text-white cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Optional Add-Ons */}
          {activity.addOns.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Add-Ons
              </div>
              {activity.addOns.map((addOn) => {
                const checked = selectedAddOnIds.includes(addOn.id);
                return (
                  <label
                    key={addOn.id}
                    className={`flex cursor-pointer items-center justify-between gap-2 rounded-xl border p-2.5 text-xs transition ${
                      checked
                        ? 'border-orange-500 bg-orange-50/70 text-slate-900 dark:border-orange-400/70 dark:bg-orange-500/10 dark:text-white'
                        : 'border-slate-200 bg-slate-50/50 text-slate-700 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleAddOn(addOn.id)}
                        className="accent-orange-500"
                      />
                      <span className="font-medium">{addOn.title}</span>
                    </span>
                    <span className="font-semibold text-orange-600 dark:text-orange-300">
                      +₹{addOn.priceInr}
                    </span>
                  </label>
                );
              })}
            </div>
          )}

          {/* Price Breakdown */}
          <div className="space-y-1.5 rounded-xl border border-slate-200 bg-slate-50/90 p-3 text-xs dark:border-slate-800 dark:bg-slate-950/90">
            <div className="flex justify-between text-slate-600 dark:text-slate-300">
              <span>
                ₹{formatIndianNumber(activity.priceInr)} × {safeParticipants}
              </span>
              <span>₹{formatIndianNumber(baseSubtotal)}</span>
            </div>
            {addOnsSubtotal > 0 && (
              <div className="flex justify-between text-slate-600 dark:text-slate-300">
                <span>Add-ons</span>
                <span>₹{formatIndianNumber(addOnsSubtotal)}</span>
              </div>
            )}
            <div className="flex justify-between text-slate-500 dark:text-slate-400">
              <span>GST &amp; safety fee (18%)</span>
              <span>₹{formatIndianNumber(gstTax)}</span>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-2 text-sm font-bold text-slate-900 dark:border-slate-800 dark:text-white">
              <span>Total</span>
              <span className="text-orange-600 dark:text-orange-400">
                ₹{formatIndianNumber(grandTotal)}
              </span>
            </div>
          </div>

          <button
            type="submit"
            disabled={!selectedSlot || selectedSlot.spotsLeft <= 0}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-slate-900 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-500 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-orange-500 dark:hover:bg-orange-400 cursor-pointer"
          >
            <Ticket className="h-4 w-4" />
            {grandTotal === 0
              ? `Confirm ${safeParticipants} Free Pass${safeParticipants > 1 ? 'es' : ''}`
              : activity.isFreeVisit
                ? `Reserve Guided Pass • ₹${formatIndianNumber(grandTotal)}`
                : `Reserve ${safeParticipants} Spot${safeParticipants > 1 ? 's' : ''} • ₹${formatIndianNumber(grandTotal)}`}
          </button>

          <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
            Free reschedule up to 24 hrs prior
          </div>
        </form>
      </aside>

      {/* Instant Confirmation Modal */}
      {confirmationRef && selectedSlot && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-2xl dark:border-slate-700 dark:bg-slate-900 dark:text-white">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800">
              <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="h-5 w-5" />
                <span className="text-sm font-bold">Booking Confirmed</span>
              </div>
              <button
                type="button"
                onClick={() => setConfirmationRef(null)}
                className="rounded-full bg-slate-100 p-1.5 text-slate-600 hover:text-slate-900 dark:bg-slate-800 dark:text-slate-300 dark:hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4 p-5">
              <div>
                <h3 className="text-base font-bold">{activity.title}</h3>
                <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                  <MapPin className="h-3.5 w-3.5 text-orange-500" />
                  {activity.locationLabel}
                </p>
              </div>

              <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs dark:border-slate-800 dark:bg-slate-950">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Reference</span>
                  <button
                    type="button"
                    onClick={handleCopyBookingRef}
                    className="inline-flex items-center gap-1.5 font-mono font-bold text-orange-600 hover:text-orange-500 dark:text-orange-300 cursor-pointer"
                  >
                    {confirmationRef}
                    <Copy className="h-3.5 w-3.5" />
                    {copiedRef && (
                      <span className="text-[10px] text-emerald-600 dark:text-emerald-400">
                        Copied
                      </span>
                    )}
                  </button>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Date &amp; Slot</span>
                  <span className="font-semibold">
                    {selectedDate} • {selectedSlot.timeLabel}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Participants</span>
                  <span className="font-semibold">{safeParticipants}</span>
                </div>
                <div className="flex justify-between border-t border-slate-200 pt-2 text-sm font-bold dark:border-slate-800">
                  <span>Total</span>
                  <span className="text-emerald-600 dark:text-emerald-400">
                    ₹{formatIndianNumber(grandTotal)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setConfirmationRef(null)}
                className="w-full rounded-full bg-slate-900 py-2.5 text-xs font-semibold text-white hover:bg-orange-500 dark:bg-orange-500 dark:hover:bg-orange-400 cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
