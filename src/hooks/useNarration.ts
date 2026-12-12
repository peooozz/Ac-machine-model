import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getLocalizedPart } from '../data/parts';
import { getMachineParts, getPartById } from '../data/machineRegistry';
import { useMotorStore } from '../store/useMotorStore';
import { ElevenLabsProvider } from './narration/elevenLabsProvider';
import { NarrationProvider, NarrationVoice } from './narration/types';

const elevenLabsKey = import.meta.env.VITE_ELEVENLABS_API_KEY as string | undefined;
const defaultProvider: NarrationProvider = new ElevenLabsProvider(elevenLabsKey ?? '');

/**
 * Orchestrates part narration playback, bilingual (EN/HI) switching, voice selection,
 * speed control, mute fallback, word highlighting, and Guided Tour auto-advance.
 */
export function useNarration(provider: NarrationProvider = defaultProvider) {
  const [voices, setVoices] = useState<NarrationVoice[]>(() =>
    provider.getVoices()
  );

  const page = useMotorStore((s) => s.page);
  const machineType = useMotorStore((s) => s.machineType);
  const language = useMotorStore((s) => s.language);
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
      const part = getPartById(partId);
      if (!part) return;

      clearTourTimer();
      const state = useMotorStore.getState();
      const localized = getLocalizedPart(part, state.language);

      provider.speak(
        localized.narration,
        {
          rate: state.narrationRate,
          voiceId: state.selectedVoiceURI,
          muted: state.narrationMuted,
          language: state.language,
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

  // Stop speech when returning to home or clearing selection; narrate when selecting a part
  useEffect(() => {
    if (page !== 'viewer' || !selectedPartId) {
      clearTourTimer();
      provider.stop();
      setNarrationState(false, false);
      setActiveWordIndex(-1);
      return;
    }

    speakPart(selectedPartId);
    return () => clearTourTimer();
  }, [
    page,
    selectedPartId,
    tourActive,
    speakPart,
    provider,
    clearTourTimer,
    setNarrationState,
    setActiveWordIndex,
  ]);

  // Restart speech immediately if rate, voice, language, or mute changes while active
  const prevSettingsRef = useRef({
    narrationRate,
    selectedVoiceURI,
    narrationMuted,
    language,
  });
  useEffect(() => {
    const prev = prevSettingsRef.current;
    const changed =
      prev.narrationRate !== narrationRate ||
      prev.selectedVoiceURI !== selectedVoiceURI ||
      prev.narrationMuted !== narrationMuted ||
      prev.language !== language;
    prevSettingsRef.current = {
      narrationRate,
      selectedVoiceURI,
      narrationMuted,
      language,
    };

    if (changed && page === 'viewer' && selectedPartId && (narrationPlaying || tourActive)) {
      speakPart(selectedPartId);
    }
  }, [
    page,
    narrationRate,
    selectedVoiceURI,
    narrationMuted,
    language,
    selectedPartId,
    narrationPlaying,
    tourActive,
    speakPart,
  ]);

  useEffect(() => {
    return () => {
      clearTourTimer();
      provider.stop();
    };
  }, [clearTourTimer, provider]);

  const togglePlayPause = useCallback(() => {
    const parts = getMachineParts(machineType);
    if (!selectedPartId) {
      useMotorStore.getState().selectPart(parts[0].id);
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
    machineType,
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
    const state = useMotorStore.getState();
    const parts = getMachineParts(state.machineType);
    const idx = parts.findIndex((p) => p.id === state.selectedPartId);
    const nextIdx = idx < 0 ? 0 : (idx + 1) % parts.length;
    state.selectPart(parts[nextIdx].id);
  }, [clearTourTimer, provider]);

  const skipPrev = useCallback(() => {
    clearTourTimer();
    provider.stop();
    const state = useMotorStore.getState();
    const parts = getMachineParts(state.machineType);
    const idx = parts.findIndex((p) => p.id === state.selectedPartId);
    const prevIdx = idx <= 0 ? parts.length - 1 : idx - 1;
    state.selectPart(parts[prevIdx].id);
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
