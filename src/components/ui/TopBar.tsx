import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  Camera,
  Compass,
  Eye,
  EyeOff,
  Globe,
  Hand,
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
  const [camMenuOpen, setCamMenuOpen] = useState(false);

  const machineType = useMotorStore((s) => s.machineType);
  const language = useMotorStore((s) => s.language);
  const theme = useMotorStore((s) => s.theme);
  const cutaway = useMotorStore((s) => s.cutaway);
  const tourActive = useMotorStore((s) => s.tourActive);
  const showLabels = useMotorStore((s) => s.showLabels);
  const narrationMuted = useMotorStore((s) => s.narrationMuted);
  const handTrackingEnabled = useMotorStore((s) => s.handTrackingEnabled);
  const cameraFacing = useMotorStore((s) => s.cameraFacing);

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
  const setHandTrackingEnabled = useMotorStore((s) => s.setHandTrackingEnabled);
  const setCameraFacing = useMotorStore((s) => s.setCameraFacing);

  const t = UI_TEXT[language];
  const { rotorRpm } = computeMotorPhysics(frequencyHz, poles, slipPercent);
  const { speedRpm } = computeDcMotorPhysics(
    dcArmatureVolts,
    dcFieldAmps,
    dcLoadAmps
  );

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-30 flex flex-col gap-2 p-3 sm:flex-row sm:items-start sm:justify-between sm:p-6">
      {/* Editorial Architectural Masthead */}
      <div className="pointer-events-auto flex items-stretch gap-2.5 select-none">
        <div className="w-[2.5px] rounded-full bg-gradient-to-b from-[#92581d] via-[#d9ab73] to-transparent dark:from-[#f4d7b0] dark:via-[#d9ab73]" />
        <div className="flex flex-col">
          <div className="flex items-center gap-2 text-[9px] font-semibold uppercase tracking-[0.22em] text-[#92581d] dark:text-[#d9ab73] sm:text-[10px]">
            <span>
              {machineType === 'dc' ? t.dcMastheadEyebrow : t.acMastheadEyebrow}
            </span>
          </div>
          <h1 className="mt-0.5 font-display text-[15px] font-semibold tracking-tight text-slate-900 dark:text-white sm:text-[22px] sm:leading-tight">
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
                <span className="tabular-nums text-slate-900 dark:text-zinc-200">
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
                <span className="tabular-nums text-slate-900 dark:text-zinc-200">
                  {mode === 'WORKING' ? `${rotorRpm.toFixed(0)} RPM LIVE` : '1460 RPM'}
                </span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Action Pill Bar + Camera Mode Popover */}
      <div className="relative pointer-events-auto self-start sm:self-auto">
        <div className="glass-panel flex max-w-[calc(100vw-1.5rem)] items-center gap-0.5 overflow-x-auto rounded-2xl p-1 sm:gap-1 sm:p-1.5">
          <button
            type="button"
            onClick={goHome}
            title={t.homeBtn}
            className="flex shrink-0 items-center gap-1 rounded-xl px-2 py-1.5 text-xs font-medium text-slate-700 transition-all hover:bg-black/[0.06] dark:text-zinc-300 dark:hover:bg-white/[0.07] dark:hover:text-white sm:px-2.5"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span className="hidden md:inline">{t.homeBtn}</span>
          </button>

          <button
            type="button"
            onClick={tourActive ? stopTour : startTour}
            className={`flex shrink-0 items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-medium transition-all sm:px-3 ${
              tourActive
                ? 'bg-[#92581d] text-white dark:bg-[#d9ab73] dark:text-[#090a0d] shadow-md'
                : 'border border-[#92581d]/30 bg-[#92581d]/10 text-[#7c4d1b] hover:bg-[#92581d]/20 dark:border-[#d9ab73]/30 dark:bg-[#d9ab73]/10 dark:text-[#f4d7b0] dark:hover:bg-[#d9ab73]/20'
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
            className={`flex shrink-0 items-center gap-1.5 rounded-xl px-2 py-1.5 text-xs font-medium transition-all sm:px-2.5 ${
              cutaway
                ? 'border border-[#92581d]/50 bg-[#92581d]/15 text-[#7c4d1b] dark:border-[#d9ab73]/50 dark:bg-[#d9ab73]/15 dark:text-[#f4d7b0]'
                : 'text-slate-700 hover:bg-black/[0.06] dark:text-zinc-300 dark:hover:bg-white/[0.07] dark:hover:text-white'
            }`}
          >
            <Scissors className="h-3.5 w-3.5" />
            <span className="hidden lg:inline">{t.cutaway}</span>
          </button>

          {/* Hand Tracking Camera Mode Trigger */}
          <button
            type="button"
            onClick={() => setCamMenuOpen((o) => !o)}
            aria-pressed={handTrackingEnabled}
            title={t.cameraModeTitle}
            className={`flex shrink-0 items-center gap-1.5 rounded-xl px-2 py-1.5 text-xs font-medium transition-all sm:px-2.5 ${
              handTrackingEnabled
                ? 'border border-emerald-500/50 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                : 'text-slate-700 hover:bg-black/[0.06] dark:text-zinc-300 dark:hover:bg-white/[0.07] dark:hover:text-white'
            }`}
          >
            <Hand className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{t.handControl}</span>
          </button>

          <button
            type="button"
            onClick={toggleLanguage}
            title="English / हिन्दी"
            className="flex shrink-0 items-center gap-1 rounded-xl px-2 py-1.5 text-xs font-semibold text-[#87531d] transition-all hover:bg-black/[0.06] dark:text-[#e5be8e] dark:hover:bg-white/[0.07]"
          >
            <Globe className="h-3.5 w-3.5" />
            <span>{language === 'en' ? 'EN' : 'हिं'}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowLabels(!showLabels)}
            aria-pressed={showLabels}
            title={t.labels}
            className={`hidden shrink-0 items-center gap-1.5 rounded-xl px-2 py-1.5 text-xs font-medium transition-all sm:flex ${
              showLabels
                ? 'text-slate-700 hover:bg-black/[0.06] dark:text-zinc-200 dark:hover:bg-white/[0.07]'
                : 'text-slate-400 hover:bg-black/[0.06] dark:text-zinc-500 dark:hover:bg-white/[0.07]'
            }`}
          >
            {showLabels ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            title={theme === 'dark' ? 'Switch to Light Glass Theme' : 'Switch to Dark Studio Theme'}
            className="flex shrink-0 items-center justify-center rounded-xl p-1.5 text-slate-700 transition-all hover:bg-black/[0.06] dark:text-zinc-300 dark:hover:bg-white/[0.07] dark:hover:text-white"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={() => setNarrationMuted(!narrationMuted)}
            aria-pressed={narrationMuted}
            title={narrationMuted ? 'Unmute' : 'Mute'}
            className={`flex shrink-0 items-center justify-center rounded-xl p-1.5 text-xs transition-all ${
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
            className="flex shrink-0 items-center justify-center rounded-xl p-1.5 text-slate-700 transition-all hover:bg-black/[0.06] dark:text-zinc-300 dark:hover:bg-white/[0.07] dark:hover:text-white"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>

        {/* Camera Hand-Tracking Mode Selector Popover */}
        <AnimatePresence>
          {camMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -6, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.97 }}
              transition={{ duration: 0.18 }}
              className="glass-panel absolute left-0 top-full mt-2 w-[min(90vw,285px)] rounded-2xl p-3.5 sm:left-auto sm:right-0"
            >
              <div className="mb-2 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Camera className="h-4 w-4 text-[#92581d] dark:text-[#d9ab73]" />
                  <span className="font-display text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-zinc-100">
                    {t.cameraModeTitle}
                  </span>
                </div>
              </div>

              <p className="mb-3 text-[11px] leading-relaxed text-slate-600 dark:text-zinc-400">
                {t.handPrivacyNote}
              </p>

              {/* Camera Facing Mode Selector */}
              <div className="mb-3 grid grid-cols-2 gap-1.5 rounded-xl bg-black/[0.05] p-1 dark:bg-white/[0.05]">
                {(['user', 'environment'] as const).map((facing) => {
                  const active = cameraFacing === facing;
                  return (
                    <button
                      key={facing}
                      type="button"
                      onClick={() => setCameraFacing(facing)}
                      className={`rounded-lg px-2 py-1.5 text-[11px] font-medium transition ${
                        active
                          ? 'bg-[#92581d] text-white dark:bg-[#d9ab73] dark:text-[#090a0d]'
                          : 'text-slate-700 hover:text-slate-950 dark:text-zinc-300 dark:hover:text-white'
                      }`}
                    >
                      {facing === 'user' ? t.camFacingFront : t.camFacingBack}
                    </button>
                  );
                })}
              </div>

              {/* Gesture Legend */}
              <div className="mb-3 space-y-1 rounded-xl border border-black/10 bg-black/[0.03] px-2.5 py-2 text-[11px] text-slate-700 dark:border-white/10 dark:bg-white/[0.03] dark:text-zinc-300">
                <div>🖐️ {t.gestureOpen}</div>
                <div>✊ {t.gestureFist}</div>
                <div>☝️ {t.gesturePoint}</div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setHandTrackingEnabled(!handTrackingEnabled);
                  setCamMenuOpen(false);
                }}
                className={`w-full rounded-xl py-2 text-xs font-semibold transition ${
                  handTrackingEnabled
                    ? 'bg-rose-500/15 text-rose-700 hover:bg-rose-500/25 dark:text-rose-300'
                    : 'bg-[#92581d] text-white hover:bg-[#a86a29] dark:bg-[#d9ab73] dark:text-[#090a0d] dark:hover:bg-[#e5be8e]'
                }`}
              >
                {handTrackingEnabled ? t.disableHandCam : t.enableHandCam}
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
};
