import { useLayoutEffect, useRef } from 'react';
import { InstancedMesh, Object3D } from 'three';

export function Gear({ radius = 0.4, teeth = 24, color = '#83cfc8' }: { radius?: number; teeth?: number; color?: string }) {
  const instances = useRef<InstancedMesh>(null);
  useLayoutEffect(() => {
    const dummy = new Object3D();
    for (let i = 0; i < teeth; i++) {
      const angle = i / teeth * Math.PI * 2;
      dummy.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius, 0);
      dummy.rotation.z = angle;
      dummy.updateMatrix();
      instances.current!.setMatrixAt(i, dummy.matrix);
    }
    instances.current!.instanceMatrix.needsUpdate = true;
  }, [radius, teeth]);
  return <group>
    <mesh rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[radius * 0.91, radius * 0.91, 0.055, teeth]} /><meshStandardMaterial color={color} metalness={0.35} roughness={0.5} flatShading /></mesh>
    <instancedMesh ref={instances} args={[undefined, undefined, teeth]} castShadow><boxGeometry args={[radius * 0.16, radius * 0.1, 0.065]} /><meshStandardMaterial color={color} metalness={0.35} roughness={0.5} /></instancedMesh>
    <mesh><torusGeometry args={[radius * 0.64, radius * 0.1, 4, teeth]} /><meshStandardMaterial color="#25343f" /></mesh>
    <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[radius * 0.2, radius * 0.2, 0.1, 8]} /><meshStandardMaterial color="#d7dee0" metalness={0.6} roughness={0.5} /></mesh>
  </group>;
}
