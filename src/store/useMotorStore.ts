import { create } from 'zustand';
import { MOTOR_PARTS } from '../data/parts';

export type MotorMode = 'ASSEMBLED' | 'EXPLODED' | 'WORKING';
export type ThemeMode = 'dark' | 'light';

interface MotorState {
  // Lifecycle & Scene Mode
  theme: ThemeMode;
  loadingProgress: number;
  introComplete: boolean;
  mode: MotorMode;
  explodeAmount: number; // 0..1
  cutaway: boolean;
  cutawayDepth: number; // 0 (closed) .. 1 (deep 3/4 core reveal), default half = 0.52

  // Selection & Hover
  selectedPartId: string | null;
  hoveredPartId: string | null;
  showLabels: boolean;
  cameraResetNonce: number;

  // Guided Tour
  tourActive: boolean;
  tourIndex: number;

  // Working Mode Physics
  frequencyHz: 50 | 60;
  poles: 2 | 4 | 6 | 8;
  slipPercent: number; // 0..10
  phaseReversed: boolean; // Swap V & W phases to reverse rotation interactively
  showFieldArrows: boolean;
  showInducedCurrent: boolean;

  // Narration Preferences
  narrationMuted: boolean;
  narrationRate: number;
  selectedVoiceURI: string | null;
  narrationPlaying: boolean;
  narrationPaused: boolean;
  activeWordIndex: number;

  // Actions
  toggleTheme: () => void;
  setTheme: (theme: ThemeMode) => void;
  setLoadingProgress: (progress: number) => void;
  setIntroComplete: (done: boolean) => void;
  setMode: (mode: MotorMode) => void;
  setExplodeAmount: (val: number) => void;
  toggleCutaway: () => void;
  setCutaway: (enabled: boolean) => void;
  setCutawayDepth: (depth: number) => void;
  selectPart: (id: string | null) => void;
  setHoveredPart: (id: string | null) => void;
  setShowLabels: (show: boolean) => void;
  triggerCameraReset: () => void;

  startTour: () => void;
  stopTour: () => void;
  nextTourPart: () => void;
  prevTourPart: () => void;
  setTourIndex: (index: number) => void;

  setFrequencyHz: (f: 50 | 60) => void;
  setPoles: (p: 2 | 4 | 6 | 8) => void;
  setSlipPercent: (s: number) => void;
  togglePhaseReversed: () => void;
  setShowFieldArrows: (show: boolean) => void;
  setShowInducedCurrent: (show: boolean) => void;

  setNarrationMuted: (muted: boolean) => void;
  setNarrationRate: (rate: number) => void;
  setSelectedVoiceURI: (uri: string | null) => void;
  setNarrationState: (playing: boolean, paused: boolean) => void;
  setActiveWordIndex: (idx: number) => void;
}

export const useMotorStore = create<MotorState>((set, get) => ({
  theme: 'dark',
  loadingProgress: 0,
  introComplete: false,
  mode: 'ASSEMBLED',
  explodeAmount: 0,
  cutaway: false,
  cutawayDepth: 0.52,

  selectedPartId: null,
  hoveredPartId: null,
  showLabels: true,
  cameraResetNonce: 0,

  tourActive: false,
  tourIndex: 0,

  frequencyHz: 50,
  poles: 4,
  slipPercent: 2.7, // Matches 1460 RPM at 50 Hz, 4 poles (1500 * (1 - 0.0267) = 1460)
  phaseReversed: false,
  showFieldArrows: true,
  showInducedCurrent: true,

  narrationMuted: false,
  narrationRate: 1.0,
  selectedVoiceURI: null,
  narrationPlaying: false,
  narrationPaused: false,
  activeWordIndex: -1,

  toggleTheme: () =>
    set((s) => ({ theme: s.theme === 'dark' ? 'light' : 'dark' })),
  setTheme: (theme) => set({ theme }),
  setLoadingProgress: (loadingProgress) => set({ loadingProgress }),
  setIntroComplete: (introComplete) => set({ introComplete }),

  setMode: (mode) => {
    const updates: Partial<MotorState> = { mode };
    if (mode === 'ASSEMBLED') {
      updates.explodeAmount = 0;
      updates.cutaway = false;
    } else if (mode === 'EXPLODED') {
      updates.explodeAmount = 1;
    } else if (mode === 'WORKING') {
      updates.explodeAmount = 0;
      updates.tourActive = false;
      updates.selectedPartId = null;
      updates.cutaway = true;
      updates.cutawayDepth = 0.52;
    }
    set(updates);
  },

  setExplodeAmount: (val) => {
    const clamped = Math.max(0, Math.min(1, val));
    const currentMode = get().mode;
    let nextMode: MotorMode = currentMode;
    if (clamped > 0.02) {
      nextMode = 'EXPLODED';
    } else if (currentMode === 'EXPLODED') {
      nextMode = 'ASSEMBLED';
    }
    set({ explodeAmount: clamped, mode: nextMode });
  },

  toggleCutaway: () =>
    set((s) => ({
      cutaway: !s.cutaway,
      cutawayDepth: !s.cutaway && s.cutawayDepth < 0.15 ? 0.52 : s.cutawayDepth,
    })),

  setCutaway: (cutaway) => set({ cutaway }),

  setCutawayDepth: (depth) => {
    const clamped = Math.max(0, Math.min(1, depth));
    set({
      cutawayDepth: clamped,
      cutaway: clamped > 0.03,
    });
  },

  selectPart: (id) => {
    if (!id) {
      set({ selectedPartId: null, tourActive: false, activeWordIndex: -1 });
      return;
    }
    const idx = MOTOR_PARTS.findIndex((p) => p.id === id);
    set({
      selectedPartId: id,
      tourIndex: idx >= 0 ? idx : get().tourIndex,
      activeWordIndex: -1,
    });
  },

  setHoveredPart: (hoveredPartId) => set({ hoveredPartId }),
  setShowLabels: (showLabels) => set({ showLabels }),
  triggerCameraReset: () =>
    set((s) => ({
      selectedPartId: null,
      tourActive: false,
      cameraResetNonce: s.cameraResetNonce + 1,
    })),

  startTour: () => {
    const first = MOTOR_PARTS[0];
    set({
      tourActive: true,
      tourIndex: 0,
      mode: 'EXPLODED',
      explodeAmount: 1,
      cutaway: false,
      selectedPartId: first.id,
      activeWordIndex: -1,
    });
  },

  stopTour: () =>
    set({
      tourActive: false,
      narrationPlaying: false,
      narrationPaused: false,
      activeWordIndex: -1,
    }),

  nextTourPart: () => {
    const { tourIndex } = get();
    const nextIdx = tourIndex + 1;
    if (nextIdx >= MOTOR_PARTS.length) {
      set({
        tourActive: false,
        selectedPartId: null,
        activeWordIndex: -1,
      });
      return;
    }
    set({
      tourIndex: nextIdx,
      selectedPartId: MOTOR_PARTS[nextIdx].id,
      activeWordIndex: -1,
    });
  },

  prevTourPart: () => {
    const { tourIndex } = get();
    const prevIdx = Math.max(0, tourIndex - 1);
    set({
      tourIndex: prevIdx,
      selectedPartId: MOTOR_PARTS[prevIdx].id,
      activeWordIndex: -1,
    });
  },

  setTourIndex: (index) => {
    const clamped = Math.max(0, Math.min(MOTOR_PARTS.length - 1, index));
    set({
      tourIndex: clamped,
      selectedPartId: MOTOR_PARTS[clamped].id,
      activeWordIndex: -1,
    });
  },

  setFrequencyHz: (frequencyHz) => set({ frequencyHz }),
  setPoles: (poles) => set({ poles }),
  setSlipPercent: (slipPercent) =>
    set({ slipPercent: Math.max(0, Math.min(10, slipPercent)) }),
  togglePhaseReversed: () =>
    set((s) => ({ phaseReversed: !s.phaseReversed })),
  setShowFieldArrows: (showFieldArrows) => set({ showFieldArrows }),
  setShowInducedCurrent: (showInducedCurrent) => set({ showInducedCurrent }),

  setNarrationMuted: (narrationMuted) => set({ narrationMuted }),
  setNarrationRate: (narrationRate) => set({ narrationRate }),
  setSelectedVoiceURI: (selectedVoiceURI) => set({ selectedVoiceURI }),
  setNarrationState: (narrationPlaying, narrationPaused) =>
    set({ narrationPlaying, narrationPaused }),
  setActiveWordIndex: (activeWordIndex) => set({ activeWordIndex }),
}));

/** Pure electrical physics helpers for Working Mode */
export function computeMotorPhysics(
  frequencyHz: number,
  poles: number,
  slipPercent: number
) {
  const s = slipPercent / 100;
  const syncRpm = (120 * frequencyHz) / poles;
  const rotorRpm = syncRpm * (1 - s);
  const slipHz = s * frequencyHz;
  const sMax = 0.14;
  const relativeTorque =
    s <= 0.0001
      ? 0
      : ((2 * s * sMax) / (s * s + sMax * sMax)) * 100;

  return {
    syncRpm,
    rotorRpm,
    slipHz,
    relativeTorque,
  };
}
