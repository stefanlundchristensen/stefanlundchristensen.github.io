import { test, expect } from '../site.mjs';

const slug = 'unglamorous-core-of-payments';

test('post', async ({ page, shot, request }) => {
  await page.goto('/posts/');
  await page.locator(`main a[href="/posts/${slug}/"]`).click();
  await expect(page).toHaveURL(new RegExp(`/posts/${slug}/$`));
  const title = (
    await page.getByRole('heading', { level: 1 }).innerText()
  ).trim();
  await shot('post');

  await test.step('the essay ends with a way back to writing', async () => {
    await page.locator('.author-note').scrollIntoViewIfNeeded();
    await shot('post-end');
    await page
      .locator('.author-note')
      .getByRole('link', { name: 'More writing' })
      .click();
    await expect(page).toHaveURL(/\/posts\/$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Writing');
  });

  await test.step('the markdown copy carries the same title', async () => {
    await page.goto(`/posts/${slug}/`);
    await expect(
      page.locator(`link[type="text/markdown"][href="/posts/${slug}.md"]`),
    ).toBeAttached();
    const response = await request.get(`/posts/${slug}.md`);
    expect(response.status()).toBe(200);
    expect(await response.text()).toContain(title);
  });
});
