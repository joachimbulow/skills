import type { ComponentType } from 'react';
import type { Vector3 } from 'three';

export type Vec3 = [number, number, number];
export type Copy = { eyebrow: string; title: string; body: string; label?: string; note?: string; speakerNotes?: string };
export type Chapter = { id: string; title: string; steps: string[] };
export type Content = { title: string; subtitle: string; steps: Record<string, Copy>; outline?: Chapter[] };
export type CameraView = { position: Vec3; target: Vec3; span: number };
export type StoryStep = {
  id: string;
  section: string;
  label: string;
  camera: CameraView;
  anchor: Vec3;
};
export type SceneProps = {
  step: StoryStep;
  running: boolean;
  reducedMotion: boolean;
  anchor: Vector3;
  tracking: Vector3;
};
export type Topic = { content: Content; steps: StoryStep[]; Scene: ComponentType<SceneProps> };

export const TIMING = { move: 1200, exit: 480, enter: 1050 };
