import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Cpu,
  Lightbulb,
  Scissors,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import { UI_TEXT } from '../../data/i18n';
import { getMachineParts, getPartById } from '../../data/machineRegistry';
import { getLocalizedPart } from '../../data/parts';
import { useMotorStore } from '../../store/useMotorStore';

interface ComponentInspectorProps {
  onReplayNarration: () => void;
  onSkipNext: () => void;
  onSkipPrev: () => void;
}

export const ComponentInspector: React.FC<ComponentInspectorProps> = ({
  onReplayNarration,
  onSkipNext,
  onSkipPrev,
}) => {
  const machineType = useMotorStore((s) => s.machineType);
  const language = useMotorStore((s) => s.language);
  const selectedPartId = useMotorStore((s) => s.selectedPartId);
  const cutaway = useMotorStore((s) => s.cutaway);
  const selectPart = useMotorStore((s) => s.selectPart);
  const toggleCutaway = useMotorStore((s) => s.toggleCutaway);

  const t = UI_TEXT[language];
  const parts = getMachineParts(machineType);
  const part = getPartById(selectedPartId);
  const loc = part ? getLocalizedPart(part, language) : null;

  return (
    <AnimatePresence mode="wait">
      {part && loc && (
        <motion.aside
          key={`${part.id}-${language}`}
          initial={{ opacity: 0, x: -24, scale: 0.97 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          exit={{ opacity: 0, x: -20, scale: 0.97 }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="glass-panel pointer-events-auto fixed left-3 top-[82px] z-20 w-[calc(100vw-1.5rem)] max-w-[335px] overflow-hidden rounded-2xl sm:left-6 sm:top-28"
        >
          <div
            className="h-[2px] w-full"
            style={{
              background: `linear-gradient(90deg, transparent, ${part.highlightColor}, transparent)`,
            }}
          />

          <div className="p-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-md border border-[#9f6729]/35 bg-[#9f6729]/12 px-1.5 py-0.5 font-display text-[10px] font-semibold tracking-wider text-[#7c4d1b] dark:border-[#d9ab73]/35 dark:bg-[#d9ab73]/12 dark:text-[#f4d7b0]">
                    {part.code}
                  </span>
                  <span className="font-display text-[10px] font-medium uppercase tracking-[0.14em] text-slate-500 dark:text-zinc-400">
                    {loc.subsystem}
                  </span>
                </div>
                <h2 className="mt-1.5 font-display text-lg font-semibold leading-tight tracking-tight text-slate-900 dark:text-white">
                  {loc.name}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => selectPart(null)}
                title="Close Inspector"
                className="rounded-lg border border-black/10 bg-black/[0.04] p-1.5 text-slate-500 transition hover:bg-black/[0.08] hover:text-slate-900 dark:border-white/10 dark:bg-white/5 dark:text-zinc-400 dark:hover:bg-white/10 dark:hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-black/10 bg-white/50 px-2.5 py-1 text-[11px] font-medium text-slate-800 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-200">
              <Cpu className="h-3 w-3 text-[#9f6729] dark:text-[#d9ab73]" />
              <span>{loc.material}</span>
            </div>

            <p className="mt-2.5 text-xs leading-relaxed text-slate-700 dark:text-zinc-300">
              {loc.role}
            </p>

            <div className="mt-3 grid grid-cols-2 gap-2">
              <div className="rounded-xl border border-black/10 bg-white/40 px-2.5 py-2 dark:border-white/10 dark:bg-white/[0.03]">
                <div className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                  {loc.keySpecLabel}
                </div>
                <div className="mt-0.5 font-display text-xs font-semibold text-[#87531d] dark:text-[#f4d7b0]">
                  {loc.keySpecValue}
                </div>
              </div>
              <div className="rounded-xl border border-black/10 bg-white/40 px-2.5 py-2 dark:border-white/10 dark:bg-white/[0.03]">
                <div className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                  {loc.secondarySpecLabel}
                </div>
                <div className="mt-0.5 font-display text-xs font-semibold text-slate-900 dark:text-zinc-100">
                  {loc.secondarySpecValue}
                </div>
              </div>
            </div>

            <div className="mt-2 flex items-center gap-2 rounded-xl border border-black/5 bg-white/35 px-2.5 py-1.5 text-[11px] text-slate-700 dark:border-white/5 dark:bg-white/[0.025] dark:text-zinc-300">
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#9f6729] dark:text-[#d9ab73]" />
              <span className="truncate">
                <span className="text-slate-500 dark:text-zinc-400">
                  {t.principle}:
                </span>{' '}
                {loc.physicsPrinciple}
              </span>
            </div>

            <div className="mt-2.5 rounded-xl border border-[#9f6729]/25 bg-[#9f6729]/10 p-2.5 dark:border-[#d9ab73]/25 dark:bg-[#d9ab73]/[0.08]">
              <div className="mb-1 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-widest text-[#87531d] dark:text-[#e5be8e]">
                <Lightbulb className="h-3 w-3" />
                <span>{t.intuition}</span>
              </div>
              <p className="text-[11.5px] leading-relaxed text-slate-800 dark:text-zinc-200">
                {loc.intuition}
              </p>
            </div>

            <div className="mt-3 flex items-center justify-between gap-2 border-t border-black/10 pt-2.5 dark:border-white/10">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={onSkipPrev}
                  className="flex items-center gap-1 rounded-lg border border-black/10 bg-white/40 px-2 py-1 text-[11px] text-slate-700 transition hover:bg-white/70 dark:border-white/10 dark:bg-white/5 dark:text-zinc-300 dark:hover:bg-white/10 dark:hover:text-white"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  <span>{t.prev}</span>
                </button>
                <button
                  type="button"
                  onClick={onSkipNext}
                  className="flex items-center gap-1 rounded-lg border border-black/10 bg-white/40 px-2 py-1 text-[11px] text-slate-700 transition hover:bg-white/70 dark:border-white/10 dark:bg-white/5 dark:text-zinc-300 dark:hover:bg-white/10 dark:hover:text-white"
                >
                  <span>{t.next}</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={toggleCutaway}
                  className={`flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-medium transition ${
                    cutaway
                      ? 'border-[#9f6729]/60 bg-[#9f6729]/20 text-[#7c4d1b] dark:border-[#d9ab73]/60 dark:bg-[#d9ab73]/20 dark:text-[#f4d7b0]'
                      : 'border-black/10 bg-white/40 text-slate-700 hover:bg-white/70 dark:border-white/10 dark:bg-white/5 dark:text-zinc-300 dark:hover:text-white'
                  }`}
                >
                  <Scissors className="h-3 w-3" />
                  <span>{t.slice}</span>
                </button>
                <button
                  type="button"
                  onClick={onReplayNarration}
                  className="flex items-center gap-1 rounded-lg bg-[#9f6729] px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-[#b57a37] dark:bg-[#d9ab73] dark:text-[#090a0d] dark:hover:bg-[#e5be8e]"
                >
                  <Volume2 className="h-3 w-3" />
                  <span>{t.explain}</span>
                </button>
              </div>
            </div>
          </div>

          <div className="h-0.5 w-full bg-black/5 dark:bg-white/5">
            <div
              className="h-full bg-[#9f6729] transition-all duration-300 dark:bg-[#d9ab73]"
              style={{ width: `${(part.order / parts.length) * 100}%` }}
            />
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
};
