import { test, expect } from '../site.mjs';

test('home', async ({ page, shot }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Stefan Christensen',
  );
  await shot('home');

  await test.step('the music side opens and has its own address', async () => {
    await page.getByRole('tab', { name: 'Music' }).click();
    await expect(page.locator('#panel-b')).toBeVisible();
    await expect(page.locator('#panel-a')).toBeHidden();
    await expect(page).toHaveURL(/#side-b$/);
    await shot('home-music');
    await page.reload();
    await expect(page.locator('#panel-b')).toBeVisible();
  });

  await test.step('dark mode switches on and is remembered', async () => {
    await page.getByRole('button', { name: 'Switch to dark mode' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await shot('home-dark');
  });

  await test.step('an essay link opens that essay', async () => {
    await page.getByRole('tab', { name: 'Writing' }).click();
    const link = page.locator('#panel-a a[href^="/posts/"]').first();
    const title = (await link.locator('.track-title').innerText()).trim();
    await link.click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
  });
});
