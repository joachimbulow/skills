import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { DirectionalLight, Group, Vector3 } from 'three';

export function Stage({ tracking }: { tracking: Vector3 }) {
  const sunlight = useRef<DirectionalLight>(null);
  const sky = useRef<Group>(null);
  useFrame(() => {
    if (sunlight.current) {
      sunlight.current.position.set(tracking.x - 4, 8, 5);
      sunlight.current.target.position.set(tracking.x, 0, 0);
      sunlight.current.target.updateMatrixWorld();
    }
    if (sky.current) sky.current.position.x = tracking.x;
  });
  const stars = useMemo(() => {
    const points: number[] = [];
    let seed = 734;
    const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (let i = 0; i < 85; i++) points.push((random() - 0.5) * 28, random() * 12 - 2, -7 - random() * 4);
    return new Float32Array(points);
  }, []);
  return <><color attach="background" args={['#0b1019']} /><group name="persistent-stage">
    <ambientLight intensity={0.7} />
    <hemisphereLight args={['#a8c8df', '#342e46', 1.6]} />
    <directionalLight ref={sunlight} position={[-4, 8, 5]} intensity={3.2} color="#ffe0b1" castShadow shadow-mapSize={[1024, 1024]} shadow-camera-left={-9} shadow-camera-right={9} shadow-camera-top={7} shadow-camera-bottom={-7} shadow-bias={-0.0006} />
    <directionalLight position={[4, 3, -5]} intensity={2} color="#70c6d2" />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.03, 0]} receiveShadow>
      <circleGeometry args={[4.8, 64]} />
      <meshStandardMaterial color="#070c14" roughness={1} />
    </mesh>
    <group ref={sky}><points>
      <bufferGeometry><bufferAttribute attach="attributes-position" args={[stars, 3]} /></bufferGeometry>
      <pointsMaterial color="#647d90" size={0.035} sizeAttenuation />
    </points></group>
  </group></>;
}
