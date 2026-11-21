import type { StoryStep, Topic } from '@core/presentation/types';
import { focusView } from '@core/presentation/framing';
import { BicycleScene } from './scene';
import content from './content.json';

const details: Record<string, Omit<StoryStep, 'id' | 'section'>> = {
  frame: { label: 'The frame', camera: focusView([-0.25, 1.72, 0], [2.2, 1.5, 8], 6.2), anchor: [0.3, 2.1, 0] },
  steering: { label: 'Steering', camera: focusView([1.07, 2.4, 0], [2.5, 1.4, 7.5], 3.9), anchor: [1.07, 2.48, 0] },
  wheels: { label: 'The wheels', camera: focusView([1.7, 0.95, 0], [1.5, 1.4, 8], 5), anchor: [1.7, 0.95, 0.1] },
  drivetrain: { label: 'The drivetrain', camera: focusView([-1.06, 1.08, 0.23], [0.8, 1.25, 8], 4.7), anchor: [-0.4, 1.08, 0.35] },
  saddle: { label: 'The saddle', camera: focusView([-1.1, 2.75, 0], [2.3, 1.1, 6.2], 3.6), anchor: [-1.1, 2.89, 0] },
};

for (const part of content.parts) if (!details[part]) throw new Error(`Unknown bicycle part "${part}" in content.json.`);

export const topic: Topic = {
  content,
  steps: [
    { id: 'overview', section: 'assembly', label: 'The whole bicycle', camera: focusView([0, 1.6, 0], [4.4, 2, 8.5], 9.8), anchor: [1.0, 1.9, 0] },
    { id: 'explode', section: 'assembly', label: 'Exploded view', camera: focusView([0, 2, 0.2], [3.5, 1.6, 8.8], 12.8), anchor: [1, 2.2, 0] },
    ...content.parts.map(id => ({ id, section: 'assembly', ...details[id] })),
    { id: 'ready', section: 'assembly', label: 'Ready to ride', camera: focusView([0, 1.6, 0], [4.4, 2, 8.5], 9.8), anchor: [1.0, 1.9, 0] },
    { id: 'ride', section: 'ride', label: 'On the road', camera: focusView([0, 1.3, 0], [5.5, 3.25, 9.5], 12.4), anchor: [1.3, 1.6, 0] },
  ],
  Scene: BicycleScene,
};
