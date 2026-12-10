import React from 'react';
import { motion } from 'framer-motion';
import { Activity, Box, Layers } from 'lucide-react';
import { MotorMode, useMotorStore } from '../../store/useMotorStore';

const MODES: { id: MotorMode; label: string; icon: React.ReactNode }[] = [
  { id: 'ASSEMBLED', label: 'Assembled', icon: <Box className="h-3.5 w-3.5" /> },
  { id: 'EXPLODED', label: 'Exploded', icon: <Layers className="h-3.5 w-3.5" /> },
  { id: 'WORKING', label: 'Working', icon: <Activity className="h-3.5 w-3.5" /> },
];

export const TimelineBar: React.FC = () => {
  const mode = useMotorStore((s) => s.mode);
  const explodeAmount = useMotorStore((s) => s.explodeAmount);
  const cutaway = useMotorStore((s) => s.cutaway);
  const cutawayDepth = useMotorStore((s) => s.cutawayDepth);
  const setMode = useMotorStore((s) => s.setMode);
  const setExplodeAmount = useMotorStore((s) => s.setExplodeAmount);
  const setCutawayDepth = useMotorStore((s) => s.setCutawayDepth);

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-3 z-20 flex justify-center px-3 sm:bottom-5">
      <div className="glass-panel pointer-events-auto flex flex-col items-center gap-2.5 rounded-2xl px-3 py-2 sm:flex-row sm:gap-4 sm:px-3.5">
        {/* Three-mode timeline selector */}
        <div className="relative flex items-center gap-1 rounded-xl bg-black/[0.06] p-1 dark:bg-white/[0.04]">
          {MODES.map((m) => {
            const active = mode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setMode(m.id)}
                className={`relative z-10 flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium tracking-wide transition-colors ${
                  active
                    ? 'text-white dark:text-[#090a0d]'
                    : 'text-slate-700 hover:text-slate-950 dark:text-zinc-300 dark:hover:text-white'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="timeline-mode-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 -z-10 rounded-lg bg-[#9f6729] dark:bg-[#d9ab73] shadow-sm"
                  />
                )}
                {m.icon}
                <span>{m.label}</span>
              </button>
            );
          })}
        </div>

        {/* Manual Explode Scrub Slider */}
        <div className="flex items-center gap-2.5 border-t border-black/10 pt-2 dark:border-white/10 sm:border-l sm:border-t-0 sm:pl-4 sm:pt-0">
          <span className="text-[11px] font-medium uppercase tracking-wider text-slate-600 dark:text-zinc-400">
            Explode
          </span>
          <input
            type="range"
            min={0}
            max={100}
            step={1}
            value={Math.round(explodeAmount * 100)}
            onChange={(e) => setExplodeAmount(Number(e.target.value) / 100)}
            aria-label="Explode amount percentage"
            className="studio-slider w-24 sm:w-28"
          />
          <span className="w-8 text-right font-display text-xs tabular-nums font-medium text-[#9f6729] dark:text-[#e5be8e]">
            {Math.round(explodeAmount * 100)}%
          </span>
        </div>

        {/* Interactive Section Depth Slider (visible when Cutaway is active) */}
        {cutaway && (
          <div className="flex items-center gap-2.5 border-t border-black/10 pt-2 dark:border-white/10 sm:border-l sm:border-t-0 sm:pl-4 sm:pt-0">
            <span className="text-[11px] font-medium uppercase tracking-wider text-slate-600 dark:text-zinc-400">
              Slice
            </span>
            <input
              type="range"
              min={10}
              max={90}
              step={1}
              value={Math.round(cutawayDepth * 100)}
              onChange={(e) => setCutawayDepth(Number(e.target.value) / 100)}
              aria-label="Cutaway section depth"
              className="studio-slider w-20 sm:w-24"
            />
          </div>
        )}
      </div>
    </div>
  );
};
