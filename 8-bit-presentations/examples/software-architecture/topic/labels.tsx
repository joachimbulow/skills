import { useLayoutEffect, useRef } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { useFrame, useThree } from '@react-three/fiber';
import { Group, Vector3 } from 'three';
import type { Vec3 } from '@core/presentation/types';

export type DiagramLabel = { id: string; position: Vec3; title: string; status: string; color: string; focused: boolean };

// DOM lives above the pixel canvas; anchors share the scene's transforms.
export function DiagramLabels({ labels }: { labels: DiagramLabel[] }) {
  const root = useRef<Group>(null);
  const elements = useRef(new Map<string, HTMLDivElement>());
  const point = useRef(new Vector3());
  const host = useThree(state => state.gl.domElement.parentElement);
  const dom = useRef<Root | null>(null);
  useLayoutEffect(() => {
    if (!host) return;
    const layer = document.createElement('div');
    layer.className = 'architecture-labels';
    Object.assign(layer.style, { position: 'absolute', inset: '0', pointerEvents: 'none' });
    host.appendChild(layer);
    const renderer = createRoot(layer);
    dom.current = renderer;
    return () => { renderer.unmount(); dom.current = null; layer.remove(); };
  }, [host]);
  useLayoutEffect(() => {
    dom.current?.render(<>
      {labels.map(label => <div key={label.id} data-node={label.id} data-focused={label.focused} ref={element => { if (element) elements.current.set(label.id, element); else elements.current.delete(label.id); }} style={{ position: 'absolute', top: 0, left: 0, width: 'max-content', maxWidth: 180, textAlign: 'center', padding: '5px 9px', border: `1px solid ${label.focused ? label.color : `${label.color}80`}`, borderRadius: 5, background: label.focused ? '#253342f5' : '#101b28ed', color: '#f2eee7', fontSize: 14, lineHeight: 1.35, boxShadow: label.focused ? `0 0 0 2px ${label.color}50` : 'none' }}>
        <div style={{ fontWeight: label.focused ? 650 : 400 }}>{label.title}</div><div style={{ color: label.color, fontSize: 11, fontFamily: 'ui-monospace, monospace', marginTop: 3 }}>{label.status}</div>
      </div>)}
    </>);
  }, [host, labels]);
  useFrame(({ camera, size }) => {
    if (!root.current) return;
    root.current.updateWorldMatrix(true, false);
    for (const label of labels) {
      point.current.set(...label.position);
      root.current.localToWorld(point.current).project(camera);
      const element = elements.current.get(label.id);
      if (!element) continue;
      const x = (point.current.x + 1) * size.width / 2;
      const y = (1 - point.current.y) * size.height / 2;
      element.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -100%)`;
      element.style.visibility = Math.abs(point.current.x) > 1 || Math.abs(point.current.y) > 1 || Math.abs(point.current.z) > 1 ? 'hidden' : 'visible';
    }
  }, 0.5); // Project after the camera update and before PixelPass renders.
  return <group ref={root} />;
}
