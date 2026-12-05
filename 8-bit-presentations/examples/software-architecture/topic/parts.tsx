import type { Vec3 } from '@core/presentation/types';

export type PartKind = 'client' | 'balancer' | 'server' | 'cache' | 'database' | 'queue';
export const accents: Record<PartKind, string> = {
  client: '#d9c8ac', balancer: '#eeb476', server: '#88b8df',
  cache: '#bba0e3', database: '#79cbb6', queue: '#e49a8a',
};
const casing = '#243747';
const dark = '#101b28';

function Box({ at, size, color = casing }: { at: Vec3; size: Vec3; color?: string }) {
  return <mesh position={at} castShadow receiveShadow><boxGeometry args={size} /><meshStandardMaterial color={color} roughness={0.8} flatShading /></mesh>;
}

function Disc({ at, radius, height, color }: { at: Vec3; radius: number; height: number; color: string }) {
  return <mesh position={at} castShadow receiveShadow><cylinderGeometry args={[radius, radius, height, 16]} /><meshStandardMaterial color={color} roughness={0.75} flatShading /></mesh>;
}

function Lamp({ at, color }: { at: Vec3; color: string }) {
  return <mesh position={at}><sphereGeometry args={[0.045, 6, 4]} /><meshBasicMaterial color={color} /></mesh>;
}

function Plinth({ color, active }: { color: string; active: boolean }) {
  return <>
    <Box at={[0, 0.08, 0]} size={[1.9, 0.16, 1.65]} color={dark} />
    {[-1, 1].map(side => <group key={side}>
      <Box at={[side * 0.93, 0.17, 0]} size={[0.035, 0.025, 1.6]} color={active ? color : '#496171'} />
      <Box at={[0, 0.17, side * 0.8]} size={[1.86, 0.025, 0.035]} color={active ? color : '#496171'} />
      {[-1, 1].map(end => <Disc key={end} at={[side * 0.78, 0.185, end * 0.65]} radius={0.04} height={0.025} color="#9aa7ae" />)}
    </group>)}
  </>;
}

function Laptop({ color }: { color: string }) {
  return <>
    <Box at={[0, 0.26, 0.15]} size={[1.45, 0.16, 1]} color={color} />
    <group position={[0, 0.32, -0.3]} rotation={[-0.16, 0, 0]}>
      <Box at={[0, 0.53, 0]} size={[1.45, 1.06, 0.11]} />
      <Box at={[0, 0.55, 0.065]} size={[1.25, 0.83, 0.025]} color={dark} />
      <Box at={[0, 0.74, 0.085]} size={[1.06, 0.22, 0.02]} color="#bba0e3" />
      {[0.35, 0.47].map(y => <Box key={y} at={[-0.13, y, 0.085]} size={[0.8, 0.035, 0.02]} color={color} />)}
      <Lamp at={[-0.55, 0.97, 0.075]} color="#79cbb6" />
    </group>
    {[0, 1, 2].map(row => <Box key={row} at={[0, 0.35, -0.03 + row * 0.13]} size={[1.13, 0.025, 0.055]} color={dark} />)}
    <Box at={[0, 0.35, 0.49]} size={[0.42, 0.025, 0.17]} color="#8e9a9e" />
  </>;
}

function Router({ color }: { color: string }) {
  return <>
    <Box at={[0, 0.64, 0]} size={[1.45, 0.92, 1.2]} />
    <Box at={[0, 1.12, 0]} size={[1.49, 0.07, 1.24]} color={color} />
    <Box at={[0, 1.17, 0.15]} size={[0.055, 0.035, 0.53]} color={dark} />
    <Box at={[0, 1.17, -0.12]} size={[0.85, 0.035, 0.055]} color={dark} />
    {[-0.4, 0, 0.4].map(x => <group key={x}>
      <Box at={[x, 1.17, -0.27]} size={[0.055, 0.035, 0.3]} color={dark} />
      <Box at={[x, 0.57, 0.62]} size={[0.24, 0.23, 0.025]} color={dark} />
      <Lamp at={[x, 0.84, 0.635]} color={color} />
    </group>)}
    <Box at={[0, 1.17, 0.42]} size={[0.25, 0.035, 0.12]} color={dark} />
  </>;
}

function Server({ color }: { color: string }) {
  return <>
    <Box at={[0, 0.95, 0]} size={[1.4, 1.55, 1.12]} />
    <Box at={[0, 1.75, 0]} size={[1.45, 0.06, 1.17]} color={color} />
    {[0.47, 0.91, 1.35].map(y => <group key={y}>
      <Box at={[0, y, 0.58]} size={[1.14, 0.31, 0.05]} color={dark} />
      <Box at={[0.12, y, 0.615]} size={[0.61, 0.045, 0.025]} color="#7892a6" />
      <Lamp at={[-0.42, y, 0.625]} color={color} />
    </group>)}
    {[0, 1, 2, 3].map(i => <Box key={i} at={[0.71, 0.52 + i * 0.26, 0]} size={[0.025, 0.07, 0.65]} color={dark} />)}
  </>;
}

function Cache({ color }: { color: string }) {
  return <>
    {[0.35, 0.63, 0.91].map(y => <group key={y}>
      <Box at={[0, y, 0]} size={[1.4, 0.18, 1.08]} />
      <Box at={[0, y + 0.1, 0]} size={[1.43, 0.035, 1.11]} color={color} />
      {[-0.46, 0, 0.46].map(x => <Box key={x} at={[x, y, 0.57]} size={[0.16, 0.08, 0.06]} color="#dbca9a" />)}
    </group>)}
    <Box at={[0, 1.08, 0]} size={[0.57, 0.19, 0.5]} color={dark} />
    {[-0.24, 0, 0.24].map(x => <group key={x}>
      <Box at={[x, 1.04, -0.34]} size={[0.06, 0.035, 0.19]} color={color} />
      <Box at={[x, 1.04, 0.34]} size={[0.06, 0.035, 0.19]} color={color} />
    </group>)}
  </>;
}

function Database({ color }: { color: string }) {
  return <>
    <Disc at={[0, 0.95, 0]} radius={0.69} height={1.5} color={casing} />
    {[0.23, 0.72, 1.21, 1.7].map(y => <Disc key={y} at={[0, y, 0]} radius={0.74} height={0.09} color={color} />)}
    <Disc at={[0, 1.76, 0]} radius={0.55} height={0.035} color={dark} />
    <Box at={[0, 0.98, 0.7]} size={[0.61, 0.39, 0.1]} color={dark} />
    {[-0.17, 0, 0.17].map(x => <Lamp key={x} at={[x, 0.99, 0.76]} color={color} />)}
  </>;
}

function Queue({ color, pending }: { color: string; pending: boolean }) {
  return <>
    <Box at={[0, 0.41, 0]} size={[1.5, 0.42, 1.08]} />
    <Box at={[0, 0.65, 0]} size={[1.28, 0.04, 0.74]} color={dark} />
    {[-0.5, 0.5].map(z => <Box key={z} at={[0, 0.76, z]} size={[1.58, 0.12, 0.09]} color={color} />)}
    {[-0.57, 0.57].map(x => <Box key={x} at={[x, 0.46, 0.6]} size={[0.12, 0.19, 0.08]} color={color} />)}
    {(pending ? [-0.44, 0, 0.44] : [-0.44, 0]).map(x => <group key={x} position={[x, 0.9, 0]}>
      <Box at={[0, 0, 0]} size={[0.26, 0.42, 0.5]} color={color} />
      <Box at={[0, 0.04, 0.26]} size={[0.16, 0.025, 0.025]} color={dark} />
      <Box at={[0, -0.06, 0.26]} size={[0.11, 0.025, 0.025]} color={dark} />
    </group>)}
  </>;
}

export function ArchitecturePart({ kind, active = false, stored = false, pending = false }: { kind: PartKind; active?: boolean; stored?: boolean; pending?: boolean }) {
  const color = accents[kind];
  return <>
    <Plinth color={color} active={active} />
    {kind === 'client' && <Laptop color={color} />}
    {kind === 'balancer' && <Router color={color} />}
    {kind === 'server' && <Server color={color} />}
    {kind === 'cache' && <Cache color={color} />}
    {kind === 'database' && <Database color={color} />}
    {kind === 'queue' && <Queue color={color} pending={pending} />}
    {stored && <group position={[0, kind === 'cache' ? 1.38 : 1.98, 0]}>
      {[-0.18, 0.18].map(x => <Box key={x} at={[x, 0, 0]} size={[0.23, 0.19, 0.23]} color="#eeb476" />)}
    </group>}
  </>;
}
