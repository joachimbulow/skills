import { expect, test, type Page } from '@playwright/test';

const url = 'http://127.0.0.1:4175/?debug';
async function settled(page: Page) {
  await expect(page.locator('main')).toHaveAttribute('data-phase', 'idle');
  await page.waitForFunction(() => Boolean((window as any).__presentation?.render));
  await expect(page.locator('[data-node]').first()).toBeVisible();
}
async function parts(page: Page) {
  return page.evaluate(() => (window as any).__presentation.snapshot().parts.filter((id: string) => id !== 'request-marker'));
}
const architecture = ['client', 'balancer', 'a', 'b', 'cache', 'database', 'queue'];

test('architecture routes retain the correct state owner when navigating and jumping', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(url);
  await settled(page);
  expect(await parts(page)).toEqual(architecture);
  const labels = await page.evaluateHandle(() => Array.from(document.querySelectorAll('[data-node]')));
  await page.screenshot({ path: 'test-results/architecture-overview.png' });
  for (const id of ['local-a', 'local-b', 'database', 'cache', 'queue']) {
    await page.keyboard.press('ArrowRight');
    expect(await parts(page)).toEqual(architecture);
    await settled(page);
    await expect(page.locator('main')).toHaveAttribute('data-step', id);
    expect(await parts(page)).toEqual(architecture);
    await expect(page.locator('[data-node]')).toHaveCount(architecture.length);
    expect(await page.evaluate(previous => previous.every((node, i) => node === document.querySelectorAll('[data-node]')[i]), labels)).toBe(true);
    if (id.startsWith('local-')) {
      await expect(page.locator('[data-node="a"]')).toContainText('local cart: 2 items');
      await expect(page.locator('[data-node="b"]')).toContainText('no local cart');
      for (const node of ['cache', 'database', 'queue']) await expect(page.locator(`[data-node="${node}"]`)).toContainText('unused on this path');
    } else {
      await expect(page.locator(`[data-node="${id === 'queue' ? 'b' : 'a'}"]`)).toContainText('cart stored externally');
      await expect(page.locator('[data-node="database"]')).toContainText('alice-42: 2 items');
    }
    await page.screenshot({ path: `test-results/architecture-${id}.png` });
  }
  await expect(page.locator('[data-node="queue"]')).toContainText('job enqueued');
  await page.getByRole('button', { name: 'Go to A different backend', exact: true }).click();
  await settled(page);
  expect(await parts(page)).toEqual(architecture);
  await expect(page.locator('[data-node="a"]')).toContainText('local cart: 2 items');
  await page.getByRole('button', { name: 'Go to A cached read', exact: true }).click();
  await settled(page);
  await expect(page.locator('[data-node="cache"]')).toContainText('hit: 2 items');
  await page.getByRole('button', { name: 'Go to Hand off work', exact: true }).click();
  await settled(page);
  const before = await page.evaluate(() => (window as any).__presentation.snapshot());
  for (let i = 0; i < 3; i++) {
    await page.getByRole('button', { name: 'Go to A cart on Server A', exact: true }).click();
    await settled(page);
    expect(await parts(page)).toEqual(architecture);
    await page.getByRole('button', { name: 'Go to Hand off work', exact: true }).click();
    await settled(page);
  }
  const after = await page.evaluate(() => (window as any).__presentation.snapshot());
  expect(after.geometries).toBeLessThanOrEqual(before.geometries);
  expect(after.textures).toBeLessThanOrEqual(before.textures);
  expect(errors).toEqual([]);
});

test('architecture labels remain readable and navigation works with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const viewport of [{ width: 1280, height: 720 }, { width: 1920, height: 1080 }]) {
    await page.setViewportSize(viewport);
    await page.goto(url);
    await settled(page);
    const font = await page.locator('[data-node]').first().evaluate(el => getComputedStyle(el).fontSize);
    for (const label of ['The building blocks', 'A cart on Server A', 'Move the state out', 'A cached read', 'Hand off work']) {
      await page.getByRole('button', { name: `Go to ${label}`, exact: true }).click();
      await settled(page);
      const frame = (await page.locator('main').boundingBox())!;
      const panel = (await page.locator('.content-panel').boundingBox())!;
      for (const node of await page.locator('[data-node]').all()) {
        await expect(node).toBeVisible();
        const box = (await node.boundingBox())!;
        expect(box.x).toBeGreaterThanOrEqual(frame.x);
        expect(box.y).toBeGreaterThanOrEqual(frame.y + 90);
        expect(box.x + box.width).toBeLessThanOrEqual(panel.x);
        expect(box.y + box.height).toBeLessThanOrEqual(frame.y + frame.height - 90);
      }
      await expect(page.locator('.architecture-labels')).toHaveCount(1);
      expect(await page.locator('[data-node]').first().evaluate(el => getComputedStyle(el).fontSize)).toBe(font);
    }
    const before = await page.evaluate(() => (window as any).__presentation.snapshot());
    await page.waitForTimeout(300);
    expect((await page.evaluate(() => (window as any).__presentation.snapshot())).camera).toEqual(before.camera);
  }
});
