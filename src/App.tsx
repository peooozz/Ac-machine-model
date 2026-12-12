import React, { useEffect } from 'react';
import { ComponentInspector } from './components/ui/ComponentInspector';
import { HandTrackingOverlay } from './components/ui/HandTrackingOverlay';
import { HomePage } from './components/ui/HomePage';
import { LoadingOverlay } from './components/ui/LoadingOverlay';
import { NarrationCaptions } from './components/ui/NarrationCaptions';
import { SidePanel } from './components/ui/SidePanel';
import { TimelineBar } from './components/ui/TimelineBar';
import { TopBar } from './components/ui/TopBar';
import { WorkingHud } from './components/ui/WorkingHud';
import { useNarration } from './hooks/useNarration';
import { MotorScene } from './scene/MotorScene';
import { useMotorStore } from './store/useMotorStore';

export const App: React.FC = () => {
  const theme = useMotorStore((s) => s.theme);
  const page = useMotorStore((s) => s.page);
  const { voices, togglePlayPause, replay, skipNext, skipPrev } =
    useNarration();

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('dark', 'light');
    root.classList.add(theme);
  }, [theme]);

  if (page === 'home') {
    return (
      <main className="relative h-screen w-screen overflow-y-auto overflow-x-hidden select-none">
        <HomePage />
      </main>
    );
  }

  return (
    <main className="relative h-screen w-screen overflow-hidden select-none">
      {/* Fullscreen interactive Three.js canvas */}
      <MotorScene />

      {/* Glassmorphic HUD overlays */}
      <TopBar />
      <WorkingHud />
      <ComponentInspector
        onReplayNarration={replay}
        onSkipNext={skipNext}
        onSkipPrev={skipPrev}
      />
      <SidePanel />
      <NarrationCaptions
        voices={voices}
        onTogglePlayPause={togglePlayPause}
        onReplay={replay}
        onSkipNext={skipNext}
        onSkipPrev={skipPrev}
      />
      <TimelineBar />

      {/* Initial progress & intro assembly sequence */}
      <LoadingOverlay />
      <HandTrackingOverlay />
    </main>
  );
};

export default App;
