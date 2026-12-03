import type { StoryStep, Topic } from './types';

export type PresentationStep = StoryStep & { chapter?: { id: string; title: string } };

// Content chooses existing authored states; it never describes geometry or motion.
export function resolveStory(topic: Topic): PresentationStep[] {
  if (!topic.steps.length) throw new Error('A presentation needs at least one authored step.');
  const outline = topic.content.outline;
  if (!outline) return topic.steps;
  if (!outline.length) throw new Error('The outline must contain at least one chapter.');
  const catalog = new Map(topic.steps.map(step => [step.id, step]));
  const chapters = new Set<string>();
  const used = new Set<string>();
  return outline.flatMap(chapter => {
    if (!chapter.id || chapters.has(chapter.id)) throw new Error(`Chapter IDs must be unique: "${chapter.id}".`);
    if (!chapter.steps.length) throw new Error(`Chapter "${chapter.id}" needs at least one step.`);
    chapters.add(chapter.id);
    return chapter.steps.map(id => {
      const step = catalog.get(id);
      if (!step) throw new Error(`Unknown step "${id}" in chapter "${chapter.id}". Use an existing authored step ID.`);
      if (used.has(id)) throw new Error(`Step "${id}" appears twice in the outline. Use a distinct step ID for a separate visit.`);
      if (!topic.content.steps[id]) throw new Error(`Missing text for step "${id}" in content.json.`);
      used.add(id);
      return { ...step, chapter: { id: chapter.id, title: chapter.title } };
    });
  });
}
