import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Mesh, MeshBasicMaterial, Quaternion, Vector3 } from 'three';
import { Rod } from '@core/parts/Rod';
import { focusView } from '@core/presentation/framing';
import type { SceneProps, Topic, Vec3 } from '@core/presentation/types';
import { accents, ArchitecturePart, type PartKind } from './parts';
import { DiagramLabels } from './labels';
import content from './content.json';

type NodeId = keyof typeof content.nodes;
const nodes: { id: NodeId; kind: PartKind; position: Vec3 }[] = [
  { id: 'client', kind: 'client', position: [-4.5, 0, 2] },
  { id: 'balancer', kind: 'balancer', position: [-1.8, 0, 2] },
  { id: 'a', kind: 'server', position: [0.9, 0, -0.5] },
  { id: 'b', kind: 'server', position: [0.9, 0, 3] },
  { id: 'cache', kind: 'cache', position: [3.7, 0, -2.1] },
  { id: 'database', kind: 'database', position: [5.4, 0, 2.1] },
  { id: 'queue', kind: 'queue', position: [4.2, 0, 3.6] },
];
const point = (id: NodeId): Vec3 => { const [x, , z] = nodes.find(node => node.id === id)!.position; return [x, 0.25, z]; };
type Link = { id: string; from: NodeId; to: NodeId; via: Vec3[] };
const links: Link[] = [
  { id: 'browser', from: 'client', to: 'balancer', via: [] },
  { id: 'route-a', from: 'balancer', to: 'a', via: [[-1.8, 0.25, -0.5]] },
  { id: 'route-b', from: 'balancer', to: 'b', via: [[-1.8, 0.25, 3]] },
  { id: 'a-db', from: 'a', to: 'database', via: [[2.4, 0.25, -0.5], [2.4, 0.25, 2.1]] },
  { id: 'b-db', from: 'b', to: 'database', via: [[2.4, 0.25, 3], [2.4, 0.25, 2.1]] },
  { id: 'a-cache', from: 'a', to: 'cache', via: [[0.9, 0.25, -2.1]] },
  { id: 'b-cache', from: 'b', to: 'cache', via: [[2.1, 0.25, 3], [2.1, 0.25, -2.1]] },
  { id: 'b-queue', from: 'b', to: 'queue', via: [[0.9, 0.25, 3.6]] },
];
const linkPoints = (link: Link) => [point(link.from), ...link.via, point(link.to)];

function Arrow({ from, to, color }: { from: Vec3; to: Vec3; color: string }) {
  const direction = new Vector3(...to).sub(new Vector3(...from)).normalize();
  const at = new Vector3(...to).addScaledVector(direction, -1.06);
  const rotation = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), direction);
  return <mesh position={at} quaternion={rotation}><coneGeometry args={[0.13, 0.32, 4]} /><meshBasicMaterial color={color} /></mesh>;
}

function Connection({ link, active }: { link: Link; active: boolean }) {
  const points = linkPoints(link);
  const color = active ? '#eeb476' : '#3e586b';
  return <group name={`link:${link.id}`}>
    {points.slice(1).map((to, i) => <Rod key={i} from={points[i]} to={to} radius={active ? 0.045 : 0.028} color={color} />)}
    <Arrow from={points[points.length - 2]} to={points[points.length - 1]} color={color} />
    <Arrow from={points[1]} to={points[0]} color={color} />
  </group>;
}

type Waypoint = { at: Vec3; response: boolean };

function Trace({ route, running, reducedMotion }: { route: Waypoint[]; running: boolean; reducedMotion: boolean }) {
  const marker = useRef<Mesh>(null);
  const time = useRef(0);
  const path = useMemo(() => {
    const points = route.map(p => new Vector3(...p.at).add(new Vector3(0, 0.11, 0)));
    const distances = [0];
    for (let i = 1; i < points.length; i++) distances.push(distances[i - 1] + points[i].distanceTo(points[i - 1]));
    return { points, distances, length: distances[distances.length - 1] };
  }, [route]);
  useFrame((_, dt) => {
    if (!marker.current) return;
    if (running) time.current += Math.min(dt, 0.05);
    const phase = reducedMotion ? 0.2 : (time.current % 8) / 8;
    const distance = phase * path.length;
    const i = Math.max(1, path.distances.findIndex(d => d >= distance));
    const progress = (distance - path.distances[i - 1]) / Math.max(0.001, path.distances[i] - path.distances[i - 1]);
    marker.current.position.lerpVectors(path.points[i - 1], path.points[i], progress);
    (marker.current.material as MeshBasicMaterial).color.set(route[i].response ? '#79dfcf' : '#ffd095');
  });
  return <mesh ref={marker} name="part:request-marker"><sphereGeometry args={[0.12, 8, 6]} /><meshBasicMaterial color="#ffd095" /></mesh>;
}

function Architecture({ step, running, reducedMotion, anchor, tracking }: SceneProps) {
  const root = useRef<import('three').Group>(null);
  const overview = step.id === 'overview';
  const external = ['database', 'cache', 'queue'].includes(step.id);
  const queued = step.id === 'queue';
  const server: NodeId = step.id === 'local-a' || step.id === 'cache' ? 'a' : 'b';
  const focused: NodeId[] = overview ? [] : [server, ...(step.id === 'database' ? ['database' as const] : []), ...(step.id === 'cache' ? ['cache' as const] : []), ...(queued ? ['database' as const, 'queue' as const] : [])];
  const activeIds = overview ? [] : ['browser', `route-${server}`, ...(step.id === 'database' ? ['b-db'] : []), ...(step.id === 'cache' ? ['a-cache'] : []), ...(queued ? ['b-db', 'b-queue'] : [])];
  const route = useMemo(() => {
    const initial = external ? [point(server)] : [point('client'), point('balancer'), ...links.find(link => link.id === `route-${server}`)!.via, point(server)];
    const path: Waypoint[] = initial.map(at => ({ at, response: false }));
    const extension = step.id === 'database' ? ['b-db'] : step.id === 'cache' ? ['a-cache'] : queued ? ['b-db', 'b-queue'] : [];
    for (const id of extension) {
      const leg = linkPoints(links.find(link => link.id === id)!);
      path.push(...leg.slice(1).map(at => ({ at, response: false })));
      path.push(...leg.slice(0, -1).reverse().map(at => ({ at, response: true })));
    }
    return [...path, ...initial.slice(0, -1).reverse().map(at => ({ at, response: true }))];
  }, [step.id, server, queued, external]);
  const labels = useMemo(() => nodes.map(node => {
    let status = content.badges[node.kind === 'server' ? 'server' : node.id as Exclude<NodeId, 'a' | 'b'>];
    if (node.kind === 'server' && !overview) status = external ? content.badges.stateless : node.id === 'a' ? content.badges.localCart : content.badges.missing;
    if (node.id === 'database' && external) status = content.badges.storedCart;
    if (node.id === 'cache' && step.id === 'cache') status = content.badges.cachedCart;
    if (node.id === 'queue' && queued) status = content.badges.queued;
    if (!overview && !external && ['cache', 'database', 'queue'].includes(node.id)) status = content.badges.unused;
    const [x, , z] = node.position;
    return { id: node.id, title: content.nodes[node.id], status, color: accents[node.kind], focused: focused.includes(node.id), position: [x, node.kind === 'cache' || node.kind === 'queue' ? 1.8 : 2.35, z] as Vec3 };
  }), [step.id]);
  useFrame(() => {
    tracking.set(0, 0, 0);
    const focus = overview ? point('balancer') : point(queued ? 'queue' : step.id === 'cache' ? 'cache' : step.id === 'database' ? 'database' : server);
    anchor.set(focus[0], 1.1, focus[2]);
    root.current?.localToWorld(anchor);
  });
  return <group ref={root}>
    <gridHelper args={[15, 30, '#2a3d4b', '#1b2b38']} position={[0.5, 0.005, 1]} />
    {links.map(link => <Connection key={link.id} link={link} active={activeIds.includes(link.id)} />)}
    {nodes.map(node => <group key={node.id} name={`part:${node.id}`} position={node.position}>
      <ArchitecturePart kind={node.kind} active={focused.includes(node.id)} stored={!overview && (node.id === 'a' && !external || node.id === 'database' && external || node.id === 'cache' && step.id === 'cache')} pending={queued} />
    </group>)}
    {!overview && <Trace key={step.id} route={route} running={running} reducedMotion={reducedMotion} />}
    <DiagramLabels labels={labels} />
  </group>;
}

export const topic: Topic = {
  content,
  steps: [
    { id: 'overview', label: 'The building blocks', section: 'architecture', camera: focusView([0.3, 0.7, 1], [7, 9, 12], 19, 0.35), anchor: [-1.8, 1, 2] },
    { id: 'local-a', label: 'A cart on Server A', section: 'architecture', camera: focusView([0.3, 0.7, 1], [4, 10, 13], 20, 0.35), anchor: [0.9, 1, -0.5] },
    { id: 'local-b', label: 'A different backend', section: 'architecture', camera: focusView([0.3, 0.7, 1], [10, 8, 10], 20.5, 0.35), anchor: [0.9, 1, 3] },
    { id: 'database', label: 'Move the state out', section: 'architecture', camera: focusView([0.6, 0.7, 1.1], [8, 11, 12], 19.6, 0.35), anchor: [5.4, 1, 2.1] },
    { id: 'cache', label: 'A cached read', section: 'architecture', camera: focusView([0.5, 0.7, 0.8], [5, 13, 10], 20.5, 0.35), anchor: [3.7, 1, -2.1] },
    { id: 'queue', label: 'Hand off work', section: 'architecture', camera: focusView([0.5, 0.7, 1.3], [9, 7, 12], 20, 0.35), anchor: [4.2, 1, 3.6] },
  ],
  Scene: Architecture,
};
