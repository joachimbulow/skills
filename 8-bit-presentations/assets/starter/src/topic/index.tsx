import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Group } from 'three';
import { Gear } from '../parts/Gear';
import { Rod } from '../parts/Rod';
import { useSpringPose } from '../presentation/motion';
import { focusView } from '../presentation/framing';
import type { SceneProps, Topic } from '../presentation/types';
import content from './content.json';

function Coupling({ step, running, reducedMotion, anchor, tracking }: SceneProps) {
  const shaft = useSpringPose({ position: step.id === 'explode' ? [0, 0, -1.4] : [0, 0, 0] }, { snap: reducedMotion });
  const gear = useSpringPose({ position: step.id === 'explode' ? [0, 0, 1.3] : [0, 0, 0] }, { snap: reducedMotion });
  const rotating = useRef<Group>(null);
  const shaftRotation = useRef<Group>(null);
  const elapsed = useRef(0);
  useFrame((_, dt) => {
    tracking.set(0, 0, 0);
    if (running && step.id !== 'explode') elapsed.current += Math.min(dt, 0.05);
    if (rotating.current) rotating.current.rotation.z = elapsed.current * 0.7;
    if (shaftRotation.current) shaftRotation.current.rotation.z = elapsed.current * 0.7;
    anchor.set(0.4, 1.7, 0.2);
    gear.current?.localToWorld(anchor);
  });
  return <group position={[-1.2, 0, 0]}>
    <group ref={shaft}>
      <group position={[0, 1.7, 0]} ref={shaftRotation}><Rod from={[0, 0, -2.2]} to={[0, 0, 0]} radius={0.16} color="#dfa66b" /><mesh position={[0.16, 0, -0.4]}><boxGeometry args={[0.07, 0.08, 0.5]} /><meshStandardMaterial color="#ecd4a4" /></mesh></group>
      <mesh position={[0, 1.7, -1.1]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.3, 0.3, 0.4, 12]} /><meshStandardMaterial color="#2e465a" flatShading /></mesh>
    </group>
    <group ref={gear}><group position={[0, 1.7, 0]} ref={rotating}><Gear radius={0.95} teeth={28} /></group></group>
    <Rod from={[0, 0.15, -1.1]} to={[0, 1.4, -1.1]} radius={0.13} color="#385064" />
    <mesh position={[0, 0.1, -1.1]} receiveShadow><boxGeometry args={[2.4, 0.2, 2.4]} /><meshStandardMaterial color="#263c4f" /></mesh>
  </group>;
}

export const topic: Topic = {
  content,
  steps: [
    { id: 'overview', label: 'The whole mechanism', section: 'coupling', camera: focusView([-1.2, 1.5, -0.65], [4, 2.5, 8], 8.5), anchor: [0, 1.7, 0] },
    { id: 'explode', label: 'Exploded view', section: 'coupling', camera: focusView([-1.2, 1.5, -1], [4.5, 2.5, 8], 11), anchor: [0, 1.7, 0] },
    { id: 'assemble', label: 'Working connection', section: 'coupling', camera: focusView([-1.2, 1.7, 0], [2.4, 1.6, 7], 5.5), anchor: [0, 1.7, 0] },
  ],
  Scene: Coupling,
};
