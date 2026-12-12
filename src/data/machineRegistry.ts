import { DC_MOTOR_PARTS, DC_PARTS_BY_ID } from './dcParts';
import { AC_PARTS_BY_ID, MOTOR_PARTS, MotorPartData } from './parts';

export type MachineType = 'ac' | 'dc';

export const ALL_PARTS_BY_ID: Record<string, MotorPartData> = {
  ...AC_PARTS_BY_ID,
  ...DC_PARTS_BY_ID,
};

export function getMachineParts(machineType: MachineType): MotorPartData[] {
  return machineType === 'dc' ? DC_MOTOR_PARTS : MOTOR_PARTS;
}

export function getPartById(id: string | null): MotorPartData | null {
  if (!id) return null;
  return ALL_PARTS_BY_ID[id] ?? null;
}
