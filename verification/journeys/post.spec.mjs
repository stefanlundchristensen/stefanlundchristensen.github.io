// document and window are read inside page.evaluate, which runs in the browser.
/* global document, window */
import { test, expect } from '../site.mjs';

const slug = 'unglamorous-core-of-payments';

// At desktop width the note sits in the left margin, clear of the reading column.
async function expectInMargin(note, paragraph) {
  const box = await note.boundingBox();
  const column = await paragraph.boundingBox();
  expect(box, 'note has a box').not.toBeNull();
  expect(box.x + box.width, 'note ends before the column').toBeLessThanOrEqual(
    column.x,
  );
  expect(box.x, 'note is on the page').toBeGreaterThanOrEqual(0);
  expect(box.y, 'note starts level with its paragraph').toBeGreaterThanOrEqual(
    column.y - 2,
  );
  expect(box.y, 'note starts level with its paragraph').toBeLessThanOrEqual(
    column.y + column.height,
  );
}

test('post', async ({ page, shot, request, browser }) => {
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

  await test.step('a footnote reads as a note beside its sentence', async () => {
    await page.goto(`/posts/${slug}/`);
    const desktop = (page.viewportSize()?.width ?? 0) >= 1000;
    const paragraph = page.locator('.post-body p', {
      hasText: 'direct participants',
    });
    const mark = paragraph.locator('.note-mark');
    const note = paragraph.locator('.note-body');
    await expect(mark).toContainText('1');
    await paragraph.scrollIntoViewIfNeeded();

    if (desktop) {
      await expect(note).toBeVisible();
      await expectInMargin(note, paragraph);
      await shot('post-note');
      await page.evaluate(() => localStorage.setItem('theme', 'dark'));
      await page.reload();
      await paragraph.scrollIntoViewIfNeeded();
      await expect(note).toBeVisible();
      await shot('post-note-dark');
      await page.evaluate(() => localStorage.removeItem('theme'));
      return;
    }

    await expect(note).toBeHidden();
    await shot('post-note-closed');
    await mark.click();
    await expect(note).toBeVisible();
    await shot('post-note-open');
    await mark.click();
    await expect(note).toBeHidden();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(await page.evaluate(() => window.innerWidth));
  });

  await test.step('the notes work with script turned off', async () => {
    const size = page.viewportSize();
    const desktop = (size?.width ?? 0) >= 1000;
    const context = await browser.newContext({
      javaScriptEnabled: false,
      viewport: size,
      isMobile: !desktop,
      hasTouch: !desktop,
    });
    try {
      const bare = await context.newPage();
      await bare.goto(`/posts/${slug}/`);
      const paragraph = bare.locator('.post-body p', {
        hasText: 'direct participants',
      });
      const mark = paragraph.locator('.note-mark');
      const note = paragraph.locator('.note-body');
      if (desktop) {
        await expect(note).toBeVisible();
        await expectInMargin(note, paragraph);
        return;
      }
      await expect(note).toBeHidden();
      await mark.click();
      await expect(note).toBeVisible();
      await mark.click();
      await expect(note).toBeHidden();
    } finally {
      await context.close();
    }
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
