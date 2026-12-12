export interface NarrationVoice {
  id: string;
  name: string;
  lang: string;
  localService: boolean;
}

export interface SpeakOptions {
  rate: number;
  voiceId: string | null;
  muted: boolean;
  language?: 'en' | 'hi';
  /** Optional part ID for pre-recorded MP3 or cached clip lookup */
  clipId?: string;
}

export interface SpeakCallbacks {
  onStart?: () => void;
  onWordIndex?: (wordIndex: number) => void;
  onEnd?: () => void;
  onError?: (err: Error) => void;
}

export interface NarrationProvider {
  readonly id: string;
  isSupported(): boolean;
  getVoices(): NarrationVoice[];
  onVoicesChanged?(callback: () => void): () => void;
  speak(text: string, options: SpeakOptions, callbacks: SpeakCallbacks): void;
  pause(): void;
  resume(): void;
  stop(): void;
}

export interface WordToken {
  word: string;
  start: number;
  end: number;
  index: number;
}

export function tokenizeWords(text: string): WordToken[] {
  const tokens: WordToken[] = [];
  const regex = /\S+/g;
  let match: RegExpExecArray | null;
  let idx = 0;
  while ((match = regex.exec(text)) !== null) {
    tokens.push({
      word: match[0],
      start: match.index,
      end: match.index + match[0].length,
      index: idx++,
    });
  }
  return tokens;
}
