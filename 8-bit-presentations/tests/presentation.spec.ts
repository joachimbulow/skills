import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';

async function settled(page: Page) {
  await page.waitForFunction(() => Boolean((window as any).__presentation?.render));
  await expect(page.locator('main')).toHaveAttribute('data-phase', 'idle');
  await expect(page.locator('.content-panel')).toBeVisible();
}

async function snapshot(page: Page) {
  return page.evaluate(() => {
    const debug = (window as any).__presentation;
    return { ...debug.snapshot(), ...debug.render };
  });
}

test.use({ video: { mode: 'on', size: { width: 1280, height: 800 } } });
test('the whole story works and restores earlier steps', async ({ page }) => {
  const parts = ['frame', 'steering', 'wheels', 'drivetrain', 'saddle'];
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/?debug');
  await settled(page);
  expect((await snapshot(page)).sections).toEqual(['section:assembly']);
  expect((await snapshot(page)).parts).toEqual(parts);
  await page.screenshot({ path: 'test-results/bicycle-overview.png' });
  await page.getByRole('button', { name: 'Next step', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Next step', exact: true })).toBeEnabled();
  await settled(page);
  await expect(page.locator('main')).toHaveAttribute('data-step', 'explode');
  expect((await snapshot(page)).parts).toEqual(parts);
  await page.screenshot({ path: 'test-results/bicycle-exploded.png' });
  for (const id of ['frame', 'steering', 'wheels', 'drivetrain', 'saddle', 'ready', 'ride']) {
    await page.keyboard.press('ArrowRight');
    await settled(page);
    await expect(page.locator('main')).toHaveAttribute('data-step', id);
    const partIndex = parts.indexOf(id);
    expect((await snapshot(page)).parts).toEqual(partIndex < 0 ? parts : parts.slice(0, partIndex + 1));
    await page.screenshot({ path: `test-results/bicycle-${id}.png` });
  }
  const onRoad = await snapshot(page);
  expect(onRoad.sections).toEqual(['section:ride']);
  expect(onRoad.width).toBe(960);
  expect(onRoad.height).toBe(540);
  const before = onRoad.camera[0];
  await page.waitForTimeout(400);
  expect((await snapshot(page)).camera[0]).toBeGreaterThan(before);
  await page.keyboard.press('ArrowLeft');
  await settled(page);
  expect((await snapshot(page)).sections).toEqual(['section:assembly']);
  await expect(page.locator('main')).toHaveAttribute('data-step', 'ready');
  expect(errors).toEqual([]);
});

test('navigation interrupts entrances, camera moves, and section changes', async ({ page }) => {
  await page.goto('/?debug');
  await page.waitForFunction(() => Boolean((window as any).__presentation?.render));
  await page.getByRole('button', { name: 'Next step', exact: true }).click();
  await page.evaluate(() => {
    for (let i = 0; i < 2; i++) document.body.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowRight', bubbles: true }));
  });
  await expect(page.locator('main')).toHaveAttribute('data-step', 'steering');
  await settled(page);

  await page.getByRole('button', { name: 'Go to On the road', exact: true }).click();
  await expect(page.locator('main')).toHaveAttribute('data-phase', 'exit');
  await page.getByRole('button', { name: 'Previous step', exact: true }).click();
  await expect(page.locator('main')).toHaveAttribute('data-step', 'ready');
  await settled(page);
  expect((await snapshot(page)).sections).toEqual(['section:assembly']);

  await page.getByRole('button', { name: 'Go to On the road', exact: true }).click();
  await expect(page.locator('main')).toHaveAttribute('data-step', 'ride');
  await expect(page.locator('main')).toHaveAttribute('data-phase', 'enter');
  await page.keyboard.press('ArrowLeft');
  await settled(page);
  await expect(page.locator('main')).toHaveAttribute('data-step', 'ready');
  expect((await snapshot(page)).sections).toEqual(['section:assembly']);
  await page.waitForTimeout(500);
  await expect(page.locator('main')).toHaveAttribute('data-step', 'ready');
  await expect(page.locator('main')).toHaveAttribute('data-phase', 'idle');
});

test('upcoming parts stay unmounted when skipping explanations and going backward', async ({ page }) => {
  await page.goto('/?debug');
  await settled(page);
  const whole = await snapshot(page);
  for (const [label, expected] of [
    ['Steering', ['frame', 'steering']],
    ['The drivetrain', ['frame', 'steering', 'wheels', 'drivetrain']],
    ['The frame', ['frame']],
    ['Exploded view', ['frame', 'steering', 'wheels', 'drivetrain', 'saddle']],
    ['Steering', ['frame', 'steering']],
  ] as const) {
    await page.getByRole('button', { name: `Go to ${label}`, exact: true }).click();
    await settled(page);
    const scene = await snapshot(page);
    expect(scene.parts).toEqual(expected);
    if (expected.length < 5) {
      expect(scene.meshes).toBeLessThan(whole.meshes);
      expect(scene.geometries).toBeLessThan(whole.geometries);
    }
  }
});
test('chapter changes dispose inactive models without growing GPU resources', async ({ page }) => {
  await page.goto('/?debug');
  await settled(page);
  const start = await snapshot(page);
  for (let cycle = 0; cycle < 3; cycle++) {
    await page.getByRole('button', { name: 'Go to On the road', exact: true }).click();
    await settled(page);
    expect((await snapshot(page)).sections).toEqual(['section:ride']);
    await page.getByRole('button', { name: 'Go to The whole bicycle', exact: true }).click();
    await settled(page);
    const after = await snapshot(page);
    expect(after.sections).toEqual(['section:assembly']);
    expect(after.geometries).toBeLessThanOrEqual(start.geometries + 1);
    expect(after.textures).toBeLessThanOrEqual(start.textures + 1);
  }
});

test('floating text stays inside landscape frames and keeps its screen size on zoom', async ({ page }) => {
  for (const size of [{ width: 1280, height: 800 }, { width: 1920, height: 1080 }]) {
    await page.setViewportSize(size);
    await page.goto('/?debug');
    await settled(page);
    const font = await page.locator('.explanation').evaluate(element => getComputedStyle(element).fontSize);
    for (const label of ['The whole bicycle', 'The drivetrain', 'The saddle']) {
      await page.getByRole('button', { name: `Go to ${label}`, exact: true }).click();
      await settled(page);
      const panel = await page.locator('.content-panel').boundingBox();
      const frame = await page.locator('main').boundingBox();
      expect(panel!.x).toBeGreaterThanOrEqual(frame!.x);
      expect(panel!.y).toBeGreaterThanOrEqual(frame!.y + 95);
      expect(panel!.x + panel!.width).toBeLessThanOrEqual(frame!.x + frame!.width);
      expect(panel!.y + panel!.height).toBeLessThanOrEqual(frame!.y + frame!.height - 95);
      expect(await page.locator('.explanation').evaluate(element => getComputedStyle(element).fontSize)).toBe(font);
    }
  }
});

test('reduced motion retains the full story and pauses all travelling motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/?debug');
  await settled(page);
  await page.getByRole('button', { name: 'Go to On the road', exact: true }).click();
  await settled(page);
  const before = await snapshot(page);
  await page.waitForTimeout(300);
  expect((await snapshot(page)).camera).toEqual(before.camera);
  await page.keyboard.press('ArrowLeft');
  await settled(page);
  await expect(page.locator('main')).toHaveAttribute('data-step', 'ready');
});

test('held scenes move subtly, freeze on pause, and respect reduced motion', async ({ page }) => {
  await page.goto('/?debug');
  await settled(page);
  await page.getByRole('button', { name: 'Go to The frame', exact: true }).click();
  await settled(page);
  await page.waitForTimeout(600);
  const before = await snapshot(page);
  await page.waitForTimeout(1500);
  const alive = await snapshot(page);
  const cameraTravel = Math.hypot(...alive.camera.map((value: number, i: number) => value - before.camera[i]));
  expect(cameraTravel).toBeGreaterThan(0.005);
  expect(cameraTravel).toBeLessThan(0.3);
  expect(Math.max(...alive.subjectRotation.map(Math.abs))).toBeLessThan(0.015);
  expect(alive.subjectRotation).not.toEqual(before.subjectRotation);
  expect(alive.parts).toEqual(['frame']);
  await page.screenshot({ path: 'test-results/bicycle-idle-motion.png' });

  await page.getByRole('button', { name: 'Pause animation', exact: true }).click();
  const paused = await snapshot(page);
  await page.waitForTimeout(600);
  const still = await snapshot(page);
  expect(still.camera).toEqual(paused.camera);
  expect(still.subjectRotation).toEqual(paused.subjectRotation);

  await page.keyboard.press('ArrowRight');
  await settled(page);
  await expect(page.locator('main')).toHaveAttribute('data-step', 'steering');
  await page.getByRole('button', { name: 'Resume animation', exact: true }).click();
  await page.waitForTimeout(800);
  expect((await snapshot(page)).subjectRotation).not.toEqual(still.subjectRotation);

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect.poll(async () => (await snapshot(page)).subjectRotation).toEqual([0, 0, 0]);
  const reduced = await snapshot(page);
  await page.waitForTimeout(400);
  expect((await snapshot(page)).camera).toEqual(reduced.camera);
});

test('the bundled starter runs independently of the bicycle', async ({ page }) => {
  await page.goto('http://127.0.0.1:4174/?debug');
  await settled(page);
  await expect(page.getByRole('heading')).toHaveText('Motion, connected.');
  await page.keyboard.press('ArrowRight');
  await settled(page);
  await page.keyboard.press('ArrowRight');
  await settled(page);
  await expect(page.getByRole('heading')).toHaveText('Aligned. Connected. Turning.');
  expect((await snapshot(page)).sections).toEqual(['section:coupling']);
});

test('basic JSON edits change copy and chapter order without changing authored visuals', async ({ page }) => {
  const content = JSON.parse(readFileSync('assets/starter/src/topic/content.json', 'utf8'));
  content.outline = [
    { id: 'operate', title: 'Start with output', steps: ['assemble'] },
    { id: 'explore', title: 'Inspect the input', steps: ['overview'] },
  ];
  content.steps.assemble.title = 'Start with rotation.';
  content.steps.assemble.label = 'The output';
  content.steps.assemble.speakerNotes = 'Presenter-only detail.';
  await page.route('**/src/topic/content.json*', route => route.fulfill({ contentType: 'application/javascript', body: `export default ${JSON.stringify(content)};` }));
  await page.goto('http://127.0.0.1:4174/?debug');
  await settled(page);
  await expect(page.getByRole('heading')).toHaveText('Start with rotation.');
  await expect(page.locator('main')).toHaveAttribute('data-step', 'assemble');
  await expect(page.locator('.step-label')).toHaveText('The output');
  await expect(page.getByRole('button', { name: 'Go to The output', exact: true })).toBeVisible();
  await expect(page.getByRole('combobox', { name: 'Chapter' })).toHaveValue('operate');
  await expect(page.locator('.step-track button')).toHaveCount(1);
  await expect(page.getByText('Presenter-only detail.', { exact: true })).toHaveCount(0);
  await page.getByRole('combobox', { name: 'Chapter' }).selectOption('explore');
  await settled(page);
  await expect(page.locator('main')).toHaveAttribute('data-step', 'overview');
  await expect(page.getByRole('heading')).toHaveText('Motion, connected.');
  await expect(page.getByRole('button', { name: 'Next step', exact: true })).toBeDisabled();
  await page.keyboard.press('ArrowLeft');
  await settled(page);
  await expect(page.locator('main')).toHaveAttribute('data-step', 'assemble');
  expect((await snapshot(page)).sections).toEqual(['section:coupling']);
});
