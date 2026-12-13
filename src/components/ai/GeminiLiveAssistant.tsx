'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Calendar,
  CheckCircle2,
  Mic,
  MicOff,
  PackageCheck,
  Play,
  Send,
  Sparkles,
  Ticket,
  Volume2,
  Waves,
  X,
} from 'lucide-react';
import { ACTIVITIES, getActivityBySlug } from '../../data/activities';
import {
  AiAnimationStyle,
  AiCurationPlan,
  sanitizeAndGroundPlan,
  SpatialViewMode,
} from '../../lib/aiCatalog';
import {
  dispatchAiCommand,
  readInterestSignals,
  saveActiveAiPlan,
  trackInterestEvent,
} from '../../lib/aiInterestTracker';
import { ActivityIcon } from '../ActivityIcon';

interface GeminiLiveAssistantProps {
  currentSlug?: string;
  compactTrigger?: boolean;
}

interface LiveLogItem {
  id: string;
  role: 'user' | 'ai' | 'action';
  text: string;
}

interface LiveTokenResponse {
  configured?: boolean;
  liveReady?: boolean;
  model?: string;
  token?: string;
  wsEndpoint?: string;
  constraintsLockedFull?: boolean;
  systemInstructionText?: string;
  tools?: unknown[];
  error?: string;
}

function downsampleTo16kPcmBase64(
  input: Float32Array,
  sourceSampleRate: number
): string {
  const targetRate = 16000;
  let samples = input;
  if (sourceSampleRate !== targetRate && sourceSampleRate > 0) {
    const ratio = sourceSampleRate / targetRate;
    const newLength = Math.max(1, Math.floor(input.length / ratio));
    const downsampled = new Float32Array(newLength);
    for (let i = 0; i < newLength; i++) {
      const idx = Math.min(input.length - 1, Math.floor(i * ratio));
      downsampled[i] = input[idx];
    }
    samples = downsampled;
  }

  const pcm16 = new Int16Array(samples.length);
  for (let i = 0; i < samples.length; i++) {
    const clamped = Math.max(-1, Math.min(1, samples[i]));
    pcm16[i] = clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff;
  }

  const bytes = new Uint8Array(pcm16.buffer);
  let binary = '';
  const chunkSize = 8192;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

function decodePcm24kBase64ToFloat32(base64: string): Float32Array {
  const binary = atob(base64);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const int16 = new Int16Array(bytes.buffer);
  const float32 = new Float32Array(int16.length);
  for (let i = 0; i < int16.length; i++) {
    float32[i] = int16[i] / 32768;
  }
  return float32;
}

export const GeminiLiveAssistant: React.FC<GeminiLiveAssistantProps> = ({
  currentSlug,
}) => {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'live' | 'hydrogen'>('live');

  // Shared AI Curated & Resource-Modeled Plan
  const [plan, setPlan] = useState<AiCurationPlan | null>(null);
  const [goalInput, setGoalInput] = useState('');
  const [hydrogenLoading, setHydrogenLoading] = useState(false);
  const [hydrogenStatus, setHydrogenStatus] = useState<string | null>(null);

  // Gemini 4 Live Voice State
  const [liveState, setLiveState] = useState<
    'idle' | 'connecting' | 'listening' | 'fallback-speech'
  >('idle');
  const [liveStatusNote, setLiveStatusNote] = useState<string>(
    'Tap the mic to speak with Gemini 4 Live — ask for thrills, dates, animated 3D/360° views, or bookings.'
  );
  const [liveInputText, setLiveInputText] = useState('');
  const [liveLogs, setLiveLogs] = useState<LiveLogItem[]>([]);

  const wsRef = useRef<WebSocket | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const inputAudioCtxRef = useRef<AudioContext | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const outputAudioCtxRef = useRef<AudioContext | null>(null);
  const nextPlayTimeRef = useRef<number>(0);
  const scheduledSourcesRef = useRef<AudioBufferSourceNode[]>([]);
  const speechRecRef = useRef<{ stop: () => void } | null>(null);

  const appendLog = (role: LiveLogItem['role'], text: string) => {
    setLiveLogs((prev) => [
      ...prev.slice(-11),
      { id: `${Date.now()}-${Math.random()}`, role, text },
    ]);
  };

  const applyPlanToApp = (
    nextPlan: AiCurationPlan,
    options: { navigateIfDifferent?: boolean; bookNow?: boolean; animate?: boolean } = {}
  ) => {
    setPlan(nextPlan);
    saveActiveAiPlan(nextPlan);

    const sameActivity = currentSlug && currentSlug === nextPlan.recommendedSlug;
    if (sameActivity) {
      dispatchAiCommand({
        activitySlug: nextPlan.recommendedSlug,
        viewMode: nextPlan.suggestedViewMode,
        animate: options.animate ?? true,
        dateIso: nextPlan.recommendedDateIso,
        timeSlotLabel: nextPlan.recommendedSlotLabel,
        participants: nextPlan.participants,
        addOnIds: nextPlan.resourceModel.recommendedAddOnIds,
        bookNow: options.bookNow ?? nextPlan.autoConfirmBooking,
        plan: nextPlan,
      });
    } else if (options.navigateIfDifferent !== false) {
      const qs = new URLSearchParams({
        mode: nextPlan.suggestedViewMode,
        animate: options.animate === false ? '0' : '1',
        date: nextPlan.recommendedDateIso,
        slot: nextPlan.recommendedSlotLabel,
        pax: String(nextPlan.participants),
      });
      if (nextPlan.resourceModel.recommendedAddOnIds.length > 0) {
        qs.set('addons', nextPlan.resourceModel.recommendedAddOnIds.join(','));
      }
      if (options.bookNow || nextPlan.autoConfirmBooking) {
        qs.set('book', '1');
      }
      setOpen(false);
      router.push(`/activity/${nextPlan.recommendedSlug}?${qs.toString()}`);
    }
  };

  const runHydrogenRecommend = async (
    customGoal?: string,
    autoApply = false
  ): Promise<AiCurationPlan | null> => {
    const trimmed = (customGoal ?? goalInput).trim();
    const signals = trimmed
      ? trackInterestEvent({ goalPrompt: trimmed })
      : readInterestSignals();

    setHydrogenLoading(true);
    setHydrogenStatus(null);

    try {
      const res = await fetch('/api/ai/recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          goal: trimmed,
          currentSlug,
          signals,
        }),
      });
      const data = (await res.json()) as {
        configured?: boolean;
        fallbackUsed?: boolean;
        warning?: string;
        plan: AiCurationPlan;
      };

      setPlan(data.plan);
      saveActiveAiPlan(data.plan);

      if (data.plan.source === 'gemini-4-hydrogen' && !data.fallbackUsed) {
        setHydrogenStatus('Powered by Gemini 4 Hydrogen');
      } else if (data.warning) {
        setHydrogenStatus(data.warning);
      } else {
        setHydrogenStatus('Smart Rishikesh interest match ready');
      }

      if (autoApply) {
        applyPlanToApp(data.plan, { navigateIfDifferent: true, animate: true });
      }
      return data.plan;
    } catch {
      const fallback = sanitizeAndGroundPlan(
        { source: 'smart-heuristic', recommendedSlug: currentSlug },
        signals,
        trimmed
      );
      setPlan(fallback);
      setHydrogenStatus('Applied offline smart match');
      return fallback;
    } finally {
      setHydrogenLoading(false);
    }
  };

  const stopLiveSession = () => {
    if (speechRecRef.current) {
      try {
        speechRecRef.current.stop();
      } catch {
        // Ignore stop errors
      }
      speechRecRef.current = null;
    }
    if (processorRef.current) {
      processorRef.current.disconnect();
      processorRef.current = null;
    }
    if (inputAudioCtxRef.current) {
      inputAudioCtxRef.current.close().catch(() => {});
      inputAudioCtxRef.current = null;
    }
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((t) => t.stop());
      micStreamRef.current = null;
    }
    scheduledSourcesRef.current.forEach((src) => {
      try {
        src.stop();
      } catch {
        // Ignore
      }
    });
    scheduledSourcesRef.current = [];
    if (outputAudioCtxRef.current) {
      outputAudioCtxRef.current.close().catch(() => {});
      outputAudioCtxRef.current = null;
    }
    if (wsRef.current) {
      try {
        wsRef.current.close();
      } catch {
        // Ignore
      }
      wsRef.current = null;
    }
    setLiveState('idle');
  };

  useEffect(() => {
    return () => {
      stopLiveSession();
    };
  }, []);

  const schedulePcmAudio = (base64Data: string, mimeType = 'audio/pcm;rate=24000') => {
    if (!outputAudioCtxRef.current) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      outputAudioCtxRef.current = new AudioCtx({ sampleRate: 24000 });
      nextPlayTimeRef.current = outputAudioCtxRef.current.currentTime;
    }

    const ctx = outputAudioCtxRef.current;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    const matchRate = mimeType.match(/rate=(\d+)/);
    const rate = matchRate ? Number(matchRate[1]) : 24000;
    const floats = decodePcm24kBase64ToFloat32(base64Data);
    if (floats.length === 0) return;

    const buffer = ctx.createBuffer(1, floats.length, rate);
    buffer.copyToChannel(new Float32Array(floats), 0);

    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.connect(ctx.destination);

    const startTime = Math.max(ctx.currentTime + 0.02, nextPlayTimeRef.current);
    src.start(startTime);
    nextPlayTimeRef.current = startTime + buffer.duration;
    scheduledSourcesRef.current.push(src);
  };

  const executeLiveToolCall = (
    callId: string,
    name: string,
    args: Record<string, unknown>
  ): Record<string, unknown> => {
    const signals = readInterestSignals();

    if (name === 'select_experience_and_view') {
      const nextPlan = sanitizeAndGroundPlan(
        {
          source: 'gemini-4-live',
          recommendedSlug: String(args.activitySlug || currentSlug || ''),
          suggestedViewMode: String(args.viewMode || 'map3d') as SpatialViewMode,
          animationStyle: String(args.animationStyle || 'orbit-gorge') as AiAnimationStyle,
          detectedProfile: String(args.detectedProfile || 'Voice Curated Explorer'),
          reasoning: String(args.reasoning || 'Configured live from your voice request.'),
          participants: Number(args.participants) || 2,
          addOnIds: Array.isArray(args.addOnIds)
            ? args.addOnIds.map(String)
            : undefined,
        },
        signals
      );

      applyPlanToApp(nextPlan, {
        navigateIfDifferent: true,
        animate: true,
      });

      const chosenTitle =
        getActivityBySlug(nextPlan.recommendedSlug)?.title || nextPlan.recommendedSlug;
      appendLog(
        'action',
        `AI selected ${chosenTitle} (${nextPlan.suggestedViewMode.toUpperCase()} animated) • ${nextPlan.resourceModel.gearKit[0]}`
      );

      return {
        status: 'applied',
        callId,
        selectedActivity: chosenTitle,
        viewMode: nextPlan.suggestedViewMode,
        dateIso: nextPlan.recommendedDateIso,
        timeSlotLabel: nextPlan.recommendedSlotLabel,
        estimatedTotalInr: nextPlan.resourceModel.estimatedTotalInr,
      };
    }

    if (name === 'set_booking_preferences' || name === 'confirm_booking') {
      const isConfirm = name === 'confirm_booking';
      const nextPlan = sanitizeAndGroundPlan(
        {
          source: 'gemini-4-live',
          recommendedSlug: String(args.activitySlug || plan?.recommendedSlug || currentSlug || ''),
          recommendedDateIso: args.dateIso ? String(args.dateIso) : undefined,
          recommendedSlotLabel: args.timeSlotLabel ? String(args.timeSlotLabel) : undefined,
          participants: Number(args.participants) || 2,
          addOnIds: Array.isArray(args.addOnIds) ? args.addOnIds.map(String) : undefined,
          autoConfirmBooking: isConfirm,
          suggestedViewMode: plan?.suggestedViewMode || 'map3d',
        },
        signals
      );

      applyPlanToApp(nextPlan, {
        navigateIfDifferent: true,
        bookNow: isConfirm,
        animate: true,
      });

      const chosenTitle =
        getActivityBySlug(nextPlan.recommendedSlug)?.title || nextPlan.recommendedSlug;
      appendLog(
        'action',
        isConfirm
          ? `Confirmed ${chosenTitle} on ${nextPlan.recommendedDateIso} (${nextPlan.recommendedSlotLabel}) for ${nextPlan.participants}`
          : `Set booking: ${nextPlan.recommendedDateIso} at ${nextPlan.recommendedSlotLabel} • ${nextPlan.participants} pax`
      );

      return {
        status: isConfirm ? 'booked' : 'updated',
        activity: chosenTitle,
        dateIso: nextPlan.recommendedDateIso,
        timeSlotLabel: nextPlan.recommendedSlotLabel,
        participants: nextPlan.participants,
        totalInr: nextPlan.resourceModel.estimatedTotalInr,
      };
    }

    return { status: 'ignored' };
  };

  const startWebSpeechFallback = (fallbackNote: string) => {
    const SpeechRecCtor =
      (
        window as unknown as {
          SpeechRecognition?: new () => {
            lang: string;
            interimResults: boolean;
            continuous: boolean;
            onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
            onerror: (() => void) | null;
            onend: (() => void) | null;
            start: () => void;
            stop: () => void;
          };
          webkitSpeechRecognition?: new () => {
            lang: string;
            interimResults: boolean;
            continuous: boolean;
            onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
            onerror: (() => void) | null;
            onend: (() => void) | null;
            start: () => void;
            stop: () => void;
          };
        }
      ).SpeechRecognition ||
      (
        window as unknown as {
          webkitSpeechRecognition?: new () => {
            lang: string;
            interimResults: boolean;
            continuous: boolean;
            onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
            onerror: (() => void) | null;
            onend: (() => void) | null;
            start: () => void;
            stop: () => void;
          };
        }
      ).webkitSpeechRecognition;

    if (!SpeechRecCtor) {
      setLiveState('idle');
      setLiveStatusNote(`${fallbackNote} Type your goal below to use Gemini 4 Hydrogen.`);
      return;
    }

    setLiveState('fallback-speech');
    setLiveStatusNote(`${fallbackNote} Listening via Speech-to-Gemini Hydrogen…`);

    const rec = new SpeechRecCtor();
    rec.lang = 'en-IN';
    rec.interimResults = false;
    rec.continuous = false;

    rec.onresult = async (ev) => {
      const transcript = ev.results?.[0]?.[0]?.transcript || '';
      if (!transcript) return;
      appendLog('user', transcript);
      const generated = await runHydrogenRecommend(transcript, true);
      if (generated) {
        const chosenTitle =
          getActivityBySlug(generated.recommendedSlug)?.title ||
          generated.recommendedSlug;
        const replyText = `I matched ${chosenTitle} in ${generated.suggestedViewMode} view on ${generated.recommendedDateIso} at ${generated.recommendedSlotLabel}.`;
        appendLog('ai', replyText);
        if ('speechSynthesis' in window) {
          const utter = new SpeechSynthesisUtterance(replyText);
          utter.rate = 1.05;
          window.speechSynthesis.speak(utter);
        }
      }
      setLiveState('idle');
    };

    rec.onerror = () => {
      setLiveState('idle');
      setLiveStatusNote('Mic unavailable. Type below to ask Gemini 4 Hydrogen.');
    };

    rec.onend = () => {
      setLiveState('idle');
    };

    speechRecRef.current = rec;
    rec.start();
  };

  const handleToggleLiveMic = async () => {
    if (liveState !== 'idle') {
      stopLiveSession();
      setLiveStatusNote('Live voice paused.');
      return;
    }

    setLiveState('connecting');
    setLiveStatusNote('Connecting to Gemini 4 Live…');

    try {
      const tokenRes = await fetch('/api/ai/live-token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentSlug }),
      });
      const tokenData = (await tokenRes.json()) as LiveTokenResponse;

      if (!tokenData.liveReady || !tokenData.token || !tokenData.wsEndpoint) {
        startWebSpeechFallback(
          tokenData.error || 'Gemini Live voice endpoint not active yet.'
        );
        return;
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
        },
      });
      micStreamRef.current = stream;

      const wsUrl = `${tokenData.wsEndpoint}?access_token=${encodeURIComponent(tokenData.token)}`;
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        if (!tokenData.constraintsLockedFull) {
          ws.send(
            JSON.stringify({
              setup: {
                model: tokenData.model || 'models/gemini-4-live',
                generationConfig: { responseModalities: ['AUDIO'] },
                systemInstruction: tokenData.systemInstructionText
                  ? { parts: [{ text: tokenData.systemInstructionText }] }
                  : undefined,
                tools: tokenData.tools,
              },
            })
          );
        } else {
          ws.send(JSON.stringify({ setup: {} }));
        }
      };

      ws.onmessage = async (event) => {
        try {
          const textPayload =
            typeof event.data === 'string'
              ? event.data
              : await (event.data as Blob).text();
          const msg = JSON.parse(textPayload) as {
            setupComplete?: unknown;
            serverContent?: {
              interrupted?: boolean;
              modelTurn?: {
                parts?: Array<{
                  text?: string;
                  inlineData?: { mimeType?: string; data?: string };
                }>;
              };
            };
            toolCall?: {
              functionCalls?: Array<{
                id?: string;
                name?: string;
                args?: Record<string, unknown>;
              }>;
            };
          };

          if (msg.setupComplete) {
            setLiveState('listening');
            setLiveStatusNote('Gemini 4 Live connected — speak naturally about what you want!');

            const AudioCtx =
              window.AudioContext ||
              (window as unknown as { webkitAudioContext: typeof AudioContext })
                .webkitAudioContext;
            const inCtx = new AudioCtx();
            inputAudioCtxRef.current = inCtx;

            const source = inCtx.createMediaStreamSource(stream);
            const processor = inCtx.createScriptProcessor(4096, 1, 1);
            processorRef.current = processor;

            processor.onaudioprocess = (e) => {
              if (ws.readyState !== WebSocket.OPEN) return;
              const channelData = e.inputBuffer.getChannelData(0);
              const base64Audio = downsampleTo16kPcmBase64(
                channelData,
                inCtx.sampleRate
              );
              ws.send(
                JSON.stringify({
                  realtimeInput: {
                    audio: {
                      mimeType: 'audio/pcm;rate=16000',
                      data: base64Audio,
                    },
                  },
                })
              );
            };

            source.connect(processor);
            processor.connect(inCtx.destination);
          }

          if (msg.serverContent?.interrupted) {
            scheduledSourcesRef.current.forEach((s) => {
              try {
                s.stop();
              } catch {
                // Ignore
              }
            });
            scheduledSourcesRef.current = [];
            nextPlayTimeRef.current = 0;
          }

          const parts = msg.serverContent?.modelTurn?.parts || [];
          for (const part of parts) {
            if (part.text) {
              appendLog('ai', part.text);
            }
            if (part.inlineData?.data && part.inlineData.mimeType?.startsWith('audio/pcm')) {
              schedulePcmAudio(part.inlineData.data, part.inlineData.mimeType);
            }
          }

          if (msg.toolCall?.functionCalls && msg.toolCall.functionCalls.length > 0) {
            const functionResponses = msg.toolCall.functionCalls.map((fc) => {
              const outcome = executeLiveToolCall(
                fc.id || '',
                fc.name || '',
                fc.args || {}
              );
              return {
                id: fc.id,
                name: fc.name,
                response: { result: outcome },
              };
            });

            if (ws.readyState === WebSocket.OPEN) {
              ws.send(JSON.stringify({ toolResponse: { functionResponses } }));
            }
          }
        } catch {
          // Ignore malformed WS message frame
        }
      };

      ws.onerror = () => {
        stopLiveSession();
        startWebSpeechFallback('Gemini Live stream closed.');
      };

      ws.onclose = () => {
        setLiveState((prev) => (prev === 'listening' ? 'idle' : prev));
      };
    } catch {
      stopLiveSession();
      startWebSpeechFallback('Microphone or Live connection blocked.');
    }
  };

  const handleSendLiveText = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = liveInputText.trim();
    if (!text) return;
    setLiveInputText('');
    appendLog('user', text);

    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(
        JSON.stringify({
          clientContent: {
            turns: [{ role: 'user', parts: [{ text }] }],
            turnComplete: true,
          },
        })
      );
      return;
    }

    const generated = await runHydrogenRecommend(text, true);
    if (generated) {
      const chosen =
        getActivityBySlug(generated.recommendedSlug)?.title ||
        generated.recommendedSlug;
      appendLog(
        'ai',
        `Matched ${chosen} (${generated.suggestedViewMode} tour, ${generated.recommendedDateIso} at ${generated.recommendedSlotLabel})`
      );
    }
  };

  const chosenActivity = plan
    ? getActivityBySlug(plan.recommendedSlug) || ACTIVITIES[0]
    : null;

  return (
    <>
      {/* Sleek Navbar Trigger Button */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-orange-500 to-amber-500 px-3 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:brightness-105 cursor-pointer"
      >
        <Sparkles className="h-3.5 w-3.5" />
        <span>AI Live</span>
      </button>

      {/* Non-Crowded Slide-Over Drawer */}
      {open && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-xs"
          onClick={() => setOpen(false)}
        >
          <aside
            className="flex h-full w-full max-w-md flex-col border-l border-slate-200 bg-white text-slate-900 shadow-2xl dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-amber-500 text-white">
                  <Sparkles className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="text-sm font-bold">Rishikesh Gemini AI</h2>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Gemini 4 Live • Gemini 4 Hydrogen
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close AI drawer"
                className="rounded-full p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Clean Mode Tabs */}
            <div className="border-b border-slate-200 px-5 py-2.5 dark:border-slate-800">
              <div className="grid grid-cols-2 gap-1 rounded-full border border-slate-200 bg-slate-100 p-1 dark:border-slate-800 dark:bg-slate-900">
                <button
                  type="button"
                  onClick={() => setActiveTab('live')}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-full py-1.5 text-xs font-semibold transition cursor-pointer ${
                    activeTab === 'live'
                      ? 'bg-white text-slate-900 shadow-2xs dark:bg-slate-800 dark:text-white'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <Waves className="h-3.5 w-3.5 text-orange-500" />
                  Live Voice 4
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('hydrogen')}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-full py-1.5 text-xs font-semibold transition cursor-pointer ${
                    activeTab === 'hydrogen'
                      ? 'bg-white text-slate-900 shadow-2xs dark:bg-slate-800 dark:text-white'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <Sparkles className="h-3.5 w-3.5 text-sky-500" />
                  Auto-Curate
                </button>
              </div>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 space-y-4 overflow-y-auto p-5">
              {activeTab === 'live' ? (
                <>
                  {/* Voice Orb Stage */}
                  <div className="flex flex-col items-center rounded-2xl border border-slate-200 bg-slate-50/80 p-5 text-center dark:border-slate-800 dark:bg-slate-900/60">
                    <button
                      type="button"
                      onClick={handleToggleLiveMic}
                      aria-label={
                        liveState === 'idle'
                          ? 'Start Gemini 4 Live Voice'
                          : 'Stop Live Voice'
                      }
                      className={`relative flex h-16 w-16 items-center justify-center rounded-full text-white shadow-lg transition cursor-pointer ${
                        liveState === 'listening' || liveState === 'fallback-speech'
                          ? 'bg-rose-500 ring-4 ring-rose-400/40 animate-pulse'
                          : liveState === 'connecting'
                            ? 'bg-amber-500 animate-pulse'
                            : 'bg-gradient-to-br from-orange-500 to-amber-500 hover:scale-105'
                      }`}
                    >
                      {liveState === 'idle' ? (
                        <Mic className="h-6 w-6" />
                      ) : (
                        <MicOff className="h-6 w-6" />
                      )}
                    </button>

                    <div className="mt-3 flex items-center gap-1.5 text-xs font-bold">
                      <Volume2 className="h-3.5 w-3.5 text-orange-500" />
                      <span>
                        {liveState === 'listening'
                          ? 'Listening (Gemini 4 Live Audio)'
                          : liveState === 'fallback-speech'
                            ? 'Listening (Speech + Hydrogen)'
                            : liveState === 'connecting'
                              ? 'Connecting…'
                              : 'Tap Mic to Speak'}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                      {liveStatusNote}
                    </p>
                  </div>

                  {/* Voice / Text Prompt Input */}
                  <form onSubmit={handleSendLiveText} className="flex gap-2">
                    <input
                      type="text"
                      value={liveInputText}
                      onChange={(e) => setLiveInputText(e.target.value)}
                      placeholder='e.g. "Rafting tomorrow morning for 3 + book it"'
                      className="flex-1 rounded-full border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-orange-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:placeholder:text-slate-500"
                    />
                    <button
                      type="submit"
                      aria-label="Send prompt"
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-900 text-white hover:bg-orange-500 dark:bg-orange-500 cursor-pointer"
                    >
                      <Send className="h-3.5 w-3.5" />
                    </button>
                  </form>

                  {/* Live Transcript & Actions Feed */}
                  {liveLogs.length > 0 && (
                    <div className="space-y-2">
                      {liveLogs.map((log) => (
                        <div
                          key={log.id}
                          className={`rounded-xl px-3 py-2 text-xs ${
                            log.role === 'user'
                              ? 'ml-6 bg-slate-900 text-white dark:bg-slate-800'
                              : log.role === 'action'
                                ? 'border border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-950/50 dark:text-emerald-200'
                                : 'mr-6 border border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200'
                          }`}
                        >
                          {log.text}
                        </div>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <>
                  {/* Gemini 4 Hydrogen Auto-Curator */}
                  <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-slate-900/60">
                    <div>
                      <h3 className="text-xs font-bold text-slate-900 dark:text-white">
                        Detect My Interest &amp; Build Experience
                      </h3>
                      <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                        Gemini 4 Hydrogen reads your browsing signals + preferences to generate an animated view, model gear resources, and pick your best slot.
                      </p>
                    </div>

                    <textarea
                      rows={2}
                      value={goalInput}
                      onChange={(e) => setGoalInput(e.target.value)}
                      placeholder="Optional preference (e.g., high adrenaline jump for 2 this Saturday morning with video)…"
                      className="w-full rounded-xl border border-slate-200 bg-white p-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-orange-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder:text-slate-500"
                    />

                    <button
                      type="button"
                      disabled={hydrogenLoading}
                      onClick={() => runHydrogenRecommend()}
                      className="flex w-full items-center justify-center gap-2 rounded-full bg-slate-900 py-2.5 text-xs font-semibold text-white transition hover:bg-orange-500 disabled:opacity-60 dark:bg-orange-500 dark:hover:bg-orange-400 cursor-pointer"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      {hydrogenLoading
                        ? 'Modeling Resources with Gemini 4 Hydrogen…'
                        : 'Detect Interest & Create Animated View'}
                    </button>

                    {hydrogenStatus && (
                      <div className="text-center text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                        {hydrogenStatus}
                      </div>
                    )}
                  </div>
                </>
              )}

              {/* Shared Auto-Modeled Resource & Preference Card */}
              {plan && chosenActivity && (
                <div className="space-y-3 rounded-2xl border border-orange-200 bg-orange-50/35 p-4 dark:border-orange-500/30 dark:bg-slate-900">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-500 text-white">
                        <ActivityIcon slug={chosenActivity.slug} className="h-4 w-4" />
                      </span>
                      <div>
                        <div className="text-[10px] font-bold uppercase tracking-wider text-orange-600 dark:text-orange-400">
                          {plan.detectedProfile} • {plan.matchScore}% Match
                        </div>
                        <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                          {chosenActivity.title}
                        </h4>
                      </div>
                    </div>
                  </div>

                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {plan.reasoning}
                  </p>

                  {/* Auto-Modeled Resources Breakdown */}
                  <div className="space-y-1.5 rounded-xl border border-slate-200/80 bg-white p-3 text-[11px] dark:border-slate-800 dark:bg-slate-950">
                    <div className="font-bold text-slate-800 dark:text-slate-200">
                      Auto-Modeled Resources
                    </div>
                    {plan.resourceModel.gearKit.map((g) => (
                      <div
                        key={g}
                        className="flex items-start gap-1.5 text-slate-600 dark:text-slate-300"
                      >
                        <PackageCheck className="mt-0.5 h-3 w-3 shrink-0 text-emerald-500" />
                        <span>{g}</span>
                      </div>
                    ))}
                    <div className="mt-1.5 flex items-center justify-between border-t border-slate-100 pt-1.5 text-slate-500 dark:border-slate-800 dark:text-slate-400">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3 w-3 text-orange-500" />
                        {plan.recommendedDateIso} • {plan.recommendedSlotLabel}
                      </span>
                      <span className="font-bold text-slate-900 dark:text-white">
                        ₹{plan.resourceModel.estimatedTotalInr.toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>

                  {/* Direct Execute Buttons */}
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        applyPlanToApp(plan, {
                          navigateIfDifferent: true,
                          animate: true,
                        })
                      }
                      className="inline-flex items-center justify-center gap-1.5 rounded-full border border-slate-200 bg-white py-2 text-xs font-semibold text-slate-800 hover:border-orange-400 dark:border-slate-700 dark:bg-slate-800 dark:text-white cursor-pointer"
                    >
                      <Play className="h-3.5 w-3.5 text-orange-500" />
                      Animate View
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        applyPlanToApp(plan, {
                          navigateIfDifferent: true,
                          animate: true,
                          bookNow: true,
                        })
                      }
                      className="inline-flex items-center justify-center gap-1.5 rounded-full bg-orange-500 py-2 text-xs font-semibold text-white hover:bg-orange-400 cursor-pointer"
                    >
                      <Ticket className="h-3.5 w-3.5" />
                      Book Slot
                    </button>
                  </div>

                  {plan.autoConfirmBooking && (
                    <div className="flex items-center gap-1.5 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Booking applied cleanly in panel!
                    </div>
                  )}
                </div>
              )}
            </div>
          </aside>
        </div>
      )}
    </>
  );
};
