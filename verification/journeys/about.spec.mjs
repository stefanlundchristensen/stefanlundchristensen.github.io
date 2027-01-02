// document is read inside page.evaluate, which runs in the browser.
/* global document */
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

  // Intent: About should "fit almost on one standard screen so no scrolling".
  // The page is about 890px tall at 1440 wide; 50px of slack covers font rendering that wraps
  // a line differently on another machine, where the old layout ran to 1698px.
  await test.step('a laptop screen shows the whole page with little or no scrolling', async () => {
    if (test.info().project.name !== 'desktop') return;
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/about/');
    await expect(page.getByText('I joined Pleo')).toBeVisible();
    const height = await page.evaluate(
      () => document.documentElement.scrollHeight,
    );
    expect(height).toBeLessThanOrEqual(900 + 50);
    await shot('about-laptop');
  });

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
