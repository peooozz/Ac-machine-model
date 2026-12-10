import React, { useRef } from 'react';
import { CoolingFan } from './parts/CoolingFan';
import { FanCover } from './parts/FanCover';
import { FrontEndShield } from './parts/FrontEndShield';
import { RearEndShield } from './parts/RearEndShield';
import { RotorCore } from './parts/RotorCore';
import { Shaft } from './parts/Shaft';
import { SquirrelCage } from './parts/SquirrelCage';
import { StatorCore } from './parts/StatorCore';
import { StatorFrame } from './parts/StatorFrame';
import { StatorWindings } from './parts/StatorWindings';
import { TerminalBox } from './parts/TerminalBox';
import { HologramReticle } from '../scene/HologramReticle';
import { WorkingEffects } from '../scene/WorkingEffects';

/**
 * Complete 11-part 3-phase squirrel-cage induction motor assembly.
 * Shares a synchronized rotor angular accumulator (`workingSpinRef`) across
 * RotorCore, SquirrelCage, Shaft, CoolingFan, and WorkingEffects.
 */
export const MotorAssembly: React.FC = () => {
  const workingSpinRef = useRef(0);

  return (
    <group>
      <WorkingEffects workingSpinRef={workingSpinRef} />
      <HologramReticle />
      <StatorFrame />
      <StatorCore />
      <StatorWindings />
      <RotorCore workingSpinRef={workingSpinRef} />
      <SquirrelCage workingSpinRef={workingSpinRef} />
      <Shaft workingSpinRef={workingSpinRef} />
      <FrontEndShield />
      <RearEndShield />
      <CoolingFan workingSpinRef={workingSpinRef} />
      <FanCover />
      <TerminalBox />
    </group>
  );
};
