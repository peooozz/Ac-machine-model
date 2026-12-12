import {
  NarrationProvider,
  NarrationVoice,
  SpeakCallbacks,
  SpeakOptions,
  tokenizeWords,
} from './types';

/**
 * Default NarrationProvider backed by browser Web Speech API (`window.speechSynthesis`).
 * Supports explicit `en-IN` Indian English presets (`webspeech:en-IN-female` / `webspeech:en-IN-male`),
 * native `onboundary` word events, and a weighted word-timing fallback.
 */
export class WebSpeechProvider implements NarrationProvider {
  readonly id = 'web-speech';

  private fallbackTimer: number | null = null;
  private startDelayTimer: number | null = null;
  private activeSessionId = 0;
  private paused = false;
  private isSpeakingFallback = false;
  private fallbackWords: { durationMs: number }[] = [];
  private fallbackWordIndex = 0;
  private fallbackWordElapsedMs = 0;
  private lastTickTime = 0;
  private activeCallbacks: SpeakCallbacks | null = null;

  isSupported(): boolean {
    return typeof window !== 'undefined' && 'speechSynthesis' in window;
  }

  getVoices(): NarrationVoice[] {
    if (!this.isSupported()) return [];
    const list = window.speechSynthesis
      .getVoices()
      .filter((v) => {
        const l = v.lang.toLowerCase();
        return l.startsWith('en') || l.startsWith('hi');
      });

    // Surface Indian English (`en-IN`) & Hindi (`hi-IN`) voices first
    const sorted = [...list].sort((a, b) => {
      const score = (v: SpeechSynthesisVoice) => {
        const l = v.lang.toLowerCase();
        if (l === 'hi-in') return 0;
        if (l === 'en-in') return 1;
        return 2;
      };
      return score(a) - score(b);
    });

    return sorted.map((v) => ({
      id: v.voiceURI,
      name:
        v.lang.toLowerCase() === 'en-in'
          ? `${v.name} (Indian)`
          : v.name,
      lang: v.lang,
      localService: v.localService,
    }));
  }

  onVoicesChanged(callback: () => void): () => void {
    if (!this.isSupported()) return () => {};
    const handler = () => callback();
    window.speechSynthesis.addEventListener('voiceschanged', handler);
    return () => {
      window.speechSynthesis.removeEventListener('voiceschanged', handler);
    };
  }

  private resolveVoice(
    voiceId: string | null,
    language: 'en' | 'hi' = 'en'
  ): {
    voice?: SpeechSynthesisVoice;
    lang?: string;
  } {
    const voices = window.speechSynthesis.getVoices();

    if (language === 'hi') {
      const hindiVoices = voices.filter(
        (v) =>
          v.lang.toLowerCase().startsWith('hi') ||
          /hindi|madhur|swara|hemant|kalpana/i.test(v.name)
      );
      if (hindiVoices.length > 0) {
        return { voice: hindiVoices[0], lang: 'hi-IN' };
      }
      return { lang: 'hi-IN' };
    }

    const indianVoices = voices.filter(
      (v) =>
        v.lang.toLowerCase() === 'en-in' ||
        /india|neerja|prabhat|heera|ravi|rishi|veena|lekha/i.test(v.name)
    );

    if (voiceId === 'webspeech:en-in-female') {
      const female =
        indianVoices.find((v) =>
          /neerja|heera|veena|lekha|female|woman|google/i.test(v.name)
        ) ?? indianVoices[0];
      return { voice: female, lang: 'en-IN' };
    }

    if (voiceId === 'webspeech:en-in-male') {
      const male =
        indianVoices.find((v) =>
          /prabhat|ravi|rishi|male|man/i.test(v.name)
        ) ?? indianVoices[0];
      return { voice: male, lang: 'en-IN' };
    }

    if (voiceId) {
      const direct = voices.find((v) => v.voiceURI === voiceId);
      if (direct) return { voice: direct, lang: direct.lang };
    }

    return {};
  }

  speak(text: string, options: SpeakOptions, callbacks: SpeakCallbacks): void {
    this.stop();

    const sessionId = ++this.activeSessionId;
    this.paused = false;
    this.activeCallbacks = callbacks;

    const tokens = tokenizeWords(text);
    if (tokens.length === 0) {
      callbacks.onEnd?.();
      return;
    }

    const useSilentTimer = options.muted || !this.isSupported();
    const rate = Math.max(0.5, Math.min(2.0, options.rate || 1));

    this.fallbackWords = tokens.map((t) => {
      const lenFactor = 0.65 + Math.min(t.word.length, 12) * 0.065;
      const pauseBonus = /[.!?]$/.test(t.word)
        ? 240
        : /[,;:—]$/.test(t.word)
          ? 120
          : 0;
      return { durationMs: (335 * lenFactor + pauseBonus) / rate };
    });

    if (useSilentTimer) {
      callbacks.onStart?.();
      this.startFallbackRunner(sessionId, true);
      return;
    }

    this.startDelayTimer = window.setTimeout(() => {
      if (sessionId !== this.activeSessionId) return;

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = rate;
      utterance.pitch = 1.0;
      utterance.volume = 1.0;

      const resolved = this.resolveVoice(options.voiceId, options.language ?? 'en');
      if (resolved.voice) utterance.voice = resolved.voice;
      if (resolved.lang) utterance.lang = resolved.lang;

      let boundaryReceived = false;

      utterance.onstart = () => {
        if (sessionId !== this.activeSessionId) return;
        callbacks.onStart?.();
        this.startFallbackRunner(sessionId, false);
      };

      utterance.onboundary = (event: SpeechSynthesisEvent) => {
        if (sessionId !== this.activeSessionId) return;
        if (event.name === 'word' || typeof event.charIndex === 'number') {
          if (!boundaryReceived) {
            boundaryReceived = true;
            this.clearFallbackTimer();
          }
          const idx = this.findWordIndexAtChar(tokens, event.charIndex);
          if (idx >= 0) {
            callbacks.onWordIndex?.(idx);
          }
        }
      };

      utterance.onend = () => {
        if (sessionId !== this.activeSessionId) return;
        this.clearFallbackTimer();
        callbacks.onWordIndex?.(tokens.length - 1);
        callbacks.onEnd?.();
      };

      utterance.onerror = (event: SpeechSynthesisErrorEvent) => {
        if (sessionId !== this.activeSessionId) return;
        if (event.error === 'interrupted' || event.error === 'canceled') {
          return;
        }
        this.clearFallbackTimer();
        this.startFallbackRunner(sessionId, true);
      };

      try {
        window.speechSynthesis.speak(utterance);
      } catch (err) {
        callbacks.onError?.(err instanceof Error ? err : new Error(String(err)));
        this.startFallbackRunner(sessionId, true);
      }
    }, 35);
  }

  pause(): void {
    this.paused = true;
    if (this.isSupported() && window.speechSynthesis.speaking) {
      window.speechSynthesis.pause();
    }
  }

  resume(): void {
    this.paused = false;
    this.lastTickTime = performance.now();
    if (this.isSupported() && window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
    }
  }

  stop(): void {
    this.activeSessionId++;
    this.paused = false;
    this.isSpeakingFallback = false;
    this.activeCallbacks = null;
    if (this.startDelayTimer !== null) {
      clearTimeout(this.startDelayTimer);
      this.startDelayTimer = null;
    }
    this.clearFallbackTimer();
    if (this.isSupported()) {
      window.speechSynthesis.cancel();
    }
  }

  private findWordIndexAtChar(
    tokens: { start: number; end: number; index: number }[],
    charIndex: number
  ): number {
    for (let i = 0; i < tokens.length; i++) {
      if (charIndex >= tokens[i].start && charIndex <= tokens[i].end) {
        return tokens[i].index;
      }
      if (charIndex < tokens[i].start) {
        return Math.max(0, tokens[i].index - 1);
      }
    }
    return tokens.length - 1;
  }

  private startFallbackRunner(sessionId: number, driveCompletion: boolean): void {
    this.clearFallbackTimer();
    this.isSpeakingFallback = true;
    this.fallbackWordIndex = 0;
    this.fallbackWordElapsedMs = 0;
    this.lastTickTime = performance.now();
    this.activeCallbacks?.onWordIndex?.(0);

    this.fallbackTimer = window.setInterval(() => {
      if (sessionId !== this.activeSessionId || !this.isSpeakingFallback) {
        this.clearFallbackTimer();
        return;
      }
      const now = performance.now();
      const dt = now - this.lastTickTime;
      this.lastTickTime = now;

      if (this.paused) return;

      this.fallbackWordElapsedMs += dt;
      const currentTarget =
        this.fallbackWords[this.fallbackWordIndex]?.durationMs ?? 350;

      if (this.fallbackWordElapsedMs >= currentTarget) {
        this.fallbackWordElapsedMs -= currentTarget;
        this.fallbackWordIndex++;

        if (this.fallbackWordIndex >= this.fallbackWords.length) {
          this.clearFallbackTimer();
          if (driveCompletion) {
            this.activeCallbacks?.onEnd?.();
          }
          return;
        }
        this.activeCallbacks?.onWordIndex?.(this.fallbackWordIndex);
      }
    }, 45);
  }

  private clearFallbackTimer(): void {
    this.isSpeakingFallback = false;
    if (this.fallbackTimer !== null) {
      clearInterval(this.fallbackTimer);
      this.fallbackTimer = null;
    }
  }
}
