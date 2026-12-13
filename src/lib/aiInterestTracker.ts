'use client';

import {
  AiCurationPlan,
  SpatialViewMode,
  UserInterestSignals,
} from './aiCatalog';

const SIGNALS_KEY = 'rishikesh-interest-signals';
const PLAN_KEY = 'rishikesh-ai-active-plan';
export const AI_COMMAND_EVENT = 'rishikesh-ai-command';

export interface AiCommandPayload {
  activitySlug?: string;
  viewMode?: SpatialViewMode;
  animate?: boolean;
  dateIso?: string;
  timeSlotLabel?: string;
  participants?: number;
  addOnIds?: string[];
  bookNow?: boolean;
  plan?: AiCurationPlan;
}

const DEFAULT_SIGNALS: UserInterestSignals = {
  viewedSlugs: [],
  clickedFilters: [],
  searchTerms: [],
  preferredModes: [],
  totalInteractions: 0,
};

export function readInterestSignals(): UserInterestSignals {
  if (typeof window === 'undefined') return DEFAULT_SIGNALS;
  try {
    const raw = localStorage.getItem(SIGNALS_KEY);
    if (!raw) return DEFAULT_SIGNALS;
    const parsed = JSON.parse(raw) as Partial<UserInterestSignals>;
    return {
      viewedSlugs: Array.isArray(parsed.viewedSlugs) ? parsed.viewedSlugs : [],
      clickedFilters: Array.isArray(parsed.clickedFilters) ? parsed.clickedFilters : [],
      searchTerms: Array.isArray(parsed.searchTerms) ? parsed.searchTerms : [],
      preferredModes: Array.isArray(parsed.preferredModes)
        ? (parsed.preferredModes as SpatialViewMode[])
        : [],
      totalInteractions: Number(parsed.totalInteractions) || 0,
      lastGoalPrompt: parsed.lastGoalPrompt,
    };
  } catch {
    return DEFAULT_SIGNALS;
  }
}

function saveInterestSignals(next: UserInterestSignals): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(SIGNALS_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage errors
  }
}

export function trackInterestEvent(update: {
  viewedSlug?: string;
  filterLabel?: string;
  searchTerm?: string;
  mode?: SpatialViewMode;
  goalPrompt?: string;
}): UserInterestSignals {
  const current = readInterestSignals();
  const next: UserInterestSignals = {
    viewedSlugs: update.viewedSlug
      ? [
          update.viewedSlug,
          ...current.viewedSlugs.filter((s) => s !== update.viewedSlug),
        ].slice(0, 8)
      : current.viewedSlugs,
    clickedFilters: update.filterLabel
      ? [
          update.filterLabel,
          ...current.clickedFilters.filter((f) => f !== update.filterLabel),
        ].slice(0, 6)
      : current.clickedFilters,
    searchTerms:
      update.searchTerm && update.searchTerm.trim().length >= 2
        ? [
            update.searchTerm.trim(),
            ...current.searchTerms.filter((t) => t !== update.searchTerm?.trim()),
          ].slice(0, 6)
        : current.searchTerms,
    preferredModes: update.mode
      ? [
          update.mode,
          ...current.preferredModes.filter((m) => m !== update.mode),
        ].slice(0, 6)
      : current.preferredModes,
    totalInteractions: current.totalInteractions + 1,
    lastGoalPrompt: update.goalPrompt ?? current.lastGoalPrompt,
  };
  saveInterestSignals(next);
  return next;
}

export function saveActiveAiPlan(plan: AiCurationPlan): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(PLAN_KEY, JSON.stringify(plan));
  } catch {
    // Ignore storage errors
  }
}

export function readActiveAiPlan(slugFilter?: string): AiCurationPlan | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(PLAN_KEY);
    if (!raw) return null;
    const plan = JSON.parse(raw) as AiCurationPlan;
    if (slugFilter && plan.recommendedSlug !== slugFilter) return null;
    return plan;
  } catch {
    return null;
  }
}

export function dispatchAiCommand(payload: AiCommandPayload): void {
  if (typeof window === 'undefined') return;
  if (payload.plan) {
    saveActiveAiPlan(payload.plan);
  }
  window.dispatchEvent(
    new CustomEvent<AiCommandPayload>(AI_COMMAND_EVENT, { detail: payload })
  );
}
