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
    const toggle = page.getByRole('button', { name: 'Switch to dark mode' });
    await expect(toggle).toHaveAttribute('title', 'Dark mode');
    await toggle.click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(toggle).toHaveCount(0);
    const back = page.getByRole('button', { name: 'Switch to light mode' });
    await expect(back).toHaveAttribute('title', 'Light mode');
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(back).toHaveText('☀');
    await shot('home-dark');
  });

  await test.step('an essay link opens that essay', async () => {
    await page.getByRole('tab', { name: 'Writing' }).click();
    const link = page.locator('#panel-a a[href^="/posts/"]').first();
    const title = (await link.locator('.track-title').innerText()).trim();
    await link.click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
  });

  await test.step('the theme still switches when storage is blocked', async () => {
    await page.addInitScript(() => {
      const blocked = () => {
        throw new DOMException('Blocked', 'SecurityError');
      };
      Storage.prototype.getItem = blocked;
      Storage.prototype.setItem = blocked;
    });
    await page.goto('/');
    await expect(page.locator('html')).not.toHaveAttribute(
      'data-theme',
      'dark',
    );
    await page.getByRole('button', { name: 'Switch to dark mode' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(
      page.getByRole('button', { name: 'Switch to light mode' }),
    ).toBeVisible();
  });
});
