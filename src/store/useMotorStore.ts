import { create } from 'zustand';
import { Language } from '../data/i18n';
import { getMachineParts, MachineType } from '../data/machineRegistry';

export type MotorMode = 'ASSEMBLED' | 'EXPLODED' | 'WORKING';
export type ThemeMode = 'dark' | 'light';
export type AppPage = 'home' | 'viewer';
export type CameraFacing = 'user' | 'environment';
export type HandGestureType = 'NONE' | 'OPEN_PALM' | 'CLOSED_FIST' | 'POINT_INDEX';

interface MotorState {
  // Navigation & Global Preferences
  page: AppPage;
  machineType: MachineType;
  language: Language;
  theme: ThemeMode;

  // Lifecycle & Scene Mode
  loadingProgress: number;
  introComplete: boolean;
  mode: MotorMode;
  explodeAmount: number; // 0..1
  cutaway: boolean;
  cutawayDepth: number; // 0..1

  // Selection & Hover
  selectedPartId: string | null;
  hoveredPartId: string | null;
  showLabels: boolean;
  cameraResetNonce: number;

  // Guided Tour
  tourActive: boolean;
  tourIndex: number;

  // AC Working Mode Physics
  frequencyHz: 50 | 60;
  poles: 2 | 4 | 6 | 8;
  slipPercent: number; // 0..10
  phaseReversed: boolean;
  showFieldArrows: boolean;
  showInducedCurrent: boolean;

  // DC Working Mode Physics
  dcArmatureVolts: number; // 40..240 V
  dcFieldAmps: number; // 0.8..3.0 A
  dcLoadAmps: number; // 5..65 A
  dcPolarityReversed: boolean;
  showBrushSparks: boolean;

  // Hand Tracking Camera Mode
  handTrackingEnabled: boolean;
  cameraFacing: CameraFacing;
  handGesture: HandGestureType;
  handStatusMessage: string | null;

  // Narration Preferences
  narrationMuted: boolean;
  narrationRate: number;
  selectedVoiceURI: string | null;
  narrationPlaying: boolean;
  narrationPaused: boolean;
  activeWordIndex: number;

  // Actions
  enterMachine: (machineType: MachineType) => void;
  goHome: () => void;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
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

  setDcArmatureVolts: (v: number) => void;
  setDcFieldAmps: (a: number) => void;
  setDcLoadAmps: (a: number) => void;
  toggleDcPolarityReversed: () => void;
  setShowBrushSparks: (show: boolean) => void;

  setHandTrackingEnabled: (enabled: boolean) => void;
  setCameraFacing: (facing: CameraFacing) => void;
  setHandGesture: (gesture: HandGestureType) => void;
  setHandStatusMessage: (msg: string | null) => void;

  setNarrationMuted: (muted: boolean) => void;
  setNarrationRate: (rate: number) => void;
  setSelectedVoiceURI: (uri: string | null) => void;
  setNarrationState: (playing: boolean, paused: boolean) => void;
  setActiveWordIndex: (idx: number) => void;
}

export const useMotorStore = create<MotorState>((set, get) => ({
  page: 'home',
  machineType: 'ac',
  language: 'en',
  theme: 'dark',

  loadingProgress: 100,
  introComplete: true,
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
  slipPercent: 2.7,
  phaseReversed: false,
  showFieldArrows: true,
  showInducedCurrent: true,

  dcArmatureVolts: 220,
  dcFieldAmps: 2.4,
  dcLoadAmps: 28,
  dcPolarityReversed: false,
  showBrushSparks: true,

  handTrackingEnabled: false,
  cameraFacing: 'user',
  handGesture: 'NONE',
  handStatusMessage: null,

  narrationMuted: false,
  narrationRate: 1.0,
  selectedVoiceURI: null,
  narrationPlaying: false,
  narrationPaused: false,
  activeWordIndex: -1,

  enterMachine: (machineType) =>
    set((s) => ({
      page: 'viewer',
      machineType,
      loadingProgress: 0,
      introComplete: false,
      mode: 'ASSEMBLED',
      explodeAmount: 0,
      cutaway: false,
      selectedPartId: null,
      hoveredPartId: null,
      tourActive: false,
      tourIndex: 0,
      narrationPlaying: false,
      narrationPaused: false,
      activeWordIndex: -1,
      cameraResetNonce: s.cameraResetNonce + 1,
    })),

  goHome: () =>
    set({
      page: 'home',
      handTrackingEnabled: false,
      handGesture: 'NONE',
      selectedPartId: null,
      hoveredPartId: null,
      tourActive: false,
      narrationPlaying: false,
      narrationPaused: false,
      activeWordIndex: -1,
    }),

  setLanguage: (language) => set({ language, activeWordIndex: -1 }),
  toggleLanguage: () =>
    set((s) => ({
      language: s.language === 'en' ? 'hi' : 'en',
      activeWordIndex: -1,
    })),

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
    const parts = getMachineParts(get().machineType);
    const idx = parts.findIndex((p) => p.id === id);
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
    const parts = getMachineParts(get().machineType);
    const first = parts[0];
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
    const { tourIndex, machineType } = get();
    const parts = getMachineParts(machineType);
    const nextIdx = tourIndex + 1;
    if (nextIdx >= parts.length) {
      set({
        tourActive: false,
        selectedPartId: null,
        activeWordIndex: -1,
      });
      return;
    }
    set({
      tourIndex: nextIdx,
      selectedPartId: parts[nextIdx].id,
      activeWordIndex: -1,
    });
  },

  prevTourPart: () => {
    const { tourIndex, machineType } = get();
    const parts = getMachineParts(machineType);
    const prevIdx = Math.max(0, tourIndex - 1);
    set({
      tourIndex: prevIdx,
      selectedPartId: parts[prevIdx].id,
      activeWordIndex: -1,
    });
  },

  setTourIndex: (index) => {
    const parts = getMachineParts(get().machineType);
    const clamped = Math.max(0, Math.min(parts.length - 1, index));
    set({
      tourIndex: clamped,
      selectedPartId: parts[clamped].id,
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

  setDcArmatureVolts: (dcArmatureVolts) =>
    set({ dcArmatureVolts: Math.max(40, Math.min(240, dcArmatureVolts)) }),
  setDcFieldAmps: (dcFieldAmps) =>
    set({ dcFieldAmps: Math.max(0.8, Math.min(3.0, dcFieldAmps)) }),
  setDcLoadAmps: (dcLoadAmps) =>
    set({ dcLoadAmps: Math.max(5, Math.min(65, dcLoadAmps)) }),
  toggleDcPolarityReversed: () =>
    set((s) => ({ dcPolarityReversed: !s.dcPolarityReversed })),
  setShowBrushSparks: (showBrushSparks) => set({ showBrushSparks }),

  setHandTrackingEnabled: (handTrackingEnabled) =>
    set({
      handTrackingEnabled,
      handGesture: handTrackingEnabled ? 'NONE' : 'NONE',
      handStatusMessage: null,
    }),
  setCameraFacing: (cameraFacing) => set({ cameraFacing }),
  setHandGesture: (handGesture) => set({ handGesture }),
  setHandStatusMessage: (handStatusMessage) => set({ handStatusMessage }),

  setNarrationMuted: (narrationMuted) => set({ narrationMuted }),
  setNarrationRate: (narrationRate) => set({ narrationRate }),
  setSelectedVoiceURI: (selectedVoiceURI) => set({ selectedVoiceURI }),
  setNarrationState: (narrationPlaying, narrationPaused) =>
    set({ narrationPlaying, narrationPaused }),
  setActiveWordIndex: (activeWordIndex) => set({ activeWordIndex }),
}));

/** Pure electrical physics helpers for AC Induction Motor */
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

/** Pure electrical physics helpers for Shunt-Wound DC Motor */
export function computeDcMotorPhysics(
  armatureVolts: number,
  fieldAmps: number,
  loadAmps: number
) {
  const Ra = 0.45; // Armature winding + brush drop resistance (Ohms)
  const backEmf = Math.max(0, armatureVolts - loadAmps * Ra);
  const ratedEb = 220 - 28 * Ra;
  const ratedIf = 2.4;
  const ratedRpm = 1500;
  // Speed N ∝ Eb / Φ (flux roughly proportional to field current If)
  const speedRpm = Math.min(
    3600,
    ratedRpm * (backEmf / ratedEb) * (ratedIf / Math.max(0.6, fieldAmps))
  );
  // Torque T ∝ Φ · Ia
  const relativeTorque = Math.min(
    100,
    ((fieldAmps / ratedIf) * (loadAmps / 55)) * 100
  );
  const shaftPowerKw = (backEmf * loadAmps) / 1000;

  return {
    backEmf,
    speedRpm,
    relativeTorque,
    shaftPowerKw,
  };
}
