import { expect, test, type Page } from '@playwright/test';
import { lessons } from '../../src/lessons';

const slider = (page: Page) => page.getByLabel('Lesson step');

for (const lesson of lessons) {
  test(`${lesson.id} plays to the end without moving or overflowing`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(String(error)));
    await page.goto(`/lesson/${lesson.id}`);
    const panel = page.getByTestId('panel');
    await expect(panel).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    const height = (await panel.boundingBox())?.height;

    for (const [i, step] of lesson.steps.entries()) {
      if (i > 0) await page.keyboard.press('ArrowRight');
      await expect(page.getByTestId('caption')).toHaveText(step.caption);
      expect((await panel.boundingBox())?.height).toBeCloseTo(height ?? 0, 0);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    expect(await panel.locator('.overflow-x-auto').evaluate((code) => code.scrollWidth - code.clientWidth)).toBeLessThanOrEqual(1);
    expect(errors).toEqual([]);

    await page.goto('/');
    await expect(page.getByText(`1 of ${lessons.length} completed`)).toBeVisible();
  });
}

test('the highlight stays on its line when steps change quickly', async ({ page }) => {
  await page.goto('/lesson/while-loops');
  await expect(slider(page)).toBeVisible();
  for (let i = 0; i < 11; i++) await page.keyboard.press('ArrowRight');
  await expect(slider(page)).toHaveValue('12');
  await expect.poll(() => page.getByTestId('line-bar').evaluate((bar) => {
    const top = bar.parentElement?.getBoundingClientRect().top ?? 0;
    const box = bar.getBoundingClientRect();
    return Math.round((box.top - top) / box.height) + 1;
  })).toBe(8);
});

test('play, pause, speed and the step bar', async ({ page }) => {
  await page.goto('/lesson/slicing');
  await page.getByRole('button', { name: '2x' }).click();
  await page.keyboard.press('Space');
  await expect(page.getByRole('button', { name: 'Pause' })).toBeVisible();
  await expect(slider(page)).toHaveValue('3');
  await page.keyboard.press('Space');
  await expect(page.getByRole('button', { name: 'Play' })).toBeVisible();
  await slider(page).fill('10');
  await expect(slider(page)).toHaveValue('10');
  await page.getByRole('button', { name: 'Restart' }).click();
  await expect(slider(page)).toHaveValue('1');
  await page.reload();
  await expect(page.getByRole('button', { name: '2x' })).toHaveAttribute('aria-pressed', 'true');
});
