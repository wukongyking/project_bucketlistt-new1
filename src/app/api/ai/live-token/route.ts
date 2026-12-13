import {
  buildCompactCatalogSummary,
  getUpcomingIsoDates,
} from '../../../../lib/aiCatalog';
import { isTimeoutError, jsonResponse, optionsResponse } from '../../../../lib/googleServer';

const AUTH_TOKENS_URL =
  'https://generativelanguage.googleapis.com/v1alpha/auth_tokens';
const LIVE_WS_ENDPOINT =
  'wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1alpha.GenerativeService.BidiGenerateContentConstrained';

export async function OPTIONS() {
  return optionsResponse();
}

export async function POST(req: Request) {
  const key = process.env.GOOGLE_GEMINI_KEY || process.env.GEMINI_API_KEY || '';
  if (!key) {
    return jsonResponse(
      {
        configured: false,
        model: 'models/gemini-4-live',
        error: 'GOOGLE_GEMINI_KEY is not set in .env.local.',
      },
      200
    );
  }

  let currentSlug: string | null = null;
  try {
    const body = (await req.json()) as { currentSlug?: string };
    currentSlug = body.currentSlug || null;
  } catch {
    // Empty POST body is valid
  }

  const catalog = buildCompactCatalogSummary();
  const validDates = getUpcomingIsoDates(5);

  const systemInstructionText = [
    'You are the Rishikesh Live Voice Travel Concierge powered by Gemini 4 Live.',
    'Speak concisely, warmly, and naturally in 1-2 short sentences unless asked for detail.',
    'Always detect the user’s thrill appetite, budget, vibe, preferred date, time slot, and group size.',
    `Upcoming valid dates (today is ${validDates[0]}): ${validDates.join(', ')}.`,
    currentSlug ? `The user is currently viewing: ${currentSlug}.` : '',
    'Rishikesh catalog (use ONLY these exact slugs, slot labels, and addOn IDs):',
    JSON.stringify(catalog),
    'When the user expresses an interest or preference, immediately call select_experience_and_view to highlight the best match, auto-create an animated camera tour, and model trip resources.',
    'When they mention a date, time, people count, or add-ons, call set_booking_preferences.',
    'When they ask to book or confirm reservation, call confirm_booking after verifying the slot.',
  ]
    .filter(Boolean)
    .join('\n');

  const liveTools = [
    {
      functionDeclarations: [
        {
          name: 'select_experience_and_view',
          description:
            'Selects a matching Rishikesh activity or landmark based on user interest, triggers an animated 3D/360 view, and models gear/guide resources.',
          parameters: {
            type: 'OBJECT',
            properties: {
              activitySlug: {
                type: 'STRING',
                description: 'Exact slug from the Rishikesh catalog',
              },
              viewMode: {
                type: 'STRING',
                description: 'One of: 360, map3d, topdown, video',
              },
              animationStyle: {
                type: 'STRING',
                description: 'One of: orbit-gorge, river-follow, dawn-sweep, canopy-glide',
              },
              detectedProfile: {
                type: 'STRING',
                description: 'Short label of user interest persona',
              },
              reasoning: {
                type: 'STRING',
                description: 'Why this spot & view matches their spoken interest',
              },
              participants: {
                type: 'INTEGER',
                description: 'Number of participants (1-8)',
              },
              addOnIds: {
                type: 'ARRAY',
                items: { type: 'STRING' },
                description: 'Recommended addOn IDs for this experience',
              },
            },
            required: ['activitySlug', 'viewMode'],
          },
        },
        {
          name: 'set_booking_preferences',
          description:
            'Selects date, live time slot, participant count, and add-on gear for the Rishikesh booking panel.',
          parameters: {
            type: 'OBJECT',
            properties: {
              activitySlug: { type: 'STRING' },
              dateIso: { type: 'STRING', description: 'YYYY-MM-DD from upcoming dates' },
              timeSlotLabel: { type: 'STRING', description: 'Exact slot label e.g. 09:30 AM' },
              participants: { type: 'INTEGER' },
              addOnIds: {
                type: 'ARRAY',
                items: { type: 'STRING' },
              },
            },
            required: ['activitySlug', 'dateIso', 'timeSlotLabel', 'participants'],
          },
        },
        {
          name: 'confirm_booking',
          description:
            'Finalizes and confirms the Rishikesh activity reservation with the currently selected preferences.',
          parameters: {
            type: 'OBJECT',
            properties: {
              activitySlug: { type: 'STRING' },
              dateIso: { type: 'STRING' },
              timeSlotLabel: { type: 'STRING' },
              participants: { type: 'INTEGER' },
              addOnIds: {
                type: 'ARRAY',
                items: { type: 'STRING' },
              },
            },
            required: ['activitySlug', 'dateIso', 'timeSlotLabel', 'participants'],
          },
        },
      ],
    },
  ];

  const now = Date.now();
  const expireTime = new Date(now + 25 * 60 * 1000).toISOString();
  const newSessionExpireTime = new Date(now + 2 * 60 * 1000).toISOString();

  const attemptMint = async (includeDetailedConfig: boolean) => {
    const liveConfig = includeDetailedConfig
      ? {
          responseModalities: ['AUDIO'],
          systemInstruction: {
            parts: [{ text: systemInstructionText }],
          },
          tools: liveTools,
        }
      : {
          responseModalities: ['AUDIO'],
        };

    const res = await fetch(AUTH_TOKENS_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': key,
      },
      body: JSON.stringify({
        uses: 1,
        expireTime,
        newSessionExpireTime,
        liveConnectConstraints: {
          model: 'models/gemini-4-live',
          config: liveConfig,
        },
      }),
      signal: AbortSignal.timeout(12000),
    });

    const payload = (await res.json()) as {
      name?: string;
      error?: { message?: string; status?: string };
    };
    return { ok: res.ok, status: res.status, payload };
  };

  try {
    let result = await attemptMint(true);
    let constraintsLockedFull = true;

    if (!result.ok || !result.payload.name) {
      // Retry with minimal constraints in case preview schema locks setup client-side
      result = await attemptMint(false);
      constraintsLockedFull = false;
    }

    if (!result.ok || !result.payload.name) {
      return jsonResponse(
        {
          configured: true,
          liveReady: false,
          model: 'models/gemini-4-live',
          error:
            result.payload.error?.message ||
            `Live token request failed (HTTP ${result.status}). Falling back to Web Speech + Gemini 4 Hydrogen.`,
        },
        200
      );
    }

    return jsonResponse({
      configured: true,
      liveReady: true,
      model: 'models/gemini-4-live',
      token: result.payload.name,
      wsEndpoint: LIVE_WS_ENDPOINT,
      constraintsLockedFull,
      systemInstructionText,
      tools: liveTools,
    });
  } catch (err) {
    return jsonResponse(
      {
        configured: true,
        liveReady: false,
        model: 'models/gemini-4-live',
        error: isTimeoutError(err)
          ? 'Timed out minting Gemini 4 Live ephemeral token.'
          : 'Unable to mint Gemini 4 Live token right now.',
      },
      200
    );
  }
}
