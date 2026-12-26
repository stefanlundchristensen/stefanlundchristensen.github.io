import { test, expect } from '../site.mjs';

const slug = 'unglamorous-core-of-payments';

test('post', async ({ page, shot, request }) => {
  await page.goto('/posts/');
  await page.locator(`main a[href="/posts/${slug}/"]`).click();
  await expect(page).toHaveURL(new RegExp(`/posts/${slug}/$`));
  const title = (await page.getByRole('heading', { level: 1 }).innerText()).trim();
  await shot('post');

  await test.step('reading progress follows the scroll', async () => {
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight / 2));
    await expect.poll(() => page.locator('.reading-progress').evaluate((bar) => parseFloat(bar.style.width))).toBeGreaterThan(10);
    await shot('post-middle');
  });

  await test.step('the markdown copy and the feed carry the same title', async () => {
    await expect(page.locator(`link[type="text/markdown"][href="/posts/${slug}.md"]`)).toBeAttached();
    for (const path of [`/posts/${slug}.md`, '/rss.xml']) {
      const response = await request.get(path);
      expect(response.status(), path).toBe(200);
      expect(await response.text(), path).toContain(title);
    }
  });
});
