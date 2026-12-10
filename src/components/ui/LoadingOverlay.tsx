import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useMotorStore } from '../../store/useMotorStore';

const LOADING_STAGES = [
  { threshold: 0, label: 'Casting ribbed stator frame...' },
  { threshold: 30, label: 'Stacking silicon-steel laminations...' },
  { threshold: 58, label: 'Winding three-phase copper coils...' },
  { threshold: 82, label: 'Aligning squirrel-cage rotor & bearings...' },
];

export const LoadingOverlay: React.FC = () => {
  const loadingProgress = useMotorStore((s) => s.loadingProgress);
  const introComplete = useMotorStore((s) => s.introComplete);
  const setLoadingProgress = useMotorStore((s) => s.setLoadingProgress);
  const [displayProgress, setDisplayProgress] = useState(0);

  useEffect(() => {
    if (useMotorStore.getState().loadingProgress >= 100) {
      setDisplayProgress(100);
      return;
    }

    let rafId = 0;
    const durationMs = 1050;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / durationMs);
      const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      const pct = Math.round(eased * 100);
      setDisplayProgress(pct);

      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setLoadingProgress(100);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [setLoadingProgress]);

  const activeStage =
    [...LOADING_STAGES]
      .reverse()
      .find((s) => displayProgress >= s.threshold) ?? LOADING_STAGES[0];

  const isLoading = loadingProgress < 100;

  return (
    <AnimatePresence>
      {isLoading && (
        <motion.div
          key="loader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] } }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#08090c] dark:bg-[#08090c]"
        >
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(217,171,115,0.08)_0%,rgba(8,9,12,0)_60%)]" />

          <div className="glass-panel relative flex w-[min(90vw,400px)] flex-col items-center gap-5 rounded-3xl p-7 text-center">
            <div className="relative flex h-14 w-14 items-center justify-center">
              <svg viewBox="0 0 64 64" className="h-14 w-14 animate-[spin_7s_linear_infinite]">
                <circle
                  cx="32"
                  cy="32"
                  r="27"
                  fill="none"
                  stroke="rgba(217,171,115,0.22)"
                  strokeWidth="1.5"
                  strokeDasharray="5 4"
                />
                <circle
                  cx="32"
                  cy="32"
                  r="19"
                  fill="none"
                  stroke="#d9ab73"
                  strokeWidth="1.75"
                  strokeDasharray="24 14"
                />
              </svg>
              <span className="absolute font-display text-xs font-semibold tracking-tight text-[#f4d7b0]">
                3φ
              </span>
            </div>

            <div>
              <div className="mb-1.5 text-[10px] font-medium uppercase tracking-[0.22em] text-[#d9ab73]">
                IE3 160M • 15 kW • 4-Pole
              </div>
              <h1 className="font-display text-xl font-semibold tracking-tight text-zinc-100 sm:text-2xl">
                3-Phase Induction Motor
              </h1>
              <p className="mt-1.5 h-4 text-xs text-zinc-400">
                {activeStage.label}
              </p>
            </div>

            <div className="w-full">
              <div className="h-1 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#b5844c] via-[#d9ab73] to-[#f4d7b0]"
                  style={{ width: `${displayProgress}%` }}
                />
              </div>
              <div className="mt-2 flex justify-between font-display text-[11px] tabular-nums tracking-wider text-zinc-500">
                <span>ASSEMBLING 11 PARTS</span>
                <span className="font-medium text-[#e5be8e]">
                  {displayProgress}%
                </span>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {!isLoading && !introComplete && (
        <motion.div
          key="intro-banner"
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.3 }}
          className="glass-panel pointer-events-none fixed left-1/2 top-20 z-30 -translate-x-1/2 rounded-full px-4 py-1.5 text-[11px] font-medium tracking-wider text-[#f4d7b0]"
        >
          Finalizing Assembly...
        </motion.div>
      )}
    </AnimatePresence>
  );
};
