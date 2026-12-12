import { expect, test } from '@playwright/test';

test('Study desk has one next action and stages show their prerequisites', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Write your first Python script' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Start lesson' })).toHaveCount(1);
  await page.getByRole('link', { name: 'Data Science', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Prerequisites' })).toBeVisible();
  await page.getByRole('button', { name: 'Русский' }).click();
  await page.getByRole('link', { name: 'PyFlow' }).click();
  await expect(page.getByRole('link', { name: 'Самостоятельное программирование на Python' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(await page.evaluate(() => innerWidth));
});

test('the reusable lesson layout keeps old section links and offers a deeper question', async ({ page, isMobile }) => {
  await page.goto('/#lesson/functions/explain');
  await expect(page.locator('#explain').getByRole('heading', { name: 'How it works' })).toBeVisible();
  const deeper = page.getByText('Go deeper', { exact: true });
  await deeper.click();
  await expect(page.getByText(/Keep calculation and presentation separate/)).toBeVisible();
  await page.getByRole('link', { name: 'Practice', exact: true }).click();
  const editor = page.getByRole('textbox', { name: 'Python code' });
  await editor.fill('print(12)');
  if (isMobile) {
    expect(await editor.evaluate(element => element.getBoundingClientRect().top)).toBeLessThan(
      await page.getByRole('button', { name: 'Run', exact: true }).evaluate(element => element.getBoundingClientRect().top));
  }
  await page.getByRole('button', { name: 'Run', exact: true }).click();
  await expect(page.locator('.output')).toHaveText('12', { timeout: 45_000 });
  await expect(page.locator('.output')).toBeInViewport();
});

test('NumPy compares list repetition and array multiplication in Python', async ({ page }) => {
  await page.goto('/#lesson/numpy-arrays/practice');
  await page.getByText('Predict the output', { exact: true }).click();
  await page.getByRole('textbox', { name: 'What will this code print?' }).fill('[2, 3, 2, 3]\n[4, 6]');
  await page.getByRole('button', { name: 'Run', exact: true }).click();
  await expect(page.locator('.output-comparison')).toContainText('Your prediction matches', { timeout: 55_000 });
});
