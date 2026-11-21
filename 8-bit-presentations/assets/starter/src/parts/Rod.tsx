import { useMemo } from 'react';
import { Quaternion, Vector3 } from 'three';
import type { Vec3 } from '../presentation/types';

export function Rod({ from, to, radius = 0.06, color = '#bac4c9', segments = 8 }: { from: Vec3; to: Vec3; radius?: number; color?: string; segments?: number }) {
  const pose = useMemo(() => {
    const a = new Vector3(...from);
    const b = new Vector3(...to);
    const direction = b.clone().sub(a);
    return { center: a.add(b).multiplyScalar(0.5), length: direction.length(), rotation: new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), direction.normalize()) };
  }, [from[0], from[1], from[2], to[0], to[1], to[2]]);
  return <mesh position={pose.center} quaternion={pose.rotation} castShadow>
    <cylinderGeometry args={[radius, radius, pose.length, segments]} />
    <meshStandardMaterial color={color} roughness={0.62} metalness={0.25} flatShading />
  </mesh>;
}
