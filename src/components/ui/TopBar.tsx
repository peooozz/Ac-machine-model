import React from 'react';
import {
  ArrowLeft,
  Compass,
  Eye,
  EyeOff,
  Globe,
  Moon,
  RotateCcw,
  Scissors,
  Square,
  Sun,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { UI_TEXT } from '../../data/i18n';
import {
  computeDcMotorPhysics,
  computeMotorPhysics,
  useMotorStore,
} from '../../store/useMotorStore';

export const TopBar: React.FC = () => {
  const machineType = useMotorStore((s) => s.machineType);
  const language = useMotorStore((s) => s.language);
  const theme = useMotorStore((s) => s.theme);
  const cutaway = useMotorStore((s) => s.cutaway);
  const tourActive = useMotorStore((s) => s.tourActive);
  const showLabels = useMotorStore((s) => s.showLabels);
  const narrationMuted = useMotorStore((s) => s.narrationMuted);
  const frequencyHz = useMotorStore((s) => s.frequencyHz);
  const poles = useMotorStore((s) => s.poles);
  const slipPercent = useMotorStore((s) => s.slipPercent);
  const dcArmatureVolts = useMotorStore((s) => s.dcArmatureVolts);
  const dcFieldAmps = useMotorStore((s) => s.dcFieldAmps);
  const dcLoadAmps = useMotorStore((s) => s.dcLoadAmps);
  const mode = useMotorStore((s) => s.mode);

  const goHome = useMotorStore((s) => s.goHome);
  const toggleLanguage = useMotorStore((s) => s.toggleLanguage);
  const toggleTheme = useMotorStore((s) => s.toggleTheme);
  const toggleCutaway = useMotorStore((s) => s.toggleCutaway);
  const startTour = useMotorStore((s) => s.startTour);
  const stopTour = useMotorStore((s) => s.stopTour);
  const setShowLabels = useMotorStore((s) => s.setShowLabels);
  const triggerCameraReset = useMotorStore((s) => s.triggerCameraReset);
  const setNarrationMuted = useMotorStore((s) => s.setNarrationMuted);

  const t = UI_TEXT[language];
  const { rotorRpm } = computeMotorPhysics(frequencyHz, poles, slipPercent);
  const { speedRpm } = computeDcMotorPhysics(
    dcArmatureVolts,
    dcFieldAmps,
    dcLoadAmps
  );

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-20 flex flex-wrap items-start justify-between gap-3 p-4 sm:p-6">
      {/* Editorial Architectural Masthead */}
      <div className="pointer-events-auto flex items-stretch gap-3 select-none">
        <div className="w-[2.5px] rounded-full bg-gradient-to-b from-[#b57c3a] via-[#d9ab73] to-transparent dark:from-[#f4d7b0] dark:via-[#d9ab73]" />
        <div className="flex flex-col">
          <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#9b6629] dark:text-[#d9ab73]">
            <span>
              {machineType === 'dc' ? t.dcMastheadEyebrow : t.acMastheadEyebrow}
            </span>
          </div>
          <h1 className="mt-0.5 font-display text-lg font-semibold tracking-tight text-slate-900 dark:text-white sm:text-[22px] sm:leading-tight">
            {machineType === 'dc' ? t.dcMastheadTitle : t.acMastheadTitle}
          </h1>
          <div className="mt-1 hidden items-center gap-2 font-display text-[11px] tracking-wide text-slate-600 dark:text-zinc-400 sm:flex">
            {machineType === 'dc' ? (
              <>
                <span>12.0 kW</span>
                <span className="h-1 w-1 rounded-full bg-slate-400 dark:bg-zinc-600" />
                <span>4-Pole Shunt</span>
                <span className="h-1 w-1 rounded-full bg-slate-400 dark:bg-zinc-600" />
                <span>{dcArmatureVolts}V DC • {dcFieldAmps.toFixed(1)}A If</span>
                <span className="h-1 w-1 rounded-full bg-slate-400 dark:bg-zinc-600" />
                <span className="tabular-nums text-slate-800 dark:text-zinc-200">
                  {mode === 'WORKING' ? `${speedRpm.toFixed(0)} RPM LIVE` : '1500 RPM'}
                </span>
              </>
            ) : (
              <>
                <span>15.0 kW</span>
                <span className="h-1 w-1 rounded-full bg-slate-400 dark:bg-zinc-600" />
                <span>{poles}-Pole</span>
                <span className="h-1 w-1 rounded-full bg-slate-400 dark:bg-zinc-600" />
                <span>400V Δ / {frequencyHz} Hz</span>
                <span className="h-1 w-1 rounded-full bg-slate-400 dark:bg-zinc-600" />
                <span className="tabular-nums text-slate-800 dark:text-zinc-200">
                  {mode === 'WORKING' ? `${rotorRpm.toFixed(0)} RPM LIVE` : '1460 RPM'}
                </span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Minimal Action Pill Bar */}
      <div className="glass-panel pointer-events-auto flex flex-wrap items-center gap-1 rounded-2xl p-1.5">
        <button
          type="button"
          onClick={goHome}
          title={t.homeBtn}
          className="flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-all hover:bg-black/[0.06] dark:text-zinc-300 dark:hover:bg-white/[0.07] dark:hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">{t.homeBtn}</span>
        </button>

        <button
          type="button"
          onClick={tourActive ? stopTour : startTour}
          className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium transition-all ${
            tourActive
              ? 'bg-[#a86c2c] text-white dark:bg-[#d9ab73] dark:text-[#090a0d] shadow-md'
              : 'border border-[#a86c2c]/30 bg-[#a86c2c]/10 text-[#7c4d1b] hover:bg-[#a86c2c]/20 dark:border-[#d9ab73]/30 dark:bg-[#d9ab73]/10 dark:text-[#f4d7b0] dark:hover:bg-[#d9ab73]/20'
          }`}
        >
          {tourActive ? <Square className="h-3.5 w-3.5" /> : <Compass className="h-3.5 w-3.5" />}
          <span>{tourActive ? t.stopTour : t.guidedTour}</span>
        </button>

        <button
          type="button"
          onClick={toggleCutaway}
          aria-pressed={cutaway}
          title={t.cutaway}
          className={`flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-medium transition-all ${
            cutaway
              ? 'border border-[#a86c2c]/50 bg-[#a86c2c]/15 text-[#7c4d1b] dark:border-[#d9ab73]/50 dark:bg-[#d9ab73]/15 dark:text-[#f4d7b0]'
              : 'text-slate-700 hover:bg-black/[0.06] dark:text-zinc-300 dark:hover:bg-white/[0.07] dark:hover:text-white'
          }`}
        >
          <Scissors className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">{t.cutaway}</span>
        </button>

        <button
          type="button"
          onClick={toggleLanguage}
          title="English / हिन्दी"
          className="flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold text-[#87531d] transition-all hover:bg-black/[0.06] dark:text-[#e5be8e] dark:hover:bg-white/[0.07]"
        >
          <Globe className="h-3.5 w-3.5" />
          <span>{language === 'en' ? 'EN' : 'हिं'}</span>
        </button>

        <button
          type="button"
          onClick={() => setShowLabels(!showLabels)}
          aria-pressed={showLabels}
          title={t.labels}
          className={`flex items-center gap-1.5 rounded-xl px-2 py-1.5 text-xs font-medium transition-all ${
            showLabels
              ? 'text-slate-700 hover:bg-black/[0.06] dark:text-zinc-200 dark:hover:bg-white/[0.07]'
              : 'text-slate-400 hover:bg-black/[0.06] dark:text-zinc-500 dark:hover:bg-white/[0.07]'
          }`}
        >
          {showLabels ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
          <span className="hidden md:inline">{t.labels}</span>
        </button>

        <button
          type="button"
          onClick={toggleTheme}
          title={theme === 'dark' ? 'Switch to Light Glass Theme' : 'Switch to Dark Studio Theme'}
          className="flex items-center justify-center rounded-xl p-1.5 text-slate-700 transition-all hover:bg-black/[0.06] dark:text-zinc-300 dark:hover:bg-white/[0.07] dark:hover:text-white"
        >
          {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>

        <button
          type="button"
          onClick={() => setNarrationMuted(!narrationMuted)}
          aria-pressed={narrationMuted}
          title={narrationMuted ? 'Unmute' : 'Mute'}
          className={`flex items-center justify-center rounded-xl p-1.5 text-xs transition-all ${
            narrationMuted
              ? 'bg-rose-500/15 text-rose-600 dark:text-rose-300 hover:bg-rose-500/25'
              : 'text-slate-700 hover:bg-black/[0.06] dark:text-zinc-300 dark:hover:bg-white/[0.07] dark:hover:text-white'
          }`}
        >
          {narrationMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
        </button>

        <button
          type="button"
          onClick={triggerCameraReset}
          title="Reset Camera View"
          className="flex items-center justify-center rounded-xl p-1.5 text-slate-700 transition-all hover:bg-black/[0.06] dark:text-zinc-300 dark:hover:bg-white/[0.07] dark:hover:text-white"
        >
          <RotateCcw className="h-4 w-4" />
        </button>
      </div>
    </header>
  );
};
