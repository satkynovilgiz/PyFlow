import { expect, test, type Page } from '@playwright/test';

const fits = async (page: Page) => expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(await page.evaluate(() => innerWidth));

test('step through the comprehension in both languages', async ({ page }) => {
  await page.goto('/#lesson/comprehensions');
  const panel = page.getByRole('region', { name: 'Step-by-step code: comprehension.py' });
  const caption = panel.locator('[aria-live=polite]');
  await expect(caption).toHaveText('nums holds 5 numbers');
  const height = (await panel.boundingBox())?.height;
  for (let step = 0; step < 5; step++) await panel.getByRole('button', { name: 'Next', exact: true }).click();
  await expect(caption).toHaveText('6 is even: keep 6 * 6 = 36');
  await expect(panel.locator('.wt-live')).toContainText('out = [64, 36]');
  await expect(panel.locator('[aria-current=step]')).toHaveText('out.append(x * x)');
  expect((await panel.boundingBox())?.height).toBe(height);
  await page.getByRole('button', { name: 'Русский' }).click();
  const russian = page.getByRole('region', { name: 'Код по шагам: comprehension.py' });
  await expect(russian.locator('[aria-live=polite]')).toHaveText('6 чётное: оставляем 6 * 6 = 36');
  await fits(page);
});

test('keyboard, scrubber and Play control a walkthrough', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#watch/slicing');
  const panel = page.getByRole('region', { name: 'Step-by-step code: slicing.py' });
  const count = panel.locator('.wt-count');
  await panel.focus();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowLeft');
  await expect(count).toHaveText('2 / 12');
  expect(await panel.evaluate(element => element.getAnimations({ subtree: true }).length)).toBe(0);
  await panel.getByRole('button', { name: '2×' }).click();
  await panel.focus();
  await page.keyboard.press('Space');
  await expect(count).toHaveText('4 / 12');
  await page.keyboard.press('Space');
  await expect(panel.getByRole('button', { name: 'Play', exact: true })).toBeVisible();
  await panel.getByRole('slider', { name: 'Step' }).fill('11');
  await expect(panel.locator('.wt-live')).toContainText('c = [60, 50, 40, 30, 20, 10]');
  await fits(page);
});

test('step through your own program in the playground', async ({ page }) => {
  await page.goto('/#lesson/variables/practice');
  const editor = page.getByRole('textbox', { name: 'Python code' });
  await editor.fill('x = 1\nx = x + 1\nprint(x)');
  await page.getByRole('button', { name: 'Step through' }).click();
  const panel = page.getByRole('region', { name: 'Step-by-step code: main.py' });
  await expect(panel.locator('[aria-live=polite]')).toHaveText('about to run line 1', { timeout: 45_000 });
  for (let step = 0; step < 3; step++) await panel.getByRole('button', { name: 'Next', exact: true }).click();
  await expect(panel.locator('[aria-live=polite]')).toHaveText('finished');
  await expect(panel.locator('.wt-live .wt-print')).toContainText('2');
  await expect(page.locator('.output')).toHaveText('2');
  await fits(page);
  await editor.fill('import numpy as np');
  await expect(page.getByRole('button', { name: 'Step through' })).toHaveCount(0);
  await expect(panel).toHaveCount(0);
});
