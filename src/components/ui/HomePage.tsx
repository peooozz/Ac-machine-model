import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Globe, Moon, Sparkles, Sun } from 'lucide-react';
import { UI_TEXT } from '../../data/i18n';
import { useMotorStore } from '../../store/useMotorStore';

export const HomePage: React.FC = () => {
  const theme = useMotorStore((s) => s.theme);
  const language = useMotorStore((s) => s.language);
  const enterMachine = useMotorStore((s) => s.enterMachine);
  const toggleTheme = useMotorStore((s) => s.toggleTheme);
  const toggleLanguage = useMotorStore((s) => s.toggleLanguage);

  const t = UI_TEXT[language];

  return (
    <div className="relative flex min-h-full w-full flex-col justify-between px-4 py-6 sm:px-8 sm:py-8">
      {/* Ambient studio backdrop gradient */}
      <div className="pointer-events-none fixed inset-0 -z-10">
        <div
          className={`absolute inset-0 transition-colors duration-500 ${
            theme === 'dark'
              ? 'bg-[radial-gradient(circle_at_50%_20%,rgba(217,171,115,0.11)_0%,rgba(12,13,18,0.95)_55%,#07080b_100%)]'
              : 'bg-[radial-gradient(circle_at_50%_20%,rgba(217,171,115,0.18)_0%,#ebeef4_55%,#dce2ec_100%)]'
          }`}
        />
      </div>

      {/* Top Navigation Header */}
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4">
        <div className="flex items-stretch gap-3">
          <div className="w-[2.5px] rounded-full bg-gradient-to-b from-[#b57c3a] via-[#d9ab73] to-transparent dark:from-[#f4d7b0] dark:via-[#d9ab73]" />
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#9b6629] dark:text-[#d9ab73]">
              {t.brandEyebrow}
            </div>
            <div className="font-display text-sm font-semibold text-slate-900 dark:text-zinc-100 sm:text-base">
              3D Electro-Mechanical Studio
            </div>
          </div>
        </div>

        <div className="glass-panel flex items-center gap-1.5 rounded-2xl p-1.5">
          <button
            type="button"
            onClick={toggleLanguage}
            title="Switch English / Hindi"
            className="flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-medium text-slate-800 transition hover:bg-black/[0.06] dark:text-zinc-200 dark:hover:bg-white/[0.08]"
          >
            <Globe className="h-3.5 w-3.5 text-[#9f6729] dark:text-[#d9ab73]" />
            <span>{language === 'en' ? 'EN / हिं' : 'हिन्दी / EN'}</span>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            title="Toggle Dark / Light Glass Theme"
            className="flex items-center justify-center rounded-xl p-1.5 text-slate-800 transition hover:bg-black/[0.06] dark:text-zinc-200 dark:hover:bg-white/[0.08]"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>
        </div>
      </header>

      {/* Main Hero & Dual Machine Selection Cards */}
      <section className="mx-auto my-8 flex w-full max-w-6xl flex-col items-center">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-3xl text-center"
        >
          <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-[#9f6729]/30 bg-[#9f6729]/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#87531d] dark:border-[#d9ab73]/30 dark:bg-[#d9ab73]/10 dark:text-[#e5be8e]">
            <Sparkles className="h-3 w-3" />
            <span>{t.chooseMachine}</span>
          </div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-slate-900 dark:text-white sm:text-5xl">
            {t.homeHeroTitle}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-zinc-400 sm:text-base">
            {t.homeHeroSubtitle}
          </p>
        </motion.div>

        <div className="mt-10 grid w-full grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Card 1: 3-Phase AC Induction Motor */}
          <motion.button
            type="button"
            onClick={() => enterMachine('ac')}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            whileHover={{ y: -4 }}
            className="glass-panel group relative flex flex-col justify-between overflow-hidden rounded-3xl p-6 text-left transition-all sm:p-8"
          >
            <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-[#d9ab73]/10 blur-3xl transition-opacity group-hover:opacity-100 opacity-60" />

            <div>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#9f6729] dark:text-[#d9ab73]">
                    {t.acEyebrow}
                  </span>
                  <h2 className="mt-1.5 font-display text-xl font-semibold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
                    {t.acTitle}
                  </h2>
                </div>

                {/* Procedural Cross-Section Schematic SVG (AC Stator + Squirrel Cage) */}
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-black/10 bg-black/[0.03] dark:border-white/10 dark:bg-white/[0.04]">
                  <svg viewBox="0 0 64 64" className="h-12 w-12">
                    <circle
                      cx="32"
                      cy="32"
                      r="25"
                      fill="none"
                      stroke="currentColor"
                      strokeOpacity="0.25"
                      strokeWidth="3"
                    />
                    <circle
                      cx="32"
                      cy="32"
                      r="20"
                      fill="none"
                      stroke="#c85038"
                      strokeWidth="2.5"
                      strokeDasharray="6 6"
                    />
                    <circle
                      cx="32"
                      cy="32"
                      r="12"
                      fill="none"
                      stroke="#d9ab73"
                      strokeWidth="2.5"
                      strokeDasharray="2 3"
                    />
                    <circle cx="32" cy="32" r="4" fill="#d9ab73" />
                  </svg>
                </div>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-slate-600 dark:text-zinc-400 sm:text-sm">
                {t.acDesc}
              </p>

              <div className="mt-5 flex flex-wrap gap-2">
                {t.acBadges.map((b) => (
                  <span
                    key={b}
                    className="rounded-lg border border-black/10 bg-black/[0.04] px-2.5 py-1 font-display text-[11px] font-medium text-slate-700 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-300"
                  >
                    {b}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-7 flex items-center justify-between border-t border-black/10 pt-4 dark:border-white/10">
              <span className="font-display text-xs font-semibold uppercase tracking-wider text-[#9f6729] dark:text-[#e5be8e]">
                {t.launchModel}
              </span>
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#9f6729] text-white transition-transform group-hover:translate-x-1 dark:bg-[#d9ab73] dark:text-[#090a0d]">
                <ArrowRight className="h-4 w-4" />
              </span>
            </div>
          </motion.button>

          {/* Card 2: Shunt-Wound Brushed DC Motor */}
          <motion.button
            type="button"
            onClick={() => enterMachine('dc')}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
            whileHover={{ y: -4 }}
            className="glass-panel group relative flex flex-col justify-between overflow-hidden rounded-3xl p-6 text-left transition-all sm:p-8"
          >
            <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-[#4673b8]/10 blur-3xl transition-opacity group-hover:opacity-100 opacity-60" />

            <div>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#9f6729] dark:text-[#d9ab73]">
                    {t.dcEyebrow}
                  </span>
                  <h2 className="mt-1.5 font-display text-xl font-semibold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
                    {t.dcTitle}
                  </h2>
                </div>

                {/* Procedural Cross-Section Schematic SVG (DC 4 Salient Poles + Brushes + Commutator) */}
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-black/10 bg-black/[0.03] dark:border-white/10 dark:bg-white/[0.04]">
                  <svg viewBox="0 0 64 64" className="h-12 w-12">
                    <circle
                      cx="32"
                      cy="32"
                      r="25"
                      fill="none"
                      stroke="currentColor"
                      strokeOpacity="0.25"
                      strokeWidth="3"
                    />
                    {/* 4 Salient field poles */}
                    <rect x="14" y="14" width="7" height="7" rx="1.5" fill="#d49b35" />
                    <rect x="43" y="14" width="7" height="7" rx="1.5" fill="#4673b8" />
                    <rect x="14" y="43" width="7" height="7" rx="1.5" fill="#4673b8" />
                    <rect x="43" y="43" width="7" height="7" rx="1.5" fill="#d49b35" />
                    {/* Segmented commutator & brushes */}
                    <circle
                      cx="32"
                      cy="32"
                      r="9"
                      fill="none"
                      stroke="#d9783e"
                      strokeWidth="3.5"
                      strokeDasharray="2.5 1.5"
                    />
                    <rect x="29" y="18" width="6" height="4" rx="1" fill="currentColor" />
                    <rect x="29" y="42" width="6" height="4" rx="1" fill="currentColor" />
                  </svg>
                </div>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-slate-600 dark:text-zinc-400 sm:text-sm">
                {t.dcDesc}
              </p>

              <div className="mt-5 flex flex-wrap gap-2">
                {t.dcBadges.map((b) => (
                  <span
                    key={b}
                    className="rounded-lg border border-black/10 bg-black/[0.04] px-2.5 py-1 font-display text-[11px] font-medium text-slate-700 dark:border-white/10 dark:bg-white/[0.04] dark:text-zinc-300"
                  >
                    {b}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-7 flex items-center justify-between border-t border-black/10 pt-4 dark:border-white/10">
              <span className="font-display text-xs font-semibold uppercase tracking-wider text-[#9f6729] dark:text-[#e5be8e]">
                {t.launchModel}
              </span>
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#9f6729] text-white transition-transform group-hover:translate-x-1 dark:bg-[#d9ab73] dark:text-[#090a0d]">
                <ArrowRight className="h-4 w-4" />
              </span>
            </div>
          </motion.button>
        </div>
      </section>

      {/* Subtle footer note */}
      <footer className="mx-auto w-full max-w-6xl text-center text-[11px] text-slate-500 dark:text-zinc-500">
        Procedural React + Three.js WebGL CAD • English &amp; हिन्दी Voice Narration
      </footer>
    </div>
  );
};
