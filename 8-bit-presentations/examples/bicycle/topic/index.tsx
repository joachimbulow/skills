import type { StoryStep, Topic } from '@core/presentation/types';
import { BicycleScene } from './scene';
import content from './content.json';

const details: Record<string, Omit<StoryStep, 'id' | 'section'>> = {
  frame: { label: 'The frame', camera: { position: [2.8, 3, 8], target: [0.6, 1.5, 0], span: 8.7 }, anchor: [0.3, 2.1, 0] },
  steering: { label: 'Steering', camera: { position: [4, 3.5, 8], target: [1.15, 1.9, 0], span: 8.5 }, anchor: [1.1, 2.65, 0] },
  wheels: { label: 'The wheels', camera: { position: [-2.5, 3.3, 8], target: [0.8, 1.3, 0], span: 9.9 }, anchor: [1.7, 1.4, 0] },
  drivetrain: { label: 'The drivetrain', camera: { position: [1.3, 2.6, 8], target: [0.1, 1.1, 0.25], span: 7.8 }, anchor: [-0.35, 1.1, 0.35] },
  saddle: { label: 'The saddle', camera: { position: [3, 3.3, 8], target: [0.1, 2, 0], span: 8.8 }, anchor: [-0.95, 2.95, 0] },
};

for (const part of content.parts) if (!details[part]) throw new Error(`Unknown bicycle part "${part}" in content.json.`);

export const topic: Topic = {
  content,
  steps: [
    { id: 'overview', section: 'assembly', label: 'The whole bicycle', camera: { position: [4.5, 3.6, 8.5], target: [0.65, 1.45, 0], span: 9.8 }, anchor: [1.0, 1.9, 0] },
    { id: 'explode', section: 'assembly', label: 'Exploded view', camera: { position: [4, 3.6, 8.5], target: [0.8, 1.65, 0.2], span: 12 }, anchor: [1, 2.2, 0] },
    ...content.parts.map(id => ({ id, section: 'assembly', ...details[id] })),
    { id: 'ready', section: 'assembly', label: 'Ready to ride', camera: { position: [4.5, 3.6, 8.5], target: [0.6, 1.45, 0], span: 9.8 }, anchor: [1.0, 1.9, 0] },
    { id: 'ride', section: 'ride', label: 'On the road', camera: { position: [5.5, 4.5, 9.5], target: [0.3, 1.25, 0], span: 12.4 }, anchor: [1.3, 1.6, 0] },
  ].map(step => ({ ...step, camera: {
    ...step.camera,
    position: [step.camera.position[0] + 1.2, step.camera.position[1], step.camera.position[2]],
    target: [step.camera.target[0] + 1.2, step.camera.target[1], step.camera.target[2]],
  } })) as StoryStep[],
  Scene: BicycleScene,
};
