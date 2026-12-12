import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { UI_TEXT } from '../../data/i18n';
import { useMotorStore } from '../../store/useMotorStore';

export const LoadingOverlay: React.FC = () => {
  const machineType = useMotorStore((s) => s.machineType);
  const language = useMotorStore((s) => s.language);
  const theme = useMotorStore((s) => s.theme);
  const loadingProgress = useMotorStore((s) => s.loadingProgress);
  const introComplete = useMotorStore((s) => s.introComplete);
  const setLoadingProgress = useMotorStore((s) => s.setLoadingProgress);
  const [displayProgress, setDisplayProgress] = useState(0);

  const t = UI_TEXT[language];
  const isLight = theme === 'light';

  useEffect(() => {
    if (loadingProgress >= 100) {
      setDisplayProgress(100);
      return;
    }

    setDisplayProgress(0);
    let rafId = 0;
    const durationMs = 900;
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const p = Math.min(1, elapsed / durationMs);
      const eased = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      const pct = Math.round(eased * 100);
      setDisplayProgress(pct);

      if (p < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setLoadingProgress(100);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [machineType, loadingProgress, setLoadingProgress]);

  const isLoading = loadingProgress < 100;

  return (
    <AnimatePresence>
      {isLoading && (
        <motion.div
          key="loader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } }}
          className={`fixed inset-0 z-50 flex flex-col items-center justify-center ${
            isLight ? 'bg-[#f4f6f9]' : 'bg-[#08090c]'
          }`}
        >
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(217,171,115,0.1)_0%,transparent_60%)]" />

          <div className="glass-panel relative flex w-[min(90vw,400px)] flex-col items-center gap-5 rounded-3xl p-7 text-center">
            <div className="relative flex h-14 w-14 items-center justify-center">
              <svg viewBox="0 0 64 64" className="h-14 w-14 animate-[spin_7s_linear_infinite]">
                <circle
                  cx="32"
                  cy="32"
                  r="27"
                  fill="none"
                  stroke={isLight ? 'rgba(146,88,29,0.25)' : 'rgba(217,171,115,0.22)'}
                  strokeWidth="1.5"
                  strokeDasharray="5 4"
                />
                <circle
                  cx="32"
                  cy="32"
                  r="19"
                  fill="none"
                  stroke={isLight ? '#92581d' : '#d9ab73'}
                  strokeWidth="1.75"
                  strokeDasharray="24 14"
                />
              </svg>
              <span className="absolute font-display text-xs font-semibold tracking-tight text-[#92581d] dark:text-[#f4d7b0]">
                {machineType === 'dc' ? 'DC' : '3φ'}
              </span>
            </div>

            <div>
              <div className="mb-1.5 text-[10px] font-medium uppercase tracking-[0.22em] text-[#92581d] dark:text-[#d9ab73]">
                {machineType === 'dc' ? t.dcEyebrow : t.acEyebrow}
              </div>
              <h1 className="font-display text-xl font-semibold tracking-tight text-slate-900 dark:text-zinc-100 sm:text-2xl">
                {machineType === 'dc' ? t.dcTitle : t.acTitle}
              </h1>
            </div>

            <div className="w-full">
              <div className="h-1 w-full overflow-hidden rounded-full bg-black/10 dark:bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#92581d] via-[#d9ab73] to-[#e5be8e]"
                  style={{ width: `${displayProgress}%` }}
                />
              </div>
              <div className="mt-2 flex justify-between font-display text-[11px] tabular-nums tracking-wider text-slate-500 dark:text-zinc-500">
                <span>{t.loadingParts}</span>
                <span className="font-medium text-[#92581d] dark:text-[#e5be8e]">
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
          className="glass-panel pointer-events-none fixed left-1/2 top-24 z-30 -translate-x-1/2 rounded-full px-4 py-1.5 text-[11px] font-medium tracking-wider text-[#92581d] dark:text-[#f4d7b0]"
        >
          {t.finalizing}
        </motion.div>
      )}
    </AnimatePresence>
  );
};
