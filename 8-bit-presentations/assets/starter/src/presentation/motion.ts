import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type { Group } from 'three';
import type { Vec3 } from './types';

export type Pose = { position: Vec3; rotation?: Vec3; scale?: Vec3 };
export const STILL: Pose = { position: [0, 0, 0] };

// Substeps keep this spring stable after slow frames or a hidden browser tab.
export function spring(value: number, velocity: number, goal: number, dt: number, stiffness = 190, damping = 22) {
  const steps = Math.max(1, Math.ceil(Math.min(dt, 0.05) / (1 / 120)));
  const h = Math.min(dt, 0.05) / steps;
  for (let i = 0; i < steps; i++) {
    velocity += ((goal - value) * stiffness - velocity * damping) * h;
    value += velocity * h;
  }
  if (Math.abs(goal - value) < 0.0001 && Math.abs(velocity) < 0.0001) return [goal, 0];
  return [value, velocity];
}

export function useSpringPose(goal: Pose, options: { initial?: Pose; snap?: boolean; damping?: number } = {}) {
  const group = useRef<Group>(null);
  const initial = options.initial ?? goal;
  const values = useRef([...initial.position, ...(initial.rotation ?? [0, 0, 0]), ...(initial.scale ?? [1, 1, 1])]);
  const velocities = useRef(Array<number>(9).fill(0));
  const targets = [...goal.position, ...(goal.rotation ?? [0, 0, 0]), ...(goal.scale ?? [1, 1, 1])];
  useFrame((_, dt) => {
    if (!group.current) return;
    for (let i = 0; i < 9; i++) {
      if (options.snap) {
        values.current[i] = targets[i];
        velocities.current[i] = 0;
      } else {
        [values.current[i], velocities.current[i]] = spring(values.current[i], velocities.current[i], targets[i], dt, 190, options.damping ?? 22);
      }
    }
    const v = values.current;
    group.current.position.set(v[0], v[1], v[2]);
    group.current.rotation.set(v[3], v[4], v[5]);
    group.current.scale.set(Math.max(0.02, v[6]), Math.max(0.02, v[7]), Math.max(0.02, v[8]));
    group.current.updateMatrixWorld();
  });
  return group;
}

// Withdrawal/insertion uses the attachment axis; the outer segment gives the
// exploded view room to present the part. A single progress value is reversible.
export function useAssemblyPose(exploded: boolean, display: Vec3, axis: Vec3, clearance: number, snap: boolean) {
  const group = useRef<Group>(null);
  const progress = useRef(exploded ? 1 : 0);
  const velocity = useRef(0);
  useFrame((_, dt) => {
    // Keep the authored pose ready while the part is unmounted, so it can
    // enter along the same attachment path when its explanation begins.
    if (snap) { progress.current = exploded ? 1 : 0; velocity.current = 0; }
    else [progress.current, velocity.current] = spring(progress.current, velocity.current, exploded ? 1 : 0, dt, 95, 19);
    if (!group.current) return;
    const p = Math.max(0, Math.min(1, progress.current));
    if (p < 0.42) {
      group.current.position.set(axis[0] * clearance * p / 0.42, axis[1] * clearance * p / 0.42, axis[2] * clearance * p / 0.42);
    } else {
      const t = (p - 0.42) / 0.58;
      const ease = t * t * (3 - 2 * t);
      group.current.position.set(...display.map((v, i) => axis[i] * clearance + (v - axis[i] * clearance) * ease) as Vec3);
    }
    group.current.updateMatrixWorld();
  });
  return group;
}
