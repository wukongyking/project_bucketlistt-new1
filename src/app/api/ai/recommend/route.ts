import {
  buildCompactCatalogSummary,
  getUpcomingIsoDates,
  sanitizeAndGroundPlan,
  SpatialViewMode,
  UserInterestSignals,
} from '../../../../lib/aiCatalog';
import { isTimeoutError, jsonResponse, optionsResponse } from '../../../../lib/googleServer';

const HYDROGEN_ENDPOINT =
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-4-hydrogen:generateContent';

export async function OPTIONS() {
  return optionsResponse();
}

export async function POST(req: Request) {
  let body: {
    goal?: string;
    currentSlug?: string;
    signals?: UserInterestSignals;
  } = {};

  try {
    body = (await req.json()) as typeof body;
  } catch {
    return jsonResponse({ error: 'Invalid JSON request body.' }, 400);
  }

  const signals = body.signals;
  const goal = (body.goal || signals?.lastGoalPrompt || '').trim();
  const key = process.env.GOOGLE_GEMINI_KEY || process.env.GEMINI_API_KEY || '';

  if (!key) {
    const fallbackPlan = sanitizeAndGroundPlan(
      {
        source: 'smart-heuristic',
        recommendedSlug: body.currentSlug,
        autoConfirmBooking: false,
      },
      signals,
      goal
    );
    return jsonResponse({ configured: false, plan: fallbackPlan });
  }

  const catalog = buildCompactCatalogSummary();
  const validDates = getUpcomingIsoDates(5);

  const systemPrompt = [
    'You are the Rishikesh 3D Spatial Travel & Adventure AI Director powered by Gemini 4 Hydrogen.',
    'Analyze the user interest signals and spoken/typed goal, then return ONLY valid JSON.',
    'Pick experiences strictly from the provided Rishikesh catalog.',
    `Valid upcoming dates (ISO): ${validDates.join(', ')}.`,
    'Choose the best suggestedViewMode among: "360", "map3d", "topdown", "video".',
    'Choose animationStyle among: "orbit-gorge", "river-follow", "dawn-sweep", "canopy-glide".',
    'Model realistic trip resources (recommendedAddOnIds from that activity addOns array, guideSetup, best participants count 1-6).',
    'Produce 3 scenic keyframes for the animated camera tour tailored to that Rishikesh spot.',
    'JSON schema:',
    JSON.stringify({
      detectedProfile: 'string (2-5 words)',
      interestTags: ['string', 'string', 'string'],
      matchScore: 95,
      reasoning: 'string (1-2 clear sentences)',
      recommendedSlug: 'exact catalog slug',
      secondarySlug: 'another exact catalog slug',
      suggestedViewMode: '360 | map3d | topdown | video',
      animationStyle: 'orbit-gorge | river-follow | dawn-sweep | canopy-glide',
      recommendedDateIso: 'YYYY-MM-DD from valid dates',
      recommendedSlotLabel: 'exact label from activity availableSlots',
      participants: 2,
      addOnIds: ['exact id from activity addOns'],
      guideSetup: 'concise crew & resource allocation note',
      autoConfirmBooking: false,
      keyframes: [
        {
          title: 'string',
          caption: 'string',
          lat: 30.13,
          lng: 78.39,
          zoom: 16,
          pitch: 62,
          bearing: 30,
          yawRad: 0.4,
          pitchRad: 0.05,
        },
      ],
    }),
  ].join('\n');

  const userPayload = {
    userGoal: goal || 'Detect my Rishikesh interest and craft the best animated experience + schedule.',
    currentlyViewingSlug: body.currentSlug || null,
    behavioralSignals: signals || null,
    rishikeshCatalog: catalog,
  };

  try {
    const response = await fetch(HYDROGEN_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': key,
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: systemPrompt }],
        },
        contents: [
          {
            role: 'user',
            parts: [{ text: JSON.stringify(userPayload) }],
          },
        ],
        generationConfig: {
          responseMimeType: 'application/json',
          thinkingConfig: {
            thinkingLevel: 'MEDIUM',
          },
          maxOutputTokens: 2048,
        },
      }),
      signal: AbortSignal.timeout(20000),
    });

    const data = (await response.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string }> };
      }>;
      error?: { message?: string };
    };

    if (!response.ok || data.error) {
      throw new Error(data.error?.message || `HTTP ${response.status}`);
    }

    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
    const parsed = JSON.parse(rawText) as {
      detectedProfile?: string;
      interestTags?: string[];
      matchScore?: number;
      reasoning?: string;
      recommendedSlug?: string;
      secondarySlug?: string;
      suggestedViewMode?: SpatialViewMode;
      animationStyle?: 'orbit-gorge' | 'river-follow' | 'dawn-sweep' | 'canopy-glide';
      recommendedDateIso?: string;
      recommendedSlotLabel?: string;
      participants?: number;
      addOnIds?: string[];
      guideSetup?: string;
      autoConfirmBooking?: boolean;
      keyframes?: Array<{
        title: string;
        caption: string;
        lat: number;
        lng: number;
        zoom: number;
        pitch: number;
        bearing: number;
        yawRad: number;
        pitchRad: number;
      }>;
    };

    const plan = sanitizeAndGroundPlan(
      {
        ...parsed,
        source: 'gemini-4-hydrogen',
        resourceModel: {
          gearKit: [],
          guideSetup: parsed.guideSetup || '',
          shuttlePickup: '',
          bestWindow: '',
          recommendedAddOnIds: parsed.addOnIds || [],
          estimatedPerPersonInr: 0,
          estimatedTotalInr: 0,
          capacityFit: '',
        },
      },
      signals,
      goal
    );

    return jsonResponse({ configured: true, model: 'gemini-4-hydrogen', plan });
  } catch (err) {
    const fallbackPlan = sanitizeAndGroundPlan(
      {
        source: 'smart-heuristic',
        recommendedSlug: body.currentSlug,
      },
      signals,
      goal
    );
    return jsonResponse({
      configured: true,
      fallbackUsed: true,
      warning: isTimeoutError(err)
        ? 'Gemini 4 Hydrogen timed out; applied local smart curation.'
        : err instanceof Error
          ? err.message
          : 'Used local fallback.',
      plan: fallbackPlan,
    });
  }
}
