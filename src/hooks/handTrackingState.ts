import { HandGestureType } from '../store/useMotorStore';

export interface HandPointerSharedState {
  detected: boolean;
  pointerX: number; // 0..1 normalized screen X
  pointerY: number; // 0..1 normalized screen Y
  gesture: HandGestureType;
  pinchEdge: boolean;
  dwellProgress: number; // 0..1
  hoveredPartName: string | null;
}

export const handPointerState: HandPointerSharedState = {
  detected: false,
  pointerX: 0.5,
  pointerY: 0.5,
  gesture: 'NONE',
  pinchEdge: false,
  dwellProgress: 0,
  hoveredPartName: null,
};
