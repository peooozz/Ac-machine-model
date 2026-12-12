import React, { useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Pause,
  Play,
  RotateCw,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { UI_TEXT } from '../../data/i18n';
import { getMachineParts, getPartById } from '../../data/machineRegistry';
import { getLocalizedPart } from '../../data/parts';
import { NarrationVoice, tokenizeWords } from '../../hooks/narration/types';
import { useMotorStore } from '../../store/useMotorStore';

interface NarrationCaptionsProps {
  voices: NarrationVoice[];
  onTogglePlayPause: () => void;
  onReplay: () => void;
  onSkipNext: () => void;
  onSkipPrev: () => void;
}

export const NarrationCaptions: React.FC<NarrationCaptionsProps> = ({
  voices,
  onTogglePlayPause,
  onReplay,
  onSkipNext,
  onSkipPrev,
}) => {
  const machineType = useMotorStore((s) => s.machineType);
  const language = useMotorStore((s) => s.language);
  const selectedPartId = useMotorStore((s) => s.selectedPartId);
  const tourActive = useMotorStore((s) => s.tourActive);
  const narrationPlaying = useMotorStore((s) => s.narrationPlaying);
  const narrationPaused = useMotorStore((s) => s.narrationPaused);
  const narrationRate = useMotorStore((s) => s.narrationRate);
  const narrationMuted = useMotorStore((s) => s.narrationMuted);
  const selectedVoiceURI = useMotorStore((s) => s.selectedVoiceURI);
  const activeWordIndex = useMotorStore((s) => s.activeWordIndex);

  const setNarrationRate = useMotorStore((s) => s.setNarrationRate);
  const setNarrationMuted = useMotorStore((s) => s.setNarrationMuted);
  const setSelectedVoiceURI = useMotorStore((s) => s.setSelectedVoiceURI);
  const selectPart = useMotorStore((s) => s.selectPart);

  const t = UI_TEXT[language];
  const parts = getMachineParts(machineType);
  const part = getPartById(selectedPartId);
  const loc = part ? getLocalizedPart(part, language) : null;

  const words = useMemo(
    () => (loc ? tokenizeWords(loc.narration) : []),
    [loc]
  );

  return (
    <AnimatePresence>
      {part && loc && (
        <motion.div
          key={`${part.id}-${language}`}
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 18 }}
          transition={{ duration: 0.25 }}
          className="pointer-events-none fixed inset-x-0 bottom-[108px] z-20 flex justify-center px-3 sm:bottom-[84px]"
        >
          <div className="glass-panel pointer-events-auto w-full max-w-2xl rounded-2xl p-3 sm:p-4">
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: part.highlightColor }}
                />
                <span className="font-display text-xs font-semibold uppercase tracking-wider text-[#9f6729] dark:text-[#e5be8e]">
                  {tourActive
                    ? `${t.tourLabel} • ${part.order} / ${parts.length}`
                    : `${t.partLabel} ${part.order} ${t.ofLabel} ${parts.length}`}
                </span>
                <span className="text-xs font-medium text-slate-900 dark:text-white">
                  — {loc.name}
                </span>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={onSkipPrev}
                  title={t.prev}
                  className="rounded-lg p-1.5 text-slate-600 transition hover:bg-black/[0.06] hover:text-slate-950 dark:text-zinc-300 dark:hover:bg-white/10 dark:hover:text-white"
                >
                  <SkipBack className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={onTogglePlayPause}
                  className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#9f6729] text-white transition hover:bg-[#b57a37] dark:bg-[#d9ab73] dark:text-[#090a0d] dark:hover:bg-[#e5be8e]"
                >
                  {narrationPlaying && !narrationPaused ? (
                    <Pause className="h-3.5 w-3.5" />
                  ) : (
                    <Play className="h-3.5 w-3.5 translate-x-[0.5px]" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={onSkipNext}
                  title={t.next}
                  className="rounded-lg p-1.5 text-slate-600 transition hover:bg-black/[0.06] hover:text-slate-950 dark:text-zinc-300 dark:hover:bg-white/10 dark:hover:text-white"
                >
                  <SkipForward className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={onReplay}
                  title={t.explain}
                  className="rounded-lg p-1.5 text-slate-600 transition hover:bg-black/[0.06] hover:text-slate-950 dark:text-zinc-300 dark:hover:bg-white/10 dark:hover:text-white"
                >
                  <RotateCw className="h-3.5 w-3.5" />
                </button>

                <select
                  aria-label="Narration speed"
                  value={narrationRate}
                  onChange={(e) => setNarrationRate(Number(e.target.value))}
                  className="ml-1 rounded-lg border border-black/10 bg-white/75 px-1.5 py-1 font-display text-[11px] text-slate-800 outline-none focus:border-[#9f6729] dark:border-white/10 dark:bg-[#12141a] dark:text-zinc-200 dark:focus:border-[#d9ab73]"
                >
                  {[0.85, 1.0, 1.15, 1.35].map((r) => (
                    <option key={r} value={r}>
                      {r}x
                    </option>
                  ))}
                </select>

                {voices.length > 0 && (
                  <select
                    aria-label="Narration voice"
                    value={selectedVoiceURI ?? ''}
                    onChange={(e) => setSelectedVoiceURI(e.target.value || null)}
                    className="hidden max-w-[175px] truncate rounded-lg border border-black/10 bg-white/75 px-1.5 py-1 text-[11px] text-slate-800 outline-none focus:border-[#9f6729] dark:border-white/10 dark:bg-[#12141a] dark:text-zinc-200 dark:focus:border-[#d9ab73] sm:block"
                  >
                    {voices.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.name.replace(/Microsoft |Google /i, '')}
                      </option>
                    ))}
                  </select>
                )}

                <button
                  type="button"
                  onClick={() => setNarrationMuted(!narrationMuted)}
                  className="rounded-lg p-1.5 text-slate-600 transition hover:bg-black/[0.06] hover:text-slate-950 dark:text-zinc-300 dark:hover:bg-white/10 dark:hover:text-white"
                >
                  {narrationMuted ? (
                    <VolumeX className="h-3.5 w-3.5 text-rose-500 dark:text-rose-400" />
                  ) : (
                    <Volume2 className="h-3.5 w-3.5" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => selectPart(null)}
                  className="rounded-lg p-1.5 text-slate-500 transition hover:bg-black/[0.06] hover:text-slate-950 dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-white"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <p className="custom-scroll max-h-[84px] overflow-y-auto text-xs leading-relaxed text-slate-500 dark:text-zinc-400 sm:max-h-none sm:text-[13px]">
              {words.map((token) => {
                const isCurrent = token.index === activeWordIndex;
                const isSpoken =
                  activeWordIndex >= 0 && token.index < activeWordIndex;
                return (
                  <span
                    key={token.index}
                    className={`transition-colors duration-100 ${isCurrent
                      ? 'rounded bg-[#9f6729]/20 px-1 font-medium text-slate-950 dark:bg-[#d9ab73]/25 dark:text-[#f9e5c8]'
                      : isSpoken
                        ? 'text-slate-900 dark:text-zinc-100'
                        : 'text-slate-500 dark:text-zinc-400'
                      }`}
                  >
                    {token.word}{' '}
                  </span>
                );
              })}
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
