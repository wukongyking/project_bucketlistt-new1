import { ACTIVITIES, ActivityCatalogItem, getActivityBySlug } from '../data/activities';

export type SpatialViewMode = '360' | 'map3d' | 'topdown' | 'video';

export type AiAnimationStyle =
  | 'orbit-gorge'
  | 'river-follow'
  | 'dawn-sweep'
  | 'canopy-glide';

export interface UserInterestSignals {
  viewedSlugs: string[];
  clickedFilters: string[];
  searchTerms: string[];
  preferredModes: SpatialViewMode[];
  totalInteractions: number;
  lastGoalPrompt?: string;
}

export interface AiAnimationKeyframe {
  title: string;
  caption: string;
  lat: number;
  lng: number;
  zoom: number;
  pitch: number;
  bearing: number;
  yawRad: number;
  pitchRad: number;
}

export interface AiResourceModel {
  gearKit: string[];
  guideSetup: string;
  shuttlePickup: string;
  bestWindow: string;
  recommendedAddOnIds: string[];
  estimatedPerPersonInr: number;
  estimatedTotalInr: number;
  capacityFit: string;
}

export interface AiCurationPlan {
  source: 'gemini-4-hydrogen' | 'gemini-4-live' | 'smart-heuristic';
  detectedProfile: string;
  interestTags: string[];
  matchScore: number;
  reasoning: string;
  recommendedSlug: string;
  secondarySlug: string;
  suggestedViewMode: SpatialViewMode;
  animationStyle: AiAnimationStyle;
  keyframes: AiAnimationKeyframe[];
  recommendedDateIso: string;
  recommendedSlotLabel: string;
  participants: number;
  autoConfirmBooking: boolean;
  resourceModel: AiResourceModel;
}

export function getUpcomingIsoDates(count = 5): string[] {
  const base = new Date();
  const list: string[] = [];
  for (let i = 0; i < count; i++) {
    const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + i);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    list.push(`${yyyy}-${mm}-${dd}`);
  }
  return list;
}

export function buildCompactCatalogSummary(): Array<{
  slug: string;
  kind: string;
  title: string;
  category: string;
  difficulty: string;
  priceInr: number;
  isFreeVisit: boolean;
  location: string;
  availableSlots: Array<{ label: string; spotsLeft: number }>;
  addOns: Array<{ id: string; title: string; priceInr: number }>;
}> {
  return ACTIVITIES.map((a) => ({
    slug: a.slug,
    kind: a.kind,
    title: a.title,
    category: a.categoryLabel,
    difficulty: a.difficulty,
    priceInr: a.priceInr,
    isFreeVisit: Boolean(a.isFreeVisit),
    location: a.locationLabel,
    availableSlots: a.timeSlots
      .filter((s) => s.spotsLeft > 0)
      .map((s) => ({ label: s.timeLabel, spotsLeft: s.spotsLeft })),
    addOns: a.addOns,
  }));
}

export function buildKeyframesForActivity(
  activity: ActivityCatalogItem,
  animationStyle: AiAnimationStyle
): AiAnimationKeyframe[] {
  const { lat, lng, zoom3d, bearing3d } = activity.coordinates;
  const route = activity.routeLine;
  const endPoint =
    route && route.length >= 2
      ? { lng: route[route.length - 1][0], lat: route[route.length - 1][1] }
      : { lat: activity.parkingCoordinates.lat, lng: activity.parkingCoordinates.lng };

  const quick = activity.panorama360.quickLookAngles;
  const q0 = quick[0] || { yaw: 0, pitch: 0.05, label: 'Start View' };
  const q1 = quick[1] || { yaw: 1.5, pitch: -0.1, label: 'Mid View' };
  const q2 = quick[2] || { yaw: 3.1, pitch: 0.08, label: 'Valley Rim' };

  if (animationStyle === 'river-follow' && route && route.length >= 2) {
    return [
      {
        title: q0.label || 'Put-In Rapid',
        caption: `${activity.title} start ridge & terrain check-in`,
        lat: route[0][1],
        lng: route[0][0],
        zoom: zoom3d,
        pitch: 62,
        bearing: bearing3d,
        yawRad: q0.yaw,
        pitchRad: q0.pitch,
      },
      {
        title: q1.label || 'Main Corridor',
        caption: 'Mid-corridor elevation sweep along active zone',
        lat: (route[0][1] + endPoint.lat) / 2,
        lng: (route[0][0] + endPoint.lng) / 2,
        zoom: Math.min(17.2, zoom3d + 0.5),
        pitch: 68,
        bearing: (bearing3d + 85) % 360,
        yawRad: q1.yaw,
        pitchRad: q1.pitch,
      },
      {
        title: q2.label || 'Finish Zone',
        caption: 'Finish point, exit beach & parking approach',
        lat: endPoint.lat,
        lng: endPoint.lng,
        zoom: zoom3d,
        pitch: 56,
        bearing: (bearing3d + 180) % 360,
        yawRad: q2.yaw,
        pitchRad: q2.pitch,
      },
    ];
  }

  return [
    {
      title: q0.label || 'Launch Stage',
      caption: `${activity.title} primary vista & entry point`,
      lat,
      lng,
      zoom: zoom3d,
      pitch: 58,
      bearing: bearing3d,
      yawRad: q0.yaw,
      pitchRad: q0.pitch,
    },
    {
      title: q1.label || '3D Canyon Sweep',
      caption: 'High-angle terrain elevation orbit',
      lat: lat + 0.0008,
      lng: lng + 0.0008,
      zoom: Math.min(17.5, zoom3d + 0.4),
      pitch: 67,
      bearing: (bearing3d + 115) % 360,
      yawRad: q1.yaw,
      pitchRad: q1.pitch,
    },
    {
      title: q2.label || 'Check-In & Exit',
      caption: activity.parkingCoordinates.label,
      lat: endPoint.lat,
      lng: endPoint.lng,
      zoom: Math.max(14.8, zoom3d - 0.3),
      pitch: 50,
      bearing: (bearing3d + 240) % 360,
      yawRad: q2.yaw,
      pitchRad: q2.pitch,
    },
  ];
}

export function buildResourceModel(
  activity: ActivityCatalogItem,
  participants: number,
  requestedAddOnIds: string[],
  customGuideNote?: string
): AiResourceModel {
  const validAddOns = activity.addOns.filter((a) =>
    requestedAddOnIds.includes(a.id)
  );
  const addOnCost = validAddOns.reduce((sum, a) => sum + a.priceInr, 0);
  const perPerson = activity.priceInr + addOnCost;
  const withGst = Math.round(perPerson * participants * 1.18);

  const gearBySlug: Record<string, string[]> = {
    'bungee-jumping-rishikesh': [
      'SANZ-certified ankle + chest full-body harness',
      'Weigh-in matched bungee cord calibration',
      'GoPro chest mount & jump recovery rig',
    ],
    'river-rafting-rishikesh': [
      'Self-bailing hypalon raft + carbon paddles',
      'Type-V buoyancy lifejacket & helmet per person',
      'Dry bag + throw-bag safety line',
    ],
    'giant-swing-rishikesh': [
      'Twin pendulum dynamic ropes + karabiners',
      'Dual-harness chest/waist rigging',
      'Canyon recovery pull-line crew',
    ],
    'zipline-rishikesh': [
      'Petzl dual-pulley trolley + shock absorber',
      'Full seat harness & climbing helmet',
      'Leather brake gloves for landing tower',
    ],
    'flying-fox-rishikesh': [
      'Horizontal Superman chest/thigh cocoon rig',
      'High-speed roller trolley (up to 160 km/h)',
      'Radio headset link to opposite valley tower',
    ],
    'paramotoring-rishikesh': [
      'Tandem PPG motor trike & EN-certified wing',
      'Flight helmet with active pilot intercom',
      'Wind-sock telemetry & airfield takeoff lane',
    ],
  };

  const defaultGear =
    activity.kind === 'place'
      ? [
          'Live crowd-flow timing alert',
          'Offline walkway & ghat map waypoints',
          'Audio cultural story guide on mobile',
        ]
      : [
          'Certified safety harness & helmet set',
          'Pre-slot instructor briefing kit',
        ];

  return {
    gearKit: gearBySlug[activity.slug] || defaultGear,
    guideSetup:
      customGuideNote ||
      (activity.kind === 'place'
        ? `1 heritage storyteller for group of ${participants}`
        : `Lead certified marshals + safety sweep for ${participants} pax`),
    shuttlePickup: activity.parkingCoordinates.label,
    bestWindow: activity.timeSlots.find((s) => s.spotsLeft > 0)?.badge || 'Morning window',
    recommendedAddOnIds: validAddOns.map((a) => a.id),
    estimatedPerPersonInr: perPerson,
    estimatedTotalInr: withGst,
    capacityFit: `${participants} ${participants === 1 ? 'person' : 'people'} verified against live slot capacity`,
  };
}

export function sanitizeAndGroundPlan(
  raw: Partial<AiCurationPlan> & { addOnIds?: string[] },
  signals?: UserInterestSignals,
  overrideGoal?: string
): AiCurationPlan {
  const validDates = getUpcomingIsoDates(5);
  const chosenActivity =
    (raw.recommendedSlug && getActivityBySlug(raw.recommendedSlug)) ||
    pickBestActivityHeuristic(signals, overrideGoal);

  const secondaryCandidate =
    (raw.secondarySlug && getActivityBySlug(raw.secondarySlug)) ||
    ACTIVITIES.find((a) => a.slug !== chosenActivity.slug) ||
    chosenActivity;

  const validModes: SpatialViewMode[] = ['360', 'map3d', 'topdown', 'video'];
  const suggestedViewMode: SpatialViewMode = validModes.includes(
    raw.suggestedViewMode as SpatialViewMode
  )
    ? (raw.suggestedViewMode as SpatialViewMode)
    : chosenActivity.kind === 'place'
      ? '360'
      : 'map3d';

  const validAnim: AiAnimationStyle[] = [
    'orbit-gorge',
    'river-follow',
    'dawn-sweep',
    'canopy-glide',
  ];
  const animationStyle: AiAnimationStyle = validAnim.includes(
    raw.animationStyle as AiAnimationStyle
  )
    ? (raw.animationStyle as AiAnimationStyle)
    : chosenActivity.routeLine
      ? 'river-follow'
      : 'orbit-gorge';

  const availableSlots = chosenActivity.timeSlots.filter((s) => s.spotsLeft > 0);
  const fallbackSlot = availableSlots[0] || chosenActivity.timeSlots[0];
  const matchedSlot =
    availableSlots.find(
      (s) =>
        raw.recommendedSlotLabel &&
        s.timeLabel.toLowerCase().includes(raw.recommendedSlotLabel.toLowerCase())
    ) || fallbackSlot;

  const maxSpots = Math.max(1, matchedSlot?.spotsLeft || 2);
  const requestedPax = Number(raw.participants) || 2;
  const participants = Math.max(1, Math.min(maxSpots, requestedPax));

  const recommendedDateIso =
    raw.recommendedDateIso && validDates.includes(raw.recommendedDateIso)
      ? raw.recommendedDateIso
      : validDates[1] || validDates[0];

  const requestedAddOns = Array.isArray(raw.addOnIds)
    ? raw.addOnIds
    : raw.resourceModel?.recommendedAddOnIds ||
      (chosenActivity.addOns[0] ? [chosenActivity.addOns[0].id] : []);

  const baseKeyframes = buildKeyframesForActivity(chosenActivity, animationStyle);
  const keyframes =
    Array.isArray(raw.keyframes) && raw.keyframes.length >= 2
      ? raw.keyframes.slice(0, 4).map((kf, idx) => {
          const fallbackKf = baseKeyframes[idx % baseKeyframes.length];
          return {
            title: String(kf.title || fallbackKf.title).slice(0, 36),
            caption: String(kf.caption || fallbackKf.caption).slice(0, 90),
            lat: Number.isFinite(Number(kf.lat)) ? Number(kf.lat) : fallbackKf.lat,
            lng: Number.isFinite(Number(kf.lng)) ? Number(kf.lng) : fallbackKf.lng,
            zoom: Number.isFinite(Number(kf.zoom))
              ? Math.max(13, Math.min(18, Number(kf.zoom)))
              : fallbackKf.zoom,
            pitch: Number.isFinite(Number(kf.pitch))
              ? Math.max(0, Math.min(72, Number(kf.pitch)))
              : fallbackKf.pitch,
            bearing: Number.isFinite(Number(kf.bearing))
              ? Number(kf.bearing)
              : fallbackKf.bearing,
            yawRad: Number.isFinite(Number(kf.yawRad))
              ? Number(kf.yawRad)
              : fallbackKf.yawRad,
            pitchRad: Number.isFinite(Number(kf.pitchRad))
              ? Number(kf.pitchRad)
              : fallbackKf.pitchRad,
          };
        })
      : baseKeyframes;

  return {
    source: raw.source || 'gemini-4-hydrogen',
    detectedProfile: raw.detectedProfile || 'Rishikesh Adventure Explorer',
    interestTags:
      Array.isArray(raw.interestTags) && raw.interestTags.length > 0
        ? raw.interestTags.slice(0, 4)
        : [chosenActivity.categoryLabel, chosenActivity.difficulty, 'Morning Slot'],
    matchScore: Math.max(78, Math.min(99, Number(raw.matchScore) || 94)),
    reasoning:
      raw.reasoning ||
      `Matched ${chosenActivity.title} with ${suggestedViewMode === 'map3d' ? '3D satellite canyon elevation' : '360° panorama'} based on your activity interest and optimal crowd window.`,
    recommendedSlug: chosenActivity.slug,
    secondarySlug: secondaryCandidate.slug,
    suggestedViewMode,
    animationStyle,
    keyframes,
    recommendedDateIso,
    recommendedSlotLabel: matchedSlot?.timeLabel || '09:30 AM',
    participants,
    autoConfirmBooking: Boolean(raw.autoConfirmBooking),
    resourceModel: buildResourceModel(
      chosenActivity,
      participants,
      requestedAddOns,
      raw.resourceModel?.guideSetup
    ),
  };
}

function pickBestActivityHeuristic(
  signals?: UserInterestSignals,
  goalText = ''
): ActivityCatalogItem {
  const text = `${goalText} ${(signals?.searchTerms || []).join(' ')} ${(signals?.clickedFilters || []).join(' ')}`.toLowerCase();

  if (text.includes('raft') || text.includes('water') || text.includes('rapid') || text.includes('ganga')) {
    return getActivityBySlug('river-rafting-rishikesh') || ACTIVITIES[1];
  }
  if (text.includes('bungee') || text.includes('jump') || text.includes('83m')) {
    return getActivityBySlug('bungee-jumping-rishikesh') || ACTIVITIES[0];
  }
  if (text.includes('swing')) {
    return getActivityBySlug('giant-swing-rishikesh') || ACTIVITIES[2];
  }
  if (text.includes('zip')) {
    return getActivityBySlug('zipline-rishikesh') || ACTIVITIES[3];
  }
  if (text.includes('fox') || text.includes('superman') || text.includes('fast')) {
    return getActivityBySlug('flying-fox-rishikesh') || ACTIVITIES[4];
  }
  if (text.includes('paramotor') || text.includes('fly') || text.includes('sky') || text.includes('aerial')) {
    return getActivityBySlug('paramotoring-rishikesh') || ACTIVITIES[5];
  }
  if (text.includes('aarti') || text.includes('triveni') || text.includes('ghat') || text.includes('evening')) {
    return getActivityBySlug('triveni-ghat-rishikesh') || ACTIVITIES[7];
  }
  if (text.includes('lakshman') || text.includes('jhula') || text.includes('bridge')) {
    return getActivityBySlug('lakshman-jhula-rishikesh') || ACTIVITIES[6];
  }
  if (text.includes('beatles') || text.includes('ashram') || text.includes('art') || text.includes('forest')) {
    return getActivityBySlug('beatles-ashram-rishikesh') || ACTIVITIES[9];
  }
  if (text.includes('parmarth') || text.includes('ram jhula')) {
    return getActivityBySlug('ram-jhula-parmarth-rishikesh') || ACTIVITIES[8];
  }

  const lastViewed = signals?.viewedSlugs?.[0];
  if (lastViewed) {
    const found = getActivityBySlug(lastViewed);
    if (found) return found;
  }

  return getActivityBySlug('river-rafting-rishikesh') || ACTIVITIES[0];
}
