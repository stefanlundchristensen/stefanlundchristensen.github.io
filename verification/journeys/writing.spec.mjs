import { readdirSync, readFileSync } from 'node:fs';
import { test, expect } from '../site.mjs';

const dir = new URL('../../src/content/posts/', import.meta.url);
const drafts = readdirSync(dir)
  .filter(
    (file) =>
      file.endsWith('.md') &&
      /^draft:\s*true/m.test(readFileSync(new URL(file, dir), 'utf8')),
  )
  .map((file) => `/posts/${file.slice(0, -3)}/`);

test('writing', async ({ page, shot, request }) => {
  await page.goto('/');
  await page
    .getByRole('navigation')
    .getByRole('link', { name: 'Writing' })
    .click();
  await expect(page).toHaveURL(/\/posts\/$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Writing');
  await shot('writing');

  const links = await page
    .locator('main a[href^="/posts/"]')
    .evaluateAll((all) => all.map((a) => a.getAttribute('href')));
  expect(links.length).toBeGreaterThan(0);

  await test.step('no draft is listed or reachable', async () => {
    expect(links.filter((href) => drafts.includes(href))).toEqual([]);
    for (const href of drafts)
      expect((await request.get(href)).status(), href).toBe(404);
  });

  await test.step('every listed essay opens', async () => {
    for (const href of links)
      expect((await request.get(href)).status(), href).toBe(200);
    const first = page.locator('main a[href^="/posts/"]').first();
    const title = (await first.locator('.title').innerText()).trim();
    await first.click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
  });
});
