import React, { useRef } from 'react';
import { DcWorkingEffects } from '../scene/DcWorkingEffects';
import { HologramReticle } from '../scene/HologramReticle';
import { FrontEndShield } from './parts/FrontEndShield';
import { RearEndShield } from './parts/RearEndShield';
import { Shaft } from './parts/Shaft';
import { DcArmatureCore } from './parts/dc/DcArmatureCore';
import { DcArmatureWindings } from './parts/dc/DcArmatureWindings';
import { DcBrushGear } from './parts/dc/DcBrushGear';
import { DcCommutator } from './parts/dc/DcCommutator';
import { DcFieldPoles } from './parts/dc/DcFieldPoles';
import { DcFieldWindings } from './parts/dc/DcFieldWindings';
import { DcTerminalBox } from './parts/dc/DcTerminalBox';
import { DcYoke } from './parts/dc/DcYoke';

/**
 * Complete 11-part Shunt-Wound Brushed DC Motor assembly.
 * Shares `workingSpinRef` across ArmatureCore, ArmatureWindings, Commutator, Shaft, and DcWorkingEffects.
 */
export const DcMotorAssembly: React.FC = () => {
  const workingSpinRef = useRef(0);

  return (
    <group>
      <DcWorkingEffects workingSpinRef={workingSpinRef} />
      <HologramReticle />
      <DcYoke />
      <DcFieldPoles />
      <DcFieldWindings />
      <DcArmatureCore workingSpinRef={workingSpinRef} />
      <DcArmatureWindings workingSpinRef={workingSpinRef} />
      <DcCommutator workingSpinRef={workingSpinRef} />
      <DcBrushGear />
      <Shaft workingSpinRef={workingSpinRef} partId="dc-shaft" />
      <FrontEndShield partId="dc-front-shield" />
      <RearEndShield partId="dc-rear-shield" />
      <DcTerminalBox />
    </group>
  );
};
