import { expect, test } from '@playwright/test';
import { notes } from '../../src/notes';

for (const topic of notes) {
  test(`${topic.id} cards print what they show`, async ({ page }) => {
    await page.goto(`/notes/${topic.id}`);
    for (const [i, card] of topic.cards.entries()) {
      if (i > 0 && i % 2 === 0) await page.getByRole('button', { name: 'Next page' }).click();
      const article = page.locator('article').filter({ has: page.getByRole('heading', { name: card.title }) });
      await article.getByRole('button', { name: `Run ${card.title}` }).click();
      await expect(article.getByRole('button', { name: `Stop ${card.title}` })).toHaveCount(0, { timeout: 60_000 });
      expect(await article.getByTestId('note-output').locator('pre').textContent()).toBe(card.output);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  });
}

test('arrow keys and dots turn the pages', async ({ page }) => {
  await page.goto('/notes/loops');
  await expect(page.getByTestId('carousel')).toBeVisible();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('button', { name: 'Page 2', exact: true })).toHaveAttribute('aria-current', 'page');
  await page.getByRole('button', { name: 'Page 1', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Previous page' })).toBeDisabled();
});
