import React from 'react';
import { getPartById } from '../../data/machineRegistry';
import { EndShieldGeometryGroup } from './FrontEndShield';
import { PartWrapper } from './PartWrapper';

export const RearEndShield: React.FC<{ partId?: string }> = ({
  partId = 'rear-shield',
}) => {
  const part = getPartById(partId)!;
  return (
    <PartWrapper part={part}>
      <EndShieldGeometryGroup direction={-1} />
    </PartWrapper>
  );
};
