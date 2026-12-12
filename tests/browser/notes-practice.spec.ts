import { expect, test } from '@playwright/test';

test('find the star patterns, run a card and turn the page', async ({ page }) => {
  await page.goto('/#notes');
  await page.getByRole('textbox', { name: 'Search notebook' }).fill('pyramid');
  await page.getByRole('link', { name: /^Star patterns/ }).click();
  await expect(page).toHaveURL(/#notes\/patterns$/);
  const square = page.locator('.note-card').filter({ hasText: '1. Square' });
  const output = square.locator('.note-output pre');
  await expect(output).toContainText('* * * * *');
  await square.getByRole('button', { name: 'Run: Square' }).click();
  await expect(output).toHaveText('Running Python…');
  await expect(output).toContainText('* * * * *', { timeout: 45_000 });
  await square.getByRole('button', { name: 'Try it: Square' }).click();
  await expect(page.getByRole('textbox', { name: 'Python code' })).toHaveValue(/for j in range\(n\)/);
  await page.getByRole('button', { name: 'Page 3', exact: true }).click();
  await expect(page.getByRole('heading', { name: '5. Pyramid' })).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(await page.evaluate(() => innerWidth));
});

test('solve an exercise after a failed and an endless attempt', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Learn Python by watching it run.' })).toBeVisible();
  await page.getByRole('link', { name: /Slicing/ }).click();
  await page.getByRole('link', { name: 'Practice', exact: true }).click();
  await page.getByRole('link', { name: /Same both ways/ }).click();
  await expect(page).toHaveURL(/#practice\/slicing\/palindrome$/);
  const editor = page.getByRole('textbox', { name: 'Python code' });
  const grade = page.locator('.grade');
  const submit = page.getByRole('button', { name: 'Submit', exact: true });
  await submit.click();
  await expect(grade).toContainText('0 of 3 tests passed', { timeout: 45_000 });
  await expect(grade).toContainText('is_palindrome("level")');
  await editor.fill('while True:\n    pass');
  await submit.click();
  await expect(grade).toContainText('Stopped after 5 seconds', { timeout: 45_000 });
  await editor.fill('def is_palindrome(text):\n    return text == text[::-1]');
  await submit.click();
  await expect(grade).toContainText('All tests passed', { timeout: 45_000 });
  await page.reload();
  await expect(page.getByRole('link', { name: /Same both ways/ }).getByLabel('Solved')).toBeVisible();
});
