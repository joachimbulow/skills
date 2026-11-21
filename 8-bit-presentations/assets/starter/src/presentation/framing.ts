import type { CameraView, Vec3 } from './types';

// Upright orthographic shots: aim at the subject while reserving the right side
// for its explanation panel. The pan scales with the chosen world span.
export function focusView(focus: Vec3, offset: Vec3, span: number, screenX = 0.32): CameraView {
  const horizontal = Math.hypot(offset[0], offset[2]);
  const pan = span * (0.5 - screenX);
  const target: Vec3 = [focus[0] + offset[2] / horizontal * pan, focus[1], focus[2] - offset[0] / horizontal * pan];
  const position: Vec3 = [target[0] + offset[0], target[1] + offset[1], target[2] + offset[2]];
  return { position, target, span };
}
