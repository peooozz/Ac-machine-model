import React from 'react';
import { PARTS_BY_ID } from '../../data/parts';
import { EndShieldGeometryGroup } from './FrontEndShield';
import { PartWrapper } from './PartWrapper';

export const RearEndShield: React.FC = () => {
  const part = PARTS_BY_ID['rear-shield'];
  return (
    <PartWrapper part={part}>
      <EndShieldGeometryGroup direction={-1} />
    </PartWrapper>
  );
};
