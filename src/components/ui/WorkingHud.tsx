import React, { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeftRight, Eye, Gauge, Sparkles, Zap } from 'lucide-react';
import { UI_TEXT } from '../../data/i18n';
import {
  computeDcMotorPhysics,
  computeMotorPhysics,
  useMotorStore,
} from '../../store/useMotorStore';

export const WorkingHud: React.FC = () => {
  const machineType = useMotorStore((s) => s.machineType);
  const language = useMotorStore((s) => s.language);
  const mode = useMotorStore((s) => s.mode);
  const theme = useMotorStore((s) => s.theme);
  const selectedPartId = useMotorStore((s) => s.selectedPartId);

  // AC states
  const frequencyHz = useMotorStore((s) => s.frequencyHz);
  const poles = useMotorStore((s) => s.poles);
  const slipPercent = useMotorStore((s) => s.slipPercent);
  const phaseReversed = useMotorStore((s) => s.phaseReversed);
  const showFieldArrows = useMotorStore((s) => s.showFieldArrows);
  const showInducedCurrent = useMotorStore((s) => s.showInducedCurrent);
  const setFrequencyHz = useMotorStore((s) => s.setFrequencyHz);
  const setPoles = useMotorStore((s) => s.setPoles);
  const setSlipPercent = useMotorStore((s) => s.setSlipPercent);
  const togglePhaseReversed = useMotorStore((s) => s.togglePhaseReversed);
  const setShowFieldArrows = useMotorStore((s) => s.setShowFieldArrows);
  const setShowInducedCurrent = useMotorStore((s) => s.setShowInducedCurrent);

  // DC states
  const dcArmatureVolts = useMotorStore((s) => s.dcArmatureVolts);
  const dcFieldAmps = useMotorStore((s) => s.dcFieldAmps);
  const dcLoadAmps = useMotorStore((s) => s.dcLoadAmps);
  const dcPolarityReversed = useMotorStore((s) => s.dcPolarityReversed);
  const showBrushSparks = useMotorStore((s) => s.showBrushSparks);
  const setDcArmatureVolts = useMotorStore((s) => s.setDcArmatureVolts);
  const setDcFieldAmps = useMotorStore((s) => s.setDcFieldAmps);
  const setDcLoadAmps = useMotorStore((s) => s.setDcLoadAmps);
  const toggleDcPolarityReversed = useMotorStore(
    (s) => s.toggleDcPolarityReversed
  );
  const setShowBrushSparks = useMotorStore((s) => s.setShowBrushSparks);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const t = UI_TEXT[language];

  const acPhysics = computeMotorPhysics(frequencyHz, poles, slipPercent);
  const dcPhysics = computeDcMotorPhysics(
    dcArmatureVolts,
    dcFieldAmps,
    dcLoadAmps
  );

  // Draw live AC 3-phase sine wave OR DC supply vs commutated armature coil wave
  useEffect(() => {
    if (mode !== 'WORKING') return;
    let rafId = 0;
    const start = performance.now();

    const renderWave = (now: number) => {
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const w = canvas.width;
          const h = canvas.height;
          ctx.clearRect(0, 0, w, h);

          ctx.strokeStyle =
            theme === 'light'
              ? 'rgba(15, 23, 42, 0.14)'
              : 'rgba(255, 255, 255, 0.14)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(0, h / 2);
          ctx.lineTo(w, h / 2);
          ctx.stroke();

          const elapsed = (now - start) / 1000;

          if (machineType === 'ac') {
            const visualOmega = (frequencyHz / 50) * 3.0;
            const phase = elapsed * visualOmega;
            const phases = [
              { color: '#c85038', shift: 0 },
              {
                color: '#d49b35',
                shift: phaseReversed ? (4 * Math.PI) / 3 : (2 * Math.PI) / 3,
              },
              {
                color: '#4673b8',
                shift: phaseReversed ? (2 * Math.PI) / 3 : (4 * Math.PI) / 3,
              },
            ];
            const amp = h * 0.36;
            for (const p of phases) {
              ctx.strokeStyle = p.color;
              ctx.lineWidth = 2;
              ctx.beginPath();
              for (let x = 0; x <= w; x += 2) {
                const theta = (x / w) * Math.PI * 2.5 - phase;
                const y = h / 2 - Math.sin(theta - p.shift) * amp;
                if (x === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
              }
              ctx.stroke();
            }
          } else {
            // DC Terminal Va flat line + Commutated single armature coil trapezoidal AC
            const vRatio = (dcArmatureVolts / 240) * (dcPolarityReversed ? -1 : 1);
            const ySupply = h / 2 - vRatio * h * 0.36;
            ctx.strokeStyle = '#d9ab73';
            ctx.lineWidth = 1.8;
            ctx.setLineDash([5, 4]);
            ctx.beginPath();
            ctx.moveTo(0, ySupply);
            ctx.lineTo(w, ySupply);
            ctx.stroke();
            ctx.setLineDash([]);

            const speedOmega = (dcPhysics.speedRpm / 1500) * 3.4;
            const phase = elapsed * speedOmega;
            const amp = (dcLoadAmps / 65) * h * 0.36;
            ctx.strokeStyle = '#6995db';
            ctx.lineWidth = 2;
            ctx.beginPath();
            for (let x = 0; x <= w; x += 2) {
              const theta = (x / w) * Math.PI * 3.0 - phase;
              // Quasi-trapezoidal commutated coil current reversing each pole pass
              const s = Math.tanh(Math.sin(theta) * 3.5);
              const y = h / 2 - s * amp * (dcPolarityReversed ? -1 : 1);
              if (x === 0) ctx.moveTo(x, y);
              else ctx.lineTo(x, y);
            }
            ctx.stroke();
          }
        }
      }
      rafId = requestAnimationFrame(renderWave);
    };

    rafId = requestAnimationFrame(renderWave);
    return () => cancelAnimationFrame(rafId);
  }, [
    mode,
    machineType,
    frequencyHz,
    phaseReversed,
    dcArmatureVolts,
    dcLoadAmps,
    dcPolarityReversed,
    dcPhysics.speedRpm,
    theme,
  ]);

  return (
    <AnimatePresence>
      {mode === 'WORKING' && !selectedPartId && (
        <motion.aside
          initial={{ opacity: 0, x: -24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -24 }}
          transition={{ duration: 0.28, ease: 'easeOut' }}
          className="glass-panel fixed bottom-[106px] left-3 z-20 max-h-[34vh] w-[calc(100vw-1.5rem)] max-w-[318px] overflow-y-auto rounded-2xl p-3 sm:bottom-auto sm:left-6 sm:top-28 sm:max-h-[70vh]"
        >
          <div className="mb-2.5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Gauge className="h-4 w-4 text-[#9f6729] dark:text-[#d9ab73]" />
              <h2 className="font-display text-xs font-semibold uppercase tracking-wider text-slate-900 dark:text-zinc-100">
                {machineType === 'dc' ? t.dcSimTitle : t.acSimTitle}
              </h2>
            </div>
            <span className="rounded-full border border-[#9f6729]/30 bg-[#9f6729]/10 px-2 py-0.5 font-display text-[10px] text-[#7c4d1b] dark:border-[#d9ab73]/30 dark:bg-[#d9ab73]/10 dark:text-[#f4d7b0]">
              {machineType === 'dc' ? 'Eb = Va - IaRa' : 'Ns = 120f / P'}
            </span>
          </div>

          <div className="mb-3 rounded-xl border border-black/10 bg-white/45 p-2 dark:border-white/10 dark:bg-black/35">
            {machineType === 'ac' ? (
              <div className="mb-1 flex items-center justify-between text-[10px] text-slate-600 dark:text-zinc-400">
                <span>
                  {phaseReversed ? 'U-W-V (Rev)' : 'U-V-W (Fwd)'}
                </span>
                <div className="flex items-center gap-2 font-medium">
                  <span className="text-[#c85038]">U</span>
                  <span className="text-[#b87b1e] dark:text-[#e0ad48]">V</span>
                  <span className="text-[#3d6cb9] dark:text-[#6995db]">W</span>
                </div>
              </div>
            ) : (
              <div className="mb-1 flex items-center justify-between text-[10px] text-slate-600 dark:text-zinc-400">
                <span>Commutated Coil Current</span>
                <div className="flex items-center gap-2 font-medium">
                  <span className="text-[#9f6729] dark:text-[#d9ab73]">Va</span>
                  <span className="text-[#3d6cb9] dark:text-[#6995db]">I_coil</span>
                </div>
              </div>
            )}
            <canvas
              ref={canvasRef}
              width={264}
              height={60}
              className="h-[60px] w-full"
            />
          </div>

          {machineType === 'ac' ? (
            <>
              <div className="mb-3 grid grid-cols-2 gap-2">
                <div className="rounded-xl border border-black/10 bg-white/40 px-2.5 py-2 dark:border-white/10 dark:bg-white/[0.03]">
                  <div className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                    {t.syncField}
                  </div>
                  <div className="font-display text-base font-semibold tabular-nums text-[#87531d] dark:text-[#f4d7b0]">
                    {acPhysics.syncRpm.toFixed(0)}{' '}
                    <span className="text-[11px] font-normal text-slate-500 dark:text-zinc-400">
                      RPM
                    </span>
                  </div>
                </div>
                <div className="rounded-xl border border-black/10 bg-white/40 px-2.5 py-2 dark:border-white/10 dark:bg-white/[0.03]">
                  <div className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                    {t.rotorSpeed}
                  </div>
                  <div className="font-display text-base font-semibold tabular-nums text-slate-950 dark:text-white">
                    {acPhysics.rotorRpm.toFixed(0)}{' '}
                    <span className="text-[11px] font-normal text-slate-500 dark:text-zinc-400">
                      RPM
                    </span>
                  </div>
                </div>
              </div>

              <div className="mb-3 rounded-xl border border-black/10 bg-white/40 px-2.5 py-2 dark:border-white/10 dark:bg-white/[0.03]">
                <div className="mb-1 flex items-center justify-between text-[11px]">
                  <span className="text-slate-600 dark:text-zinc-400">
                    {t.relTorque}
                  </span>
                  <span className="font-display tabular-nums text-[#87531d] dark:text-[#e5be8e]">
                    {acPhysics.relativeTorque.toFixed(0)}% • f₂{' '}
                    {acPhysics.slipHz.toFixed(2)} Hz
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-black/10 dark:bg-white/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#9f6729] to-[#d9ab73] transition-all duration-150"
                    style={{ width: `${Math.min(100, acPhysics.relativeTorque)}%` }}
                  />
                </div>
              </div>

              <div className="mb-3 flex items-center justify-between gap-2 text-xs">
                <div className="flex flex-col gap-1">
                  <span className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                    {t.supplyFreq}
                  </span>
                  <div className="flex rounded-lg bg-black/[0.06] p-0.5 dark:bg-white/5">
                    {([50, 60] as const).map((f) => (
                      <button
                        key={f}
                        type="button"
                        onClick={() => setFrequencyHz(f)}
                        className={`rounded-md px-2 py-1 text-[11px] font-medium transition ${
                          frequencyHz === f
                            ? 'bg-[#9f6729] text-white dark:bg-[#d9ab73] dark:text-[#090a0d]'
                            : 'text-slate-700 hover:text-slate-950 dark:text-zinc-300 dark:hover:text-white'
                        }`}
                      >
                        {f}Hz
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col gap-1">
                  <span className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                    {t.polesLabel}
                  </span>
                  <div className="flex rounded-lg bg-black/[0.06] p-0.5 dark:bg-white/5">
                    {([2, 4, 6, 8] as const).map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setPoles(p)}
                        className={`rounded-md px-2 py-1 text-[11px] font-medium transition ${
                          poles === p
                            ? 'bg-[#9f6729] text-white dark:bg-[#d9ab73] dark:text-[#090a0d]'
                            : 'text-slate-700 hover:text-slate-950 dark:text-zinc-300 dark:hover:text-white'
                        }`}
                      >
                        {p}P
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mb-3">
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="text-slate-700 dark:text-zinc-300">
                    {t.rotorSlip}
                  </span>
                  <span className="font-display font-medium tabular-nums text-[#87531d] dark:text-[#f4d7b0]">
                    {slipPercent.toFixed(1)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={10}
                  step={0.1}
                  value={slipPercent}
                  onChange={(e) => setSlipPercent(Number(e.target.value))}
                  className="studio-slider w-full"
                />
              </div>

              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={togglePhaseReversed}
                  className={`flex flex-1 items-center justify-center gap-1 rounded-xl border px-2 py-1.5 text-[11px] font-medium transition ${
                    phaseReversed
                      ? 'border-[#9f6729]/60 bg-[#9f6729]/15 text-[#7c4d1b] dark:border-[#d9ab73]/60 dark:bg-[#d9ab73]/18 dark:text-[#f4d7b0]'
                      : 'border-black/10 bg-white/40 text-slate-700 hover:bg-white/70 dark:border-white/10 dark:bg-white/5 dark:text-zinc-300 dark:hover:text-white'
                  }`}
                >
                  <ArrowLeftRight className="h-3 w-3" />
                  <span>{phaseReversed ? t.revCcw : t.fwdCw}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowFieldArrows(!showFieldArrows)}
                  className={`flex flex-1 items-center justify-center gap-1 rounded-xl border px-2 py-1.5 text-[11px] font-medium transition ${
                    showFieldArrows
                      ? 'border-[#9f6729]/50 bg-[#9f6729]/12 text-[#7c4d1b] dark:border-[#d9ab73]/50 dark:bg-[#d9ab73]/15 dark:text-[#f4d7b0]'
                      : 'border-black/10 bg-white/40 text-slate-400 dark:border-white/10 dark:bg-white/5 dark:text-zinc-400'
                  }`}
                >
                  <Eye className="h-3 w-3" />
                  <span>{t.bField}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowInducedCurrent(!showInducedCurrent)}
                  className={`flex flex-1 items-center justify-center gap-1 rounded-xl border px-2 py-1.5 text-[11px] font-medium transition ${
                    showInducedCurrent
                      ? 'border-[#4673b8]/50 bg-[#4673b8]/15 text-[#2c528c] dark:border-[#6995db]/50 dark:bg-[#6995db]/15 dark:text-[#b5cdf2]'
                      : 'border-black/10 bg-white/40 text-slate-400 dark:border-white/10 dark:bg-white/5 dark:text-zinc-400'
                  }`}
                >
                  <Zap className="h-3 w-3" />
                  <span>{t.rotorI2}</span>
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="mb-3 grid grid-cols-2 gap-2">
                <div className="rounded-xl border border-black/10 bg-white/40 px-2.5 py-2 dark:border-white/10 dark:bg-white/[0.03]">
                  <div className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                    {t.backEmf}
                  </div>
                  <div className="font-display text-base font-semibold tabular-nums text-[#87531d] dark:text-[#f4d7b0]">
                    {dcPhysics.backEmf.toFixed(1)}{' '}
                    <span className="text-[11px] font-normal text-slate-500 dark:text-zinc-400">
                      V
                    </span>
                  </div>
                </div>
                <div className="rounded-xl border border-black/10 bg-white/40 px-2.5 py-2 dark:border-white/10 dark:bg-white/[0.03]">
                  <div className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                    {t.armatureSpeed}
                  </div>
                  <div className="font-display text-base font-semibold tabular-nums text-slate-950 dark:text-white">
                    {dcPhysics.speedRpm.toFixed(0)}{' '}
                    <span className="text-[11px] font-normal text-slate-500 dark:text-zinc-400">
                      RPM
                    </span>
                  </div>
                </div>
              </div>

              <div className="mb-2.5 space-y-2">
                <div>
                  <div className="mb-0.5 flex items-center justify-between text-xs">
                    <span className="text-slate-700 dark:text-zinc-300">
                      {t.armatureVolts}
                    </span>
                    <span className="font-display font-medium tabular-nums text-[#87531d] dark:text-[#f4d7b0]">
                      {dcArmatureVolts} V
                    </span>
                  </div>
                  <input
                    type="range"
                    min={40}
                    max={240}
                    step={5}
                    value={dcArmatureVolts}
                    onChange={(e) => setDcArmatureVolts(Number(e.target.value))}
                    className="studio-slider w-full"
                  />
                </div>

                <div>
                  <div className="mb-0.5 flex items-center justify-between text-xs">
                    <span className="text-slate-700 dark:text-zinc-300">
                      {t.fieldCurrent}
                    </span>
                    <span className="font-display font-medium tabular-nums text-[#87531d] dark:text-[#f4d7b0]">
                      {dcFieldAmps.toFixed(1)} A
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0.8}
                    max={3.0}
                    step={0.1}
                    value={dcFieldAmps}
                    onChange={(e) => setDcFieldAmps(Number(e.target.value))}
                    className="studio-slider w-full"
                  />
                </div>

                <div>
                  <div className="mb-0.5 flex items-center justify-between text-xs">
                    <span className="text-slate-700 dark:text-zinc-300">
                      {t.loadCurrent}
                    </span>
                    <span className="font-display font-medium tabular-nums text-[#87531d] dark:text-[#f4d7b0]">
                      {dcLoadAmps} A
                    </span>
                  </div>
                  <input
                    type="range"
                    min={5}
                    max={65}
                    step={1}
                    value={dcLoadAmps}
                    onChange={(e) => setDcLoadAmps(Number(e.target.value))}
                    className="studio-slider w-full"
                  />
                </div>
              </div>

              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={toggleDcPolarityReversed}
                  className={`flex flex-1 items-center justify-center gap-1 rounded-xl border px-2 py-1.5 text-[11px] font-medium transition ${
                    dcPolarityReversed
                      ? 'border-[#9f6729]/60 bg-[#9f6729]/15 text-[#7c4d1b] dark:border-[#d9ab73]/60 dark:bg-[#d9ab73]/18 dark:text-[#f4d7b0]'
                      : 'border-black/10 bg-white/40 text-slate-700 hover:bg-white/70 dark:border-white/10 dark:bg-white/5 dark:text-zinc-300 dark:hover:text-white'
                  }`}
                >
                  <ArrowLeftRight className="h-3 w-3" />
                  <span>{dcPolarityReversed ? t.reversePol : t.fwdPol}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowFieldArrows(!showFieldArrows)}
                  className={`flex flex-1 items-center justify-center gap-1 rounded-xl border px-2 py-1.5 text-[11px] font-medium transition ${
                    showFieldArrows
                      ? 'border-[#9f6729]/50 bg-[#9f6729]/12 text-[#7c4d1b] dark:border-[#d9ab73]/50 dark:bg-[#d9ab73]/15 dark:text-[#f4d7b0]'
                      : 'border-black/10 bg-white/40 text-slate-400 dark:border-white/10 dark:bg-white/5 dark:text-zinc-400'
                  }`}
                >
                  <Eye className="h-3 w-3" />
                  <span>{t.bField}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowBrushSparks(!showBrushSparks)}
                  className={`flex flex-1 items-center justify-center gap-1 rounded-xl border px-2 py-1.5 text-[11px] font-medium transition ${
                    showBrushSparks
                      ? 'border-[#d9ab73]/50 bg-[#d9ab73]/15 text-[#7c4d1b] dark:text-[#f4d7b0]'
                      : 'border-black/10 bg-white/40 text-slate-400 dark:border-white/10 dark:bg-white/5 dark:text-zinc-400'
                  }`}
                >
                  <Sparkles className="h-3 w-3" />
                  <span>{t.commutatorSparks}</span>
                </button>
              </div>
            </>
          )}
        </motion.aside>
      )}
    </AnimatePresence>
  );
};
