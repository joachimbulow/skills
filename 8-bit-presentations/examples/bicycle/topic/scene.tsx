import { useEffect, useLayoutEffect, useMemo, useRef, type RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import { ExtrudeGeometry, Group, InstancedMesh, Object3D, Shape, Vector3 } from 'three';
import { BeltLoop } from '@core/parts/BeltLoop';
import { Gear } from '@core/parts/Gear';
import { Rod } from '@core/parts/Rod';
import { useAssemblyPose } from '@core/presentation/motion';
import type { SceneProps, Vec3 } from '@core/presentation/types';
import content from './content.json';

const REAR: Vec3 = [-1.72, 0.95, 0];
const FRONT: Vec3 = [1.7, 0.95, 0];
const CRANK: Vec3 = [-0.4, 1.08, 0];
const SEAT: Vec3 = [-0.92, 2.4, 0];
const HEAD: Vec3 = [1.07, 2.48, 0];
const HEAD_BOTTOM: Vec3 = [1.24, 2.06, 0];
const STEER_AXIS = new Vector3(...HEAD).sub(new Vector3(...HEAD_BOTTOM)).normalize();
const SEAT_AXIS = new Vector3(...SEAT).sub(new Vector3(...CRANK)).normalize().toArray() as Vec3;
export const WHEEL_RADIUS = 0.92;
export const FRONT_GEAR_RADIUS = 0.32;
export const REAR_GEAR_RADIUS = 0.12;
const GEAR_RATIO = FRONT_GEAR_RADIUS / REAR_GEAR_RADIUS;
const ORANGE = '#d8874c';
const CREAM = '#ddd2b7';

export function BicycleScene(props: SceneProps) {
  return props.step.section === 'ride' ? <Ride {...props} /> : <Workshop {...props} />;
}

function Workshop(props: SceneProps) {
  useFrame(() => props.tracking.set(0, 0, 0));
  return <group name="assembly-workshop">
    <Bicycle {...props} />
    <Rod from={[-0.4, 0.08, 0]} to={[-0.4, 0.85, 0]} radius={0.08} color="#30495a" />
    <Rod from={[-0.4, 0.83, -0.25]} to={[-0.4, 0.83, 0.25]} radius={0.075} color="#415968" />
    <mesh position={[-0.4, 0.04, 0]} castShadow><boxGeometry args={[1.3, 0.08, 0.7]} /><meshStandardMaterial color="#30495a" /></mesh>
  </group>;
}

function Bicycle({ step, running, reducedMotion, anchor, travel }: SceneProps & { travel?: RefObject<number> }) {
  const root = useRef<Group>(null);
  const steeringPivot = useRef<Group>(null);
  const frontPivot = useRef<Group>(null);
  const crank = useRef<Group>(null);
  const rearGear = useRef<Group>(null);
  const elapsed = useRef(0);
  const crankAngle = useRef(0);
  const wheelAngle = useRef(0);
  const frontWheelAngle = useRef(0);
  const chainPhase = useRef(0);
  const current = content.parts.indexOf(step.id);
  const split = (part: string) => {
    if (!content.parts.includes(part) || step.id === 'overview' || step.id === 'ready' || travel) return false;
    if (step.id === 'explode') return part !== 'frame';
    return content.parts.indexOf(part) > current;
  };
  const shown = (part: string) => step.id === 'explode' || !split(part);
  const steering = useAssemblyPose(split('steering'), [1.25, 1.0, -0.45], STEER_AXIS.toArray() as Vec3, 0.65, reducedMotion);
  const rear = useAssemblyPose(split('wheels'), [-0.65, -0.13, 0.9], [0, 0, 1], 0.5, reducedMotion);
  const front = useAssemblyPose(split('wheels'), [0.6, -0.13, 1.1], [0, 0, 1], 0.5, reducedMotion);
  const drive = useAssemblyPose(split('drivetrain'), [-0.05, -0.18, 1.25], [0, 0, 1], 0.65, reducedMotion);
  const saddle = useAssemblyPose(split('saddle'), [-0.7, 1.0, 0], SEAT_AXIS, 0.65, reducedMotion);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    if (running) elapsed.current += dt;
    if (travel) {
      if (root.current) root.current.position.x = travel.current;
      wheelAngle.current = -travel.current / WHEEL_RADIUS;
      frontWheelAngle.current = wheelAngle.current;
      crankAngle.current = wheelAngle.current / GEAR_RATIO;
    } else if (running && ['overview', 'drivetrain', 'ready'].includes(step.id)) {
      crankAngle.current -= dt * (step.id === 'overview' ? 0.65 : 2.1);
      wheelAngle.current = crankAngle.current * GEAR_RATIO;
    } else if (running && step.id === 'wheels') {
      wheelAngle.current -= dt * 0.65;
      frontWheelAngle.current -= dt * 0.65;
    }
    chainPhase.current = crankAngle.current * FRONT_GEAR_RADIUS;
    if (crank.current) crank.current.rotation.z = crankAngle.current;
    if (rearGear.current) rearGear.current.rotation.z = crankAngle.current * GEAR_RATIO;
    const steer = running && step.id === 'steering' ? Math.sin(elapsed.current * 0.9) * 0.3 : 0;
    steeringPivot.current?.quaternion.setFromAxisAngle(STEER_AXIS, steer);
    frontPivot.current?.quaternion.setFromAxisAngle(STEER_AXIS, split('wheels') ? 0 : steer);
    const selected = step.id === 'steering' ? steering.current : step.id === 'wheels' ? front.current : step.id === 'drivetrain' ? drive.current : step.id === 'saddle' ? saddle.current : root.current;
    anchor.set(...step.anchor);
    root.current?.updateMatrixWorld(true);
    selected?.localToWorld(anchor);
  }, -1);

  return <group ref={root} name="bicycle">
    <group name="part:frame"><Frame /></group>
    {shown('steering') && <group ref={steering} name="part:steering"><group position={HEAD} ref={steeringPivot}><group position={[-HEAD[0], -HEAD[1], 0]}><ForkAndHandlebars /></group></group></group>}
    {shown('wheels') && <group name="part:wheels">
      <group ref={rear}><Wheel center={REAR} angle={wheelAngle} /></group>
      <group ref={front}><group position={HEAD} ref={frontPivot}><group position={[-HEAD[0], -HEAD[1], 0]}><Wheel center={FRONT} angle={frontWheelAngle} /></group></group></group>
    </group>}
    {shown('drivetrain') && <group ref={drive} name="part:drivetrain">
      <group position={[CRANK[0], CRANK[1], 0.23]} ref={crank}>
        <Gear radius={FRONT_GEAR_RADIUS} teeth={32} color="#baafa0" />
        <Rod from={[0, 0, 0.08]} to={[0, -0.43, 0.08]} radius={0.045} color="#c2c7c8" />
        <Rod from={[0, 0, -0.46]} to={[0, 0.43, -0.46]} radius={0.045} color="#c2c7c8" />
        <Pedal position={[0, -0.43, 0.22]} counterRotation={crankAngle} />
        <Pedal position={[0, 0.43, -0.6]} counterRotation={crankAngle} />
      </group>
      <group position={[REAR[0], REAR[1], 0.23]} ref={rearGear}><Gear radius={REAR_GEAR_RADIUS} teeth={12} color="#b9bdb9" /></group>
      <BeltLoop a={[CRANK[0], CRANK[1]]} b={[REAR[0], REAR[1]]} ra={FRONT_GEAR_RADIUS} rb={REAR_GEAR_RADIUS} phase={chainPhase} />
      <Rod from={[CRANK[0], CRANK[1], -0.3]} to={[CRANK[0], CRANK[1], 0.35]} radius={0.072} color="#909caa" />
    </group>}
    {shown('saddle') && <group ref={saddle} name="part:saddle"><Saddle /></group>}
  </group>;
}

function Frame() {
  return <group>
    <Rod from={CRANK} to={SEAT} radius={0.082} color={ORANGE} />
    <Rod from={SEAT} to={HEAD} radius={0.075} color={ORANGE} />
    <Rod from={CRANK} to={HEAD_BOTTOM} radius={0.092} color={ORANGE} />
    <Rod from={HEAD_BOTTOM} to={HEAD} radius={0.108} color={ORANGE} />
    {[-1, 1].map(side => <group key={side}>
      <Rod from={[REAR[0], REAR[1], side * 0.12]} to={[SEAT[0], SEAT[1] - 0.1, side * 0.065]} radius={0.043} color={ORANGE} />
      <Rod from={[REAR[0], REAR[1], side * 0.12]} to={[CRANK[0], CRANK[1], side * 0.13]} radius={0.055} color={ORANGE} />
      <Rod from={[REAR[0] - 0.04, REAR[1] - 0.07, side * 0.12]} to={[REAR[0] + 0.04, REAR[1] + 0.07, side * 0.12]} radius={0.082} color="#888d8b" />
    </group>)}
    <Rod from={[CRANK[0], CRANK[1], -0.18]} to={[CRANK[0], CRANK[1], 0.18]} radius={0.128} color="#bdbbb0" />
    <Rod from={[HEAD[0], HEAD[1], -0.13]} to={[HEAD[0], HEAD[1], 0.13]} radius={0.04} color="#bdc9cc" />
    <Rod from={[-0.93, 2.41, -0.065]} to={[-0.93, 2.41, 0.065]} radius={0.098} color="#303c48" />
    <mesh position={[0.2, 1.83, 0]} rotation={[0, 0, 0.53]}><boxGeometry args={[0.42, 0.22, 0.12]} /><meshStandardMaterial color="#9ccac5" roughness={0.55} /></mesh>
    <Rod from={[-0.6, 1.4, 0]} to={[-0.71, 1.76, 0]} radius={0.10} color={CREAM} />
    <Rod from={[-0.69, 1.72, 0]} to={[-0.73, 1.84, 0]} radius={0.063} color="#506675" />
  </group>;
}

function ForkAndHandlebars() {
  return <group>
    <Rod from={HEAD_BOTTOM} to={[1.00, 2.66, 0]} radius={0.061} color="#a6adb0" />
    {[-1, 1].map(side => <group key={side}>
      <Rod from={[HEAD_BOTTOM[0], HEAD_BOTTOM[1], side * 0.15]} to={[1.43, 1.48, side * 0.17]} radius={0.054} color={CREAM} />
      <Rod from={[1.43, 1.48, side * 0.17]} to={[FRONT[0], FRONT[1], side * 0.16]} radius={0.049} color={CREAM} />
      <Rod from={[FRONT[0], FRONT[1] - 0.06, side * 0.16]} to={[FRONT[0], FRONT[1] + 0.06, side * 0.16]} radius={0.078} color="#7d8995" />
      <Rod from={[0.86, 2.74, side * 0.29]} to={[0.94, 2.74, side * 0.53]} radius={0.065} color="#23313c" />
      <Rod from={[0.95, 2.7, side * 0.38]} to={[1.07, 2.62, side * 0.38]} radius={0.017} color="#9aa9b2" />
    </group>)}
    <Rod from={[1.0, 2.66, 0]} to={[0.86, 2.74, 0]} radius={0.058} color="#99a6ac" />
    <Rod from={[0.86, 2.74, -0.39]} to={[0.86, 2.74, 0.39]} radius={0.043} color="#b9c2c6" />
    <Rod from={[1.18, 2.18, -0.22]} to={[1.18, 2.18, 0.22]} radius={0.035} color="#556877" />
    <Rod from={[1.22, 2.0, 0.13]} to={[1.09, 2.48, 0.25]} radius={0.01} color="#18242f" />
  </group>;
}

function Wheel({ center, angle }: { center: Vec3; angle: RefObject<number> }) {
  const spin = useRef<Group>(null);
  const spokes = useRef<InstancedMesh>(null);
  const treads = useRef<InstancedMesh>(null);
  useLayoutEffect(() => {
    const dummy = new Object3D();
    for (let i = 0; i < 32; i++) {
      const a = i / 32 * Math.PI * 2;
      dummy.position.set(Math.cos(a) * 0.435, Math.sin(a) * 0.435, i % 2 ? 0.045 : -0.045);
      dummy.rotation.set(0, 0, a - Math.PI / 2);
      dummy.updateMatrix();
      spokes.current!.setMatrixAt(i, dummy.matrix);
      dummy.position.set(Math.cos(a) * WHEEL_RADIUS, Math.sin(a) * WHEEL_RADIUS, 0);
      dummy.rotation.z = a;
      dummy.updateMatrix();
      treads.current!.setMatrixAt(i, dummy.matrix);
    }
    spokes.current!.instanceMatrix.needsUpdate = true;
    treads.current!.instanceMatrix.needsUpdate = true;
  }, []);
  useFrame(() => { if (spin.current) spin.current.rotation.z = angle.current; });
  return <group position={center}><group ref={spin}>
    <mesh castShadow><torusGeometry args={[0.855, 0.065, 6, 48]} /><meshStandardMaterial color="#28313a" roughness={0.95} flatShading /></mesh>
    <mesh castShadow><torusGeometry args={[0.821, 0.025, 5, 48]} /><meshStandardMaterial color={CREAM} roughness={0.65} /></mesh>
    <instancedMesh ref={spokes} args={[undefined, undefined, 32]} castShadow><cylinderGeometry args={[0.009, 0.009, 0.77, 4]} /><meshStandardMaterial color="#8195a5" metalness={0.4} roughness={0.4} /></instancedMesh>
    <instancedMesh ref={treads} args={[undefined, undefined, 32]}><boxGeometry args={[0.018, 0.075, 0.08]} /><meshStandardMaterial color="#394550" /></instancedMesh>
    <Rod from={[0, 0, -0.11]} to={[0, 0, 0.11]} radius={0.069} color="#bbc5ca" />
    <Rod from={[0, 0, -0.2]} to={[0, 0, 0.2]} radius={0.024} color="#6b7f91" />
    <mesh position={[0.48, 0, 0.04]}><boxGeometry args={[0.18, 0.055, 0.05]} /><meshStandardMaterial color="#dfa25e" emissive="#8b4f22" emissiveIntensity={0.1} /></mesh>
  </group></group>;
}

function Pedal({ position, counterRotation }: { position: Vec3; counterRotation: RefObject<number> }) {
  const ref = useRef<Group>(null);
  useFrame(() => { if (ref.current) ref.current.rotation.z = -counterRotation.current; });
  return <group position={position} ref={ref}>
    <mesh castShadow><boxGeometry args={[0.24, 0.06, 0.2]} /><meshStandardMaterial color="#4d616d" /></mesh>
    <mesh position={[0.09, 0, 0]}><boxGeometry args={[0.05, 0.035, 0.21]} /><meshStandardMaterial color="#e9b86d" /></mesh>
  </group>;
}

function Saddle() {
  const geometry = useMemo(() => {
    const shape = new Shape();
    shape.moveTo(-0.45, -0.24);
    shape.lineTo(-0.1, -0.28); shape.lineTo(0.49, -0.1); shape.lineTo(0.56, 0);
    shape.lineTo(0.49, 0.1); shape.lineTo(-0.1, 0.28); shape.lineTo(-0.45, 0.24); shape.lineTo(-0.5, 0); shape.closePath();
    return new ExtrudeGeometry(shape, { depth: 0.1, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.025, bevelSegments: 1, steps: 1 });
  }, []);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return <group>
    <Rod from={SEAT} to={[-1.14, 2.96, 0]} radius={0.057} color="#a4b3bb" />
    {[-1, 1].map(side => <Rod key={side} from={[-1.42, 2.87, side * 0.12]} to={[-0.82, 2.91, side * 0.12]} radius={0.018} color="#a2adb3" />)}
    <mesh position={[-1.17, 3.08, 0]} rotation={[Math.PI / 2, 0, 0]} geometry={geometry} castShadow><meshStandardMaterial color="#333d47" roughness={0.9} flatShading /></mesh>
    <Rod from={[-1.1, 2.89, -0.16]} to={[-1.1, 2.89, 0.16]} radius={0.041} color="#8e9fac" />
    <mesh position={[-1.6, 2.96, 0]}><boxGeometry args={[0.08, 0.08, 0.22]} /><meshStandardMaterial color="#d5644f" /></mesh>
  </group>;
}

function Ride(props: SceneProps) {
  const travel = useRef(0);
  const elapsed = useRef(0);
  useFrame((_, dt) => {
    if (props.running) {
      const h = Math.min(dt, 0.05);
      elapsed.current += h;
      travel.current += 9.2 * (1 - Math.exp(-elapsed.current * 1.2)) * h;
    }
    props.tracking.set(travel.current, 0, 0);
  }, -2);
  return <group name="ride-environment">
    <Road travel={travel} />
    <Bicycle {...props} travel={travel} />
  </group>;
}

function Road({ travel }: { travel: RefObject<number> }) {
  const tiles = useRef<(Group | null)[]>([]);
  useFrame(() => {
    const block = Math.floor(travel.current / 4);
    for (let i = 0; i < tiles.current.length; i++) if (tiles.current[i]) tiles.current[i]!.position.x = (block + i - 4) * 4;
  });
  return <group name="pooled-road">{Array.from({ length: 9 }, (_, i) => <group key={i} ref={node => { tiles.current[i] = node; }}>
    <mesh position={[0, -0.07, 0]} receiveShadow><boxGeometry args={[4.01, 0.12, 4.6]} /><meshStandardMaterial color="#293640" roughness={1} /></mesh>
    <mesh position={[0, -0.10, -3.15]} receiveShadow><boxGeometry args={[4.01, 0.08, 1.8]} /><meshStandardMaterial color="#324c46" roughness={1} /></mesh>
    <mesh position={[0, -0.10, 3.15]} receiveShadow><boxGeometry args={[4.01, 0.08, 1.8]} /><meshStandardMaterial color="#324c46" roughness={1} /></mesh>
    <mesh position={[0, -0.004, -1.15]}><boxGeometry args={[1.5, 0.012, 0.055]} /><meshStandardMaterial color="#9caa9e" /></mesh>
    <mesh position={[0, -0.004, 2.0]}><boxGeometry args={[4.01, 0.012, 0.05]} /><meshStandardMaterial color="#6a918a" /></mesh>
    <Rod from={[0, -0.03, -2.35]} to={[0, 0.58, -2.35]} radius={0.035} color="#647973" />
    <mesh position={[0, 0.57, -2.35]}><boxGeometry args={[0.11, 0.08, 0.08]} /><meshStandardMaterial color="#d5be90" /></mesh>
    {i % 3 === 0 && <group position={[0.8, 0, -3.3]}>
      <Rod from={[0, -0.06, 0]} to={[0, 0.45, 0]} radius={0.07} color="#665146" />
      <mesh position={[0, 0.78, 0]} castShadow><coneGeometry args={[0.38, 0.95, 5]} /><meshStandardMaterial color="#427368" flatShading /></mesh>
    </group>}
  </group>)}</group>;
}
