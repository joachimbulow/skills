import { Component, useCallback, useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrthographicCamera, Vector3 } from 'three';
import { PixelPass, type DebugWindow } from './PixelPass';
import { Stage } from './Stage';
import { spring, useSpringPose, type Pose } from './motion';
import { TIMING, type StoryStep, type Topic } from './types';
import { resolveStory } from './story';

type Phase = 'idle' | 'move' | 'exit' | 'enter';
type AmbientState = { time: number; weight: number };

export function Presentation({ topic }: { topic: Topic }) {
  const [position, setIndex] = useState(0);
  const [requested, setRequested] = useState(0);
  const destination = useRef(0);
  const shown = useRef(0);
  const steps = useMemo(() => resolveStory(topic), [topic]);
  const index = Math.min(position, steps.length - 1);
  const [phase, setPhase] = useState<Phase>('enter');
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  const frame = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLElement>(null);
  const leader = useRef<SVGLineElement>(null);
  const dot = useRef<SVGCircleElement>(null);
  const anchor = useRef(new Vector3());
  const tracking = useRef(new Vector3());
  const ambient = useRef<AmbientState>({ time: 0, weight: 0 });
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [width, setWidth] = useState(1280);
  const step = steps[index];
  const copy = topic.content.steps[step.id];
  const stepLabel = copy?.label ?? step.label;

  if (!copy) throw new Error(`Missing text for step "${step.id}" in the topic's content.json.`);

  useEffect(() => {
    document.title = topic.content.title;
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    if (frame.current) observer.observe(frame.current);
    return () => observer.disconnect();
  }, [topic]);

  useEffect(() => {
    const query = matchMedia('(prefers-reduced-motion: reduce)');
    const change = () => setReducedMotion(query.matches);
    query.addEventListener('change', change);
    return () => query.removeEventListener('change', change);
  }, []);

  const show = useCallback((next: number) => { shown.current = next; setIndex(next); }, []);
  const settle = useCallback(() => setPhase('idle'), []);
  useEffect(() => {
    if (reducedMotion) { show(destination.current); settle(); }
    else timer.current = setTimeout(settle, TIMING.enter);
    return () => clearTimeout(timer.current);
  }, [reducedMotion, settle, show]);

  const go = useCallback((next: number) => {
    if (next === destination.current || next < 0 || next >= steps.length) return;
    destination.current = next;
    setRequested(next);
    clearTimeout(timer.current);
    if (reducedMotion) { show(next); settle(); return; }
    if (steps[next].section === steps[shown.current].section) {
      show(next);
      setPhase('move');
      timer.current = setTimeout(settle, TIMING.move);
    } else {
      setPhase('exit');
      timer.current = setTimeout(() => {
        tracking.current.set(0, 0, 0);
        show(next);
        setPhase('enter');
        timer.current = setTimeout(settle, TIMING.enter);
      }, TIMING.exit);
    }
  }, [reducedMotion, steps, settle, show]);

  const fullscreen = useCallback(() => {
    const action = document.fullscreenElement ? document.exitFullscreen() : frame.current?.requestFullscreen();
    action?.catch(() => { /* Fullscreen may be unavailable in an embedded preview. */ });
  }, []);

  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      const element = event.target as HTMLElement;
      if (element.matches('input, textarea, select') || element.isContentEditable || event.altKey || event.metaKey || event.ctrlKey) return;
      if (event.code === 'Space' && element.tagName === 'BUTTON') return;
      if (['ArrowRight', 'PageDown', 'Space'].includes(event.code)) { event.preventDefault(); go(destination.current + 1); }
      if (['ArrowLeft', 'PageUp'].includes(event.code)) { event.preventDefault(); go(destination.current - 1); }
      if (event.code === 'KeyF') fullscreen();
      if (event.code === 'KeyP') setPaused(value => !value);
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [fullscreen, go]);

  return <main className="presentation" ref={frame} data-step={step.id} data-section={step.section} data-phase={phase}>
    <div className="scene-layer">
      <CanvasBoundary>
        <Canvas orthographic shadows dpr={Math.min(1, 960 / width)} camera={{ position: [5, 4, 8], zoom: 90, near: 0.1, far: 180 }} gl={{ antialias: false, powerPreference: 'high-performance' }} onCreated={({ gl, scene, camera }) => {
          if (!new URLSearchParams(location.search).has('debug')) return;
          (window as DebugWindow).__presentation = { snapshot: () => {
            const sections: string[] = [];
            const parts: string[] = [];
            let meshes = 0;
            scene.traverse(object => {
              if (object.name.startsWith('section:')) sections.push(object.name);
              if (object.name.startsWith('part:')) parts.push(object.name.slice(5));
              if ('isMesh' in object) meshes++;
            });
            const motion = scene.getObjectByName('ambient-motion');
            return { sections, parts, meshes, camera: camera.position.toArray(), subjectRotation: motion ? [motion.rotation.x, motion.rotation.y, motion.rotation.z] : [0, 0, 0], geometries: gl.info.memory.geometries, textures: gl.info.memory.textures };
          } };
        }}>
          <Stage tracking={tracking.current} />
          <Section key={step.section} topic={topic} step={step} exiting={phase === 'exit'} idle={phase === 'idle'} ambient={ambient} running={!paused && !reducedMotion} reducedMotion={reducedMotion} anchor={anchor.current} tracking={tracking.current} />
          <CameraRig step={step} tracking={tracking.current} ambient={ambient} snap={reducedMotion} />
          <ProjectPanel anchor={anchor.current} panel={panel} leader={leader} dot={dot} />
          <PixelPass />
        </Canvas>
      </CanvasBoundary>
    </div>

    <header className="masthead">
      <a className="wordmark" href="#" onClick={event => { event.preventDefault(); go(0); }} aria-label="Return to the first step"><span className="pixel-mark">▦</span> FIELDNOTES<span className="edition"> / 8-BIT</span></a>
      <span className="presentation-subtitle">{step.chapter?.title ?? topic.content.subtitle}</span>
      <div className="header-actions">
        {topic.content.outline && topic.content.outline.length > 1 && <select className="chapter-select" aria-label="Chapter" value={steps[requested]?.chapter?.id} onChange={event => go(steps.findIndex(item => item.chapter?.id === event.target.value))}>
          {topic.content.outline.map(chapter => <option key={chapter.id} value={chapter.id}>{chapter.title}</option>)}
        </select>}
        <button onClick={() => setPaused(value => !value)} className="utility-button" aria-label={paused ? 'Resume animation' : 'Pause animation'} aria-pressed={paused}>{paused ? '▶' : 'Ⅱ'}</button>
        <button onClick={fullscreen} className="utility-button fullscreen-button" aria-label="Toggle fullscreen">⛶</button>
      </div>
    </header>

    <div className="scene-caption"><span className="live-dot" />{stepLabel.toUpperCase()}<span className="caption-rule" /></div>
    <svg className="leader-layer" aria-hidden="true"><line ref={leader} /><circle ref={dot} r="3" /></svg>
    <article ref={panel} className={`content-panel ${phase === 'exit' || phase === 'enter' ? 'panel-hidden' : ''}`} aria-live="polite" aria-atomic="true">
      <p className="eyebrow">{copy.eyebrow}</p>
      <h1>{copy.title}</h1>
      <p className="explanation">{copy.body}</p>
      {copy.note && <p className="panel-note"><span />{copy.note}</p>}
    </article>

    <footer className="presenter-bar">
      <div className="step-readout"><span className="step-number">{String(index + 1).padStart(2, '0')}</span><div><span className="step-label">{stepLabel}</span><span className="step-total">OF {String(steps.length).padStart(2, '0')} STEPS</span></div></div>
      <nav className="step-track" aria-label="Presentation steps">{steps.map((item, i) => !step.chapter || item.chapter?.id === step.chapter.id ? <button key={item.id} onClick={() => go(i)} aria-label={`Go to ${topic.content.steps[item.id]?.label ?? item.label}`} aria-current={requested === i ? 'step' : undefined}><span /></button> : null)}</nav>
      <div className="navigation"><span className="key-hint">USE ← →</span><button className="previous" onClick={() => go(destination.current - 1)} disabled={requested === 0} aria-label="Previous step">←</button><button className="next" onClick={() => go(destination.current + 1)} disabled={requested === steps.length - 1} aria-label="Next step">Next <span>→</span></button></div>
    </footer>
  </main>;
}

function Section({ topic, step, exiting, idle, ambient, running, reducedMotion, anchor, tracking }: { topic: Topic; step: StoryStep; exiting: boolean; idle: boolean; ambient: RefObject<AmbientState>; running: boolean; reducedMotion: boolean; anchor: Vector3; tracking: Vector3 }) {
  const pose: Pose = exiting ? { position: [0, 4.2, 0], rotation: [0, 0, -0.3], scale: [0.1, 1.8, 0.1] } : { position: [0, 0, 0] };
  const ref = useSpringPose(pose, { initial: { position: [0, -3.5, 0], rotation: [0, 0, 0.22], scale: [1.8, 0.08, 1.8] }, damping: 15, snap: reducedMotion });
  const Scene = topic.Scene;
  return <group ref={ref} name={`section:${step.section}`}>
    <AmbientMotion state={ambient} idle={idle} running={running} reducedMotion={reducedMotion} tracking={tracking}>
      <Scene step={step} running={running} reducedMotion={reducedMotion} anchor={anchor} tracking={tracking} />
    </AmbientMotion>
  </group>;
}

function AmbientMotion({ state, idle, running, reducedMotion, tracking, children }: { state: RefObject<AmbientState>; idle: boolean; running: boolean; reducedMotion: boolean; tracking: Vector3; children: ReactNode }) {
  const rig = useRef<import('three').Group>(null);
  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const motion = state.current;
    if (reducedMotion) { motion.time = 0; motion.weight = 0; }
    else if (running) {
      if (idle) motion.time += dt;
      motion.weight += ((idle ? 1 : 0) - motion.weight) * (1 - Math.exp(-5 * dt));
    }
    if (!rig.current) return;
    // A travelling subject already has meaningful motion. Stationary objects
    // sway as a single rig, preserving every attachment and relative position.
    const weight = tracking.lengthSq() > 0 ? 0 : motion.weight;
    const t = motion.time;
    rig.current.rotation.set(Math.sin(t * 0.37) * 0.003 * weight, Math.sin(t * 0.29) * 0.008 * weight, Math.sin(t * 0.23) * 0.002 * weight);
    rig.current.updateMatrixWorld(true);
  }, -3);
  return <group ref={rig} name="ambient-motion">{children}</group>;
}

function CameraRig({ step, tracking, ambient, snap }: { step: StoryStep; tracking: Vector3; ambient: RefObject<AmbientState>; snap: boolean }) {
  const values = useRef<number[]>([...step.camera.position, ...step.camera.target, 100]);
  const velocities = useRef<number[]>(Array(7).fill(0));
  const look = useRef(new Vector3());
  const goals = [...step.camera.position, ...step.camera.target, 100];
  useFrame(({ camera, size }, dt) => {
    goals[6] = size.width / step.camera.span;
    for (let i = 0; i < 7; i++) {
      if (snap) { values.current[i] = goals[i]; velocities.current[i] = 0; }
      else [values.current[i], velocities.current[i]] = spring(values.current[i], velocities.current[i], goals[i], dt, 150, 25);
    }
    const v = values.current;
    const { time, weight } = ambient.current;
    const yaw = Math.sin(time * 0.19) * 0.012 * weight;
    const dx = v[0] - v[3];
    const dz = v[2] - v[5];
    camera.position.set(
      v[3] + dx * Math.cos(yaw) + dz * Math.sin(yaw) + tracking.x,
      v[1] + Math.sin(time * 0.27) * 0.018 * weight + tracking.y,
      v[5] - dx * Math.sin(yaw) + dz * Math.cos(yaw) + tracking.z,
    );
    camera.lookAt(look.current.set(v[3] + tracking.x, v[4] + tracking.y, v[5] + tracking.z));
    (camera as OrthographicCamera).zoom = v[6] * (1 + Math.sin(time * 0.23) * 0.003 * weight);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  });
  return null;
}

function ProjectPanel({ anchor, panel, leader, dot }: { anchor: Vector3; panel: RefObject<HTMLElement | null>; leader: RefObject<SVGLineElement | null>; dot: RefObject<SVGCircleElement | null> }) {
  const projected = useRef(new Vector3());
  useFrame(({ camera, size }) => {
    if (!panel.current) return;
    projected.current.copy(anchor).project(camera);
    const x = (projected.current.x + 1) * size.width / 2;
    const y = (1 - projected.current.y) * size.height / 2;
    const w = panel.current.offsetWidth;
    const h = panel.current.offsetHeight;
    // Reserve room beside the model, while the anchor still controls proximity
    // and vertical placement. The leader preserves the spatial connection.
    const left = Math.max(28, Math.min(size.width - w - 32, Math.max(size.width * 0.67, x + 105)));
    const top = Math.max(115, Math.min(size.height - h - 112, y - h / 2));
    panel.current.style.transform = `translate3d(${left.toFixed(1)}px, ${top.toFixed(1)}px, 0)`;
    const endX = x > left + w / 2 ? left + w : left;
    const attrs = { x1: x, y1: y, x2: endX, y2: top + h / 2 };
    for (const [key, value] of Object.entries(attrs)) leader.current?.setAttribute(key, value.toFixed(1));
    dot.current?.setAttribute('cx', x.toFixed(1));
    dot.current?.setAttribute('cy', y.toFixed(1));
  });
  return null;
}

class CanvasBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    if (this.state.failed) return <div className="canvas-error">The 3D scene could not start. Open this presentation in a browser with WebGL enabled.</div>;
    return this.props.children;
  }
}
