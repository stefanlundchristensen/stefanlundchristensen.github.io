import { test, expect } from '../site.mjs';

test('about', async ({ page, shot, request }) => {
  await page.goto('/');
  await page
    .getByRole('navigation')
    .getByRole('link', { name: 'About' })
    .click();
  await expect(page).toHaveURL(/\/about\/$/);
  await expect(page.getByText('I joined Pleo')).toBeVisible();
  await shot('about');

  await test.step('the career history opens', async () => {
    await page.locator('a[href="/experience/"]').first().click();
    await expect(page).toHaveURL(/\/experience\/$/);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await shot('experience');
  });

  await test.step('the sitemap lists the page', async () => {
    expect(await (await request.get('/sitemap.xml')).text()).toContain(
      '/about/</loc>',
    );
  });
});
