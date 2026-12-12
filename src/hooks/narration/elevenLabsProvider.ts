import {
  NarrationProvider,
  NarrationVoice,
  SpeakCallbacks,
  SpeakOptions,
  tokenizeWords,
} from './types';
import { WebSpeechProvider } from './webSpeechProvider';

interface CachedClip {
  audioUrl: string;
  wordStartTimesSec: number[];
}

const ELEVENLABS_VOICES: NarrationVoice[] = [
  {
    id: 'onwK4e9ZLuTAKqWW03F9',
    name: 'Daniel — Broadcaster (EN-UK)',
    lang: 'en-GB',
    localService: false,
  },
  {
    id: 'JBFqnCBsd6RMkjVDRZzb',
    name: 'George — Storyteller (EN-UK)',
    lang: 'en-GB',
    localService: false,
  },
  {
    id: 'Xb7hH8MSUJpSbSDYk0k2',
    name: 'Alice — Educator (EN-UK)',
    lang: 'en-GB',
    localService: false,
  },
  {
    id: 'XrExE9yKIg1WjnnlVkGX',
    name: 'Matilda — Technical (EN-US)',
    lang: 'en-US',
    localService: false,
  },
  {
    id: 'cjVigY5qzO86Huf0OWal',
    name: 'Eric — Smooth Studio (EN-US)',
    lang: 'en-US',
    localService: false,
  },
  {
    id: 'nPczCjzI2devNBz1zQrb',
    name: 'Brian — Deep Studio (EN-US)',
    lang: 'en-US',
    localService: false,
  },
  {
    id: 'ch9J8IB6HKlEHQaWQFdk',
    name: 'Surabhi — Indian Female (Pro / EN-IN)',
    lang: 'en-IN',
    localService: false,
  },
  {
    id: 'webspeech:en-in-female',
    name: 'Ananya — Indian English (EN-IN)',
    lang: 'en-IN',
    localService: true,
  },
  {
    id: 'webspeech:en-in-male',
    name: 'Aarav — Indian English (EN-IN)',
    lang: 'en-IN',
    localService: true,
  },
];

interface AlignmentData {
  characters: string[];
  character_start_times_seconds: number[];
}

interface ElevenLabsTimestampResponse {
  audio_base64: string;
  alignment?: AlignmentData;
}

function base64ToBlobUrl(base64: string): string {
  const binary = atob(base64);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const blob = new Blob([bytes], { type: 'audio/mpeg' });
  return URL.createObjectURL(blob);
}

/**
 * Hybrid realistic voice NarrationProvider:
 * - Uses ElevenLabs `/with-timestamps` neural voices with exact word-level sync & memory cache.
 * - Includes Indian English (`en-IN`) neural/browser options (`Surabhi`, `Ananya`, `Aarav`),
 *   automatically handing off to `en-IN` Web Speech if a custom ElevenLabs voice requires a paid tier (402).
 */
export class ElevenLabsProvider implements NarrationProvider {
  readonly id = 'elevenlabs';

  private readonly apiKey: string;
  private readonly fallback = new WebSpeechProvider();
  private readonly cache = new Map<string, CachedClip>();
  private readonly unavailableVoiceIds = new Set<string>();
  private activeAbort: AbortController | null = null;
  private activeAudio: HTMLAudioElement | null = null;
  private syncRafId: number | null = null;
  private activeSessionId = 0;
  private usingFallback = false;

  constructor(apiKey: string) {
    this.apiKey = apiKey.trim();
  }

  isSupported(): boolean {
    return this.apiKey.length > 0 && typeof window !== 'undefined';
  }

  getVoices(): NarrationVoice[] {
    if (!this.isSupported()) {
      const wsVoices = this.fallback.getVoices();
      return [
        {
          id: 'webspeech:en-in-female',
          name: 'Ananya — Indian English (EN-IN)',
          lang: 'en-IN',
          localService: true,
        },
        {
          id: 'webspeech:en-in-male',
          name: 'Aarav — Indian English (EN-IN)',
          lang: 'en-IN',
          localService: true,
        },
        ...wsVoices,
      ];
    }
    return ELEVENLABS_VOICES;
  }

  onVoicesChanged(callback: () => void): () => void {
    return this.fallback.onVoicesChanged(callback);
  }

  speak(text: string, options: SpeakOptions, callbacks: SpeakCallbacks): void {
    this.stop();

    const sessionId = ++this.activeSessionId;
    const tokens = tokenizeWords(text);
    if (tokens.length === 0) {
      callbacks.onEnd?.();
      return;
    }

    // Route muted, missing-key, explicit browser en-IN, or tier-blocked voices directly to WebSpeech
    const isBrowserVoice = options.voiceId?.startsWith('webspeech:') ?? false;
    const isUnavailable =
      options.voiceId ? this.unavailableVoiceIds.has(options.voiceId) : false;

    if (options.muted || !this.isSupported() || isBrowserVoice || isUnavailable) {
      this.usingFallback = true;
      const mappedVoice =
        isUnavailable && options.voiceId === 'ch9J8IB6HKlEHQaWQFdk'
          ? 'webspeech:en-in-female'
          : options.voiceId;
      this.fallback.speak(text, { ...options, voiceId: mappedVoice }, callbacks);
      return;
    }

    const voiceId =
      ELEVENLABS_VOICES.some((v) => v.id === options.voiceId) && options.voiceId
        ? options.voiceId
        : ELEVENLABS_VOICES[0].id;

    const cacheKey = `${options.language ?? 'en'}:${voiceId}:${options.clipId ?? text}`;
    const cached = this.cache.get(cacheKey);
    if (cached) {
      this.playClip(cached, options.rate, sessionId, callbacks);
      return;
    }

    const controller = new AbortController();
    this.activeAbort = controller;

    fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}/with-timestamps`,
      {
        method: 'POST',
        headers: {
          'xi-api-key': this.apiKey,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text,
          model_id: 'eleven_flash_v2_5',
          voice_settings: {
            stability: 0.45,
            similarity_boost: 0.78,
            style: 0.28,
            use_speaker_boost: true,
          },
        }),
        signal: controller.signal,
      }
    )
      .then(async (res) => {
        if (!res.ok) {
          if (res.status === 402 || res.status === 400 || res.status === 404) {
            this.unavailableVoiceIds.add(voiceId);
          }
          throw new Error(`ElevenLabs HTTP ${res.status}`);
        }
        return (await res.json()) as ElevenLabsTimestampResponse;
      })
      .then((payload) => {
        if (sessionId !== this.activeSessionId) return;
        const audioUrl = base64ToBlobUrl(payload.audio_base64);
        const charStarts = payload.alignment?.character_start_times_seconds ?? [];
        const wordStartTimesSec = tokens.map((tok, i) => {
          const t = charStarts[tok.start];
          if (typeof t === 'number') return t;
          return i * 0.35;
        });

        const clip: CachedClip = { audioUrl, wordStartTimesSec };
        this.cache.set(cacheKey, clip);
        this.playClip(clip, options.rate, sessionId, callbacks);
      })
      .catch((err) => {
        if (sessionId !== this.activeSessionId) return;
        if (err instanceof DOMException && err.name === 'AbortError') return;
        this.usingFallback = true;
        const fallbackVoice =
          voiceId === 'ch9J8IB6HKlEHQaWQFdk'
            ? 'webspeech:en-in-female'
            : options.voiceId;
        this.fallback.speak(
          text,
          { ...options, voiceId: fallbackVoice },
          callbacks
        );
      });
  }

  pause(): void {
    if (this.usingFallback) {
      this.fallback.pause();
      return;
    }
    if (this.activeAudio && !this.activeAudio.paused) {
      this.activeAudio.pause();
    }
  }

  resume(): void {
    if (this.usingFallback) {
      this.fallback.resume();
      return;
    }
    if (this.activeAudio && this.activeAudio.paused) {
      this.activeAudio.play().catch(() => {});
    }
  }

  stop(): void {
    this.activeSessionId++;
    this.usingFallback = false;
    if (this.activeAbort) {
      this.activeAbort.abort();
      this.activeAbort = null;
    }
    if (this.syncRafId !== null) {
      cancelAnimationFrame(this.syncRafId);
      this.syncRafId = null;
    }
    if (this.activeAudio) {
      this.activeAudio.pause();
      this.activeAudio.src = '';
      this.activeAudio = null;
    }
    this.fallback.stop();
  }

  private playClip(
    clip: CachedClip,
    rate: number,
    sessionId: number,
    callbacks: SpeakCallbacks
  ): void {
    const audio = new Audio(clip.audioUrl);
    audio.playbackRate = Math.max(0.5, Math.min(2.0, rate || 1));
    this.activeAudio = audio;

    let lastWordIdx = -1;

    const syncWords = () => {
      if (sessionId !== this.activeSessionId || this.activeAudio !== audio) return;
      const nowSec = audio.currentTime;
      const starts = clip.wordStartTimesSec;
      let idx = 0;
      for (let i = 0; i < starts.length; i++) {
        if (starts[i] <= nowSec + 0.04) idx = i;
        else break;
      }
      if (idx !== lastWordIdx) {
        lastWordIdx = idx;
        callbacks.onWordIndex?.(idx);
      }
      if (!audio.ended) {
        this.syncRafId = requestAnimationFrame(syncWords);
      }
    };

    audio.onplay = () => {
      if (sessionId !== this.activeSessionId) return;
      callbacks.onStart?.();
      this.syncRafId = requestAnimationFrame(syncWords);
    };

    audio.onended = () => {
      if (sessionId !== this.activeSessionId) return;
      if (this.syncRafId !== null) {
        cancelAnimationFrame(this.syncRafId);
        this.syncRafId = null;
      }
      callbacks.onWordIndex?.(clip.wordStartTimesSec.length - 1);
      callbacks.onEnd?.();
    };

    audio.onerror = () => {
      if (sessionId !== this.activeSessionId) return;
      callbacks.onEnd?.();
    };

    audio.play().catch((err) => {
      if (sessionId !== this.activeSessionId) return;
      callbacks.onError?.(err instanceof Error ? err : new Error(String(err)));
      this.usingFallback = true;
      this.fallback.speak(
        clip.wordStartTimesSec.map((_, i) => `w${i}`).join(' '),
        { rate, voiceId: null, muted: true },
        { onEnd: callbacks.onEnd }
      );
    });
  }
}
