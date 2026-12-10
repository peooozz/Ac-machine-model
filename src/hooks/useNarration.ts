import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MOTOR_PARTS, PARTS_BY_ID } from '../data/parts';
import { useMotorStore } from '../store/useMotorStore';
import { NarrationProvider, NarrationVoice } from './narration/types';
import { ElevenLabsProvider } from './narration/elevenLabsProvider';

const elevenLabsKey = import.meta.env.VITE_ELEVENLABS_API_KEY as string | undefined;
// Always expose ElevenLabsProvider wrapper (falls back cleanly to WebSpeech + Indian EN-IN when no key is set)
const defaultProvider: NarrationProvider = new ElevenLabsProvider(elevenLabsKey ?? '');

/**
 * Orchestrates part narration playback, voice selection, speed control,
 * mute fallback, word highlighting, and Guided Tour auto-advance.
 * Accepts an optional NarrationProvider (e.g. ElevenLabs / MP3 audio later).
 */
export function useNarration(provider: NarrationProvider = defaultProvider) {
  const [voices, setVoices] = useState<NarrationVoice[]>(() =>
    provider.getVoices()
  );

  const selectedPartId = useMotorStore((s) => s.selectedPartId);
  const tourActive = useMotorStore((s) => s.tourActive);
  const narrationMuted = useMotorStore((s) => s.narrationMuted);
  const narrationRate = useMotorStore((s) => s.narrationRate);
  const selectedVoiceURI = useMotorStore((s) => s.selectedVoiceURI);
  const narrationPlaying = useMotorStore((s) => s.narrationPlaying);
  const narrationPaused = useMotorStore((s) => s.narrationPaused);

  const setNarrationState = useMotorStore((s) => s.setNarrationState);
  const setActiveWordIndex = useMotorStore((s) => s.setActiveWordIndex);
  const nextTourPart = useMotorStore((s) => s.nextTourPart);

  const tourAdvanceTimer = useRef<number | null>(null);

  const clearTourTimer = useCallback(() => {
    if (tourAdvanceTimer.current !== null) {
      clearTimeout(tourAdvanceTimer.current);
      tourAdvanceTimer.current = null;
    }
  }, []);

  // Sync available OS voices + pick a crisp default English voice
  useEffect(() => {
    const syncVoices = () => {
      const list = provider.getVoices();
      setVoices(list);
      const current = useMotorStore.getState().selectedVoiceURI;
      if (!current && list.length > 0) {
        const preferred =
          list.find((v) =>
            /daniel|george|alice|natural|neural|google|aria|guy|samantha/i.test(v.name)
          ) ?? list[0];
        useMotorStore.getState().setSelectedVoiceURI(preferred.id);
      }
    };

    syncVoices();
    const unsub = provider.onVoicesChanged?.(syncVoices);
    return () => unsub?.();
  }, [provider]);

  const speakPart = useCallback(
    (partId: string) => {
      const part = PARTS_BY_ID[partId];
      if (!part) return;

      clearTourTimer();
      const state = useMotorStore.getState();

      provider.speak(
        part.narration,
        {
          rate: state.narrationRate,
          voiceId: state.selectedVoiceURI,
          muted: state.narrationMuted,
          clipId: part.id,
        },
        {
          onStart: () => {
            useMotorStore.getState().setNarrationState(true, false);
            useMotorStore.getState().setActiveWordIndex(0);
          },
          onWordIndex: (idx) => {
            useMotorStore.getState().setActiveWordIndex(idx);
          },
          onEnd: () => {
            useMotorStore.getState().setNarrationState(false, false);
            // Auto-advance during Guided Tour after a short breathing pause
            if (useMotorStore.getState().tourActive) {
              clearTourTimer();
              tourAdvanceTimer.current = window.setTimeout(() => {
                if (useMotorStore.getState().tourActive) {
                  nextTourPart();
                }
              }, 950);
            }
          },
        }
      );
    },
    [clearTourTimer, nextTourPart, provider]
  );

  // Automatically narrate whenever selected part changes during Guided Tour,
  // or stop cleanly when selection is cleared.
  useEffect(() => {
    if (!selectedPartId) {
      clearTourTimer();
      provider.stop();
      setNarrationState(false, false);
      setActiveWordIndex(-1);
      return;
    }

    if (tourActive) {
      speakPart(selectedPartId);
    } else {
      // If clicking a part directly outside tour, stop previous narration unless replay clicked,
      // OR auto-narrate if not muted! Wait: auto-narrating on part click feels super responsive!
      speakPart(selectedPartId);
    }

    return () => {
      clearTourTimer();
    };
  }, [
    selectedPartId,
    tourActive,
    speakPart,
    provider,
    clearTourTimer,
    setNarrationState,
    setActiveWordIndex,
  ]);

  // Restart speech immediately if rate, voice, or mute toggles while speaking
  const prevSettingsRef = useRef({ narrationRate, selectedVoiceURI, narrationMuted });
  useEffect(() => {
    const prev = prevSettingsRef.current;
    const changed =
      prev.narrationRate !== narrationRate ||
      prev.selectedVoiceURI !== selectedVoiceURI ||
      prev.narrationMuted !== narrationMuted;
    prevSettingsRef.current = { narrationRate, selectedVoiceURI, narrationMuted };

    if (changed && selectedPartId && (narrationPlaying || tourActive)) {
      speakPart(selectedPartId);
    }
  }, [
    narrationRate,
    selectedVoiceURI,
    narrationMuted,
    selectedPartId,
    narrationPlaying,
    tourActive,
    speakPart,
  ]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      clearTourTimer();
      provider.stop();
    };
  }, [clearTourTimer, provider]);

  const togglePlayPause = useCallback(() => {
    if (!selectedPartId) {
      useMotorStore.getState().selectPart(MOTOR_PARTS[0].id);
      return;
    }
    if (narrationPlaying && !narrationPaused) {
      provider.pause();
      clearTourTimer();
      setNarrationState(true, true);
    } else if (narrationPlaying && narrationPaused) {
      provider.resume();
      setNarrationState(true, false);
    } else {
      speakPart(selectedPartId);
    }
  }, [
    selectedPartId,
    narrationPlaying,
    narrationPaused,
    provider,
    clearTourTimer,
    setNarrationState,
    speakPart,
  ]);

  const replay = useCallback(() => {
    if (!selectedPartId) return;
    speakPart(selectedPartId);
  }, [selectedPartId, speakPart]);

  const skipNext = useCallback(() => {
    clearTourTimer();
    provider.stop();
    const currentId = useMotorStore.getState().selectedPartId;
    const idx = MOTOR_PARTS.findIndex((p) => p.id === currentId);
    const nextIdx = idx < 0 ? 0 : (idx + 1) % MOTOR_PARTS.length;
    useMotorStore.getState().selectPart(MOTOR_PARTS[nextIdx].id);
  }, [clearTourTimer, provider]);

  const skipPrev = useCallback(() => {
    clearTourTimer();
    provider.stop();
    const currentId = useMotorStore.getState().selectedPartId;
    const idx = MOTOR_PARTS.findIndex((p) => p.id === currentId);
    const prevIdx =
      idx <= 0 ? MOTOR_PARTS.length - 1 : idx - 1;
    useMotorStore.getState().selectPart(MOTOR_PARTS[prevIdx].id);
  }, [clearTourTimer, provider]);

  return useMemo(
    () => ({
      voices,
      isSpeechSupported: provider.isSupported(),
      togglePlayPause,
      replay,
      skipNext,
      skipPrev,
      speakPart,
    }),
    [voices, provider, togglePlayPause, replay, skipNext, skipPrev, speakPart]
  );
}
