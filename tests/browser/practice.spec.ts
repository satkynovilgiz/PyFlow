import { expect, test, type Page } from '@playwright/test';
import { lessons } from '../../src/lessons';

const total = lessons.flatMap((lesson) => lesson.exercises).length;
const editor = (page: Page) => page.getByLabel('Python code');
const submit = (page: Page) => page.getByRole('button', { name: 'Submit' }).click();

for (const lesson of lessons) {
  test(`${lesson.id} solutions pass the hidden tests`, async ({ page }) => {
    for (const exercise of lesson.exercises) {
      await page.goto(`/practice/${exercise.id}`);
      await editor(page).fill(exercise.solution);
      await submit(page);
      await expect(page.getByText('All tests pass. Well done!'), exercise.id).toBeVisible({ timeout: 60_000 });
    }
    await page.goto('/practice');
    await expect(page.getByText(`${lesson.exercises.length} of ${total} exercises solved`)).toBeVisible();
  });
}

test('a wrong answer shows what was expected', async ({ page }) => {
  await page.goto('/practice/squares');
  await submit(page);
  await expect(page.getByText('0 of 3 tests pass')).toBeVisible({ timeout: 60_000 });
  await expect(page.getByText('expected [1, 4, 9], got None')).toBeVisible();
  await page.getByRole('button', { name: 'Hint' }).click();
  await expect(page.getByText('You need no "if" here.')).toBeVisible();
});

test('errors name the line, and endless loops can be stopped or time out', async ({ page }) => {
  await page.goto('/lesson/slicing');
  const output = page.getByTestId('console');
  await editor(page).fill('x = 1\nprint(x / 0)');
  await page.getByRole('button', { name: 'Run', exact: true }).click();
  await expect(output.getByRole('alert')).toContainText('Line 2: ZeroDivisionError', { timeout: 60_000 });

  await editor(page).fill('print("hi")\nwhile True:\n    pass');
  await editor(page).press('Control+Enter');
  await expect(output).toContainText('hi', { timeout: 60_000 });
  await page.getByRole('button', { name: 'Stop' }).click();
  await expect(output).toContainText('Stopped.');

  await page.getByRole('button', { name: 'Run', exact: true }).click();
  await expect(output).toContainText('Stopped after 5 seconds', { timeout: 60_000 });
});

test('code and progress are kept until they are reset', async ({ page }) => {
  await page.goto('/practice/squares');
  await editor(page).fill('def squares(nums):\n    return [n * n for n in nums]');
  await submit(page);
  await expect(page.getByText('All tests pass')).toBeVisible({ timeout: 60_000 });
  await page.reload();
  await expect(editor(page)).toContainText('return [n * n for n in nums]');

  await page.goto('/');
  await page.getByRole('button', { name: 'Reset progress' }).click();
  await page.getByRole('button', { name: 'Delete', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Reset progress' })).toHaveCount(0);
  await page.goto('/practice/squares');
  await expect(editor(page)).toContainText('pass');
});
