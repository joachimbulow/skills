import { useMemo, useRef, type RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import { InstancedMesh, Object3D, Vector3 } from 'three';

// An external-tangent belt path. Works for chains, belts, and conveyor loops.
export function makeBelt(a: [number, number], ra: number, b: [number, number], rb: number) {
  const distance = Math.hypot(b[0] - a[0], b[1] - a[1]);
  if (distance <= Math.abs(ra - rb) || ra <= 0 || rb <= 0) throw new Error('A belt needs separate pulleys with positive radii.');
  const direction = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const alpha = Math.acos((ra - rb) / distance);
  const points: [number, number][] = [];
  const onCircle = (center: [number, number], r: number, angle: number): [number, number] => [center[0] + Math.cos(angle) * r, center[1] + Math.sin(angle) * r];
  const top = direction - alpha;
  const bottom = direction + alpha;
  points.push(onCircle(a, ra, top), onCircle(b, rb, top));
  for (let i = 1; i <= 64; i++) points.push(onCircle(b, rb, top + (bottom - top) * i / 64));
  points.push(onCircle(a, ra, bottom));
  for (let i = 1; i <= 64; i++) points.push(onCircle(a, ra, bottom + (top + Math.PI * 2 - bottom) * i / 64));
  const cumulative = [0];
  for (let i = 1; i < points.length; i++) cumulative.push(cumulative[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
  const length = cumulative[cumulative.length - 1];
  return { length, sample(distanceAlong: number, target: Vector3, z = 0) {
    const s = ((distanceAlong % length) + length) % length;
    let low = 0;
    let high = cumulative.length - 1;
    while (high - low > 1) { const mid = (low + high) >> 1; if (cumulative[mid] <= s) low = mid; else high = mid; }
    const t = (s - cumulative[low]) / (cumulative[high] - cumulative[low]);
    const from = points[low];
    const to = points[high];
    target.set(from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t, z);
    return Math.atan2(to[1] - from[1], to[0] - from[0]);
  } };
}

export function BeltLoop({ a, b, ra, rb, phase, z = 0.23, color = '#a8bac5' }: { a: [number, number]; b: [number, number]; ra: number; rb: number; phase: RefObject<number>; z?: number; color?: string }) {
  const belt = useMemo(() => makeBelt(a, ra, b, rb), [a[0], a[1], b[0], b[1], ra, rb]);
  const count = Math.ceil(belt.length / 0.072);
  const instances = useRef<InstancedMesh>(null);
  const dummy = useRef(new Object3D());
  useFrame(() => {
    if (!instances.current) return;
    for (let i = 0; i < count; i++) {
      dummy.current.rotation.z = belt.sample(i / count * belt.length + phase.current, dummy.current.position, z);
      dummy.current.updateMatrix();
      instances.current.setMatrixAt(i, dummy.current.matrix);
    }
    instances.current.instanceMatrix.needsUpdate = true;
    // Bounds stay constant while links move along this fixed local path.
    if (!instances.current.boundingSphere) instances.current.computeBoundingSphere();
  });
  return <instancedMesh ref={instances} args={[undefined, undefined, count]} castShadow><boxGeometry args={[belt.length / count * 0.83, 0.031, 0.055]} /><meshStandardMaterial color={color} roughness={0.5} metalness={0.5} /></instancedMesh>;
}
