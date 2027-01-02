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

  // Intent: post formatting should look right. At desktop width the revision note used to wrap
  // in the narrow margin and leave a gap under the summary.
  await test.step('the revision note reads in the reading column under the summary', async () => {
    const note = page.locator('.post-heading .post-revision');
    await expect(note).toContainText('Last refined');
    const title = await page.locator('.post-title').boundingBox();
    const dek = await page.locator('.post-dek').boundingBox();
    const box = await note.boundingBox();
    expect(box.x, 'note starts at the title edge').toBeCloseTo(title.x, 0);
    expect(box.y, 'note is under the summary').toBeGreaterThanOrEqual(
      dek.y + dek.height,
    );
    if ((page.viewportSize()?.width ?? 0) < 1000) return;
    const head = await page.locator('.post-head').boundingBox();
    const gap = head.y + head.height - (box.y + box.height);
    // The header's own bottom padding is 36px; anything much larger is empty space.
    expect(gap, 'space under the note').toBeLessThanOrEqual(40);
  });

  await test.step('the walkthrough rows line up with the reading column', async () => {
    const walk = page.locator('#walkthrough');
    await walk.scrollIntoViewIfNeeded();
    const edge = await walk.boundingBox();
    const rows = walk.locator('li');
    for (let i = 0; i < (await rows.count()); i++) {
      const row = await rows.nth(i).boundingBox();
      expect(row.x, `row ${i + 1} left edge`).toBeCloseTo(edge.x, 0);
      expect(row.x + row.width, `row ${i + 1} right edge`).toBeCloseTo(
        edge.x + edge.width,
        0,
      );
    }
    await shot('post-walk');
  });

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

  await test.step('the Faster Payments figure reads whole, then steps', async () => {
    await page.goto('/posts/european-payment-rails/');
    const figure = page.locator('#walkthrough');
    const steps = figure.locator('[data-step]');
    const words = figure.locator('[data-step] p');
    await figure.scrollIntoViewIfNeeded();
    await expect(steps).toHaveCount(7);
    // Every step's two lines are readable before anything is pressed.
    for (const line of await words.all()) await expect(line).toBeVisible();
    await expect(figure.getByText('Nothing happens.')).toBeVisible();
    await shot('figure-all');

    await figure.getByRole('button', { name: 'Step through' }).click();
    await expect(figure.locator('[data-current]')).toHaveCount(1);
    await expect(figure.locator('[data-place]')).toHaveText(
      '1 of 7: The question',
    );
    await expect(figure.getByText('Nothing happens.')).toBeHidden();
    await figure.getByRole('button', { name: 'Next' }).click();
    await figure.getByRole('button', { name: 'Next' }).click();
    await expect(figure.locator('[data-place]')).toHaveText('3 of 7: 9pm');
    await expect(figure.getByText('Nothing happens.')).toBeVisible();
    await shot('figure-step');

    await page.evaluate(() => localStorage.setItem('theme', 'dark'));
    await page.reload();
    await figure.scrollIntoViewIfNeeded();
    await figure.getByRole('button', { name: 'Step through' }).click();
    await figure.getByRole('button', { name: 'Next' }).click();
    await shot('figure-step-dark');
    await page.evaluate(() => localStorage.removeItem('theme'));

    const next = figure.locator('[data-next]');
    while ((await next.innerText()) !== 'Show all') await next.click();
    await expect(figure.locator('[data-place]')).toHaveText(
      '7 of 7: The second bank',
    );
    await next.click();
    await expect(figure.locator('[data-current]')).toHaveCount(0);
    await expect(figure.getByText('Nothing happens.')).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(await page.evaluate(() => window.innerWidth));
  });

  await test.step('the figure works with script turned off', async () => {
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
      await bare.goto('/posts/european-payment-rails/');
      const figure = bare.locator('#walkthrough');
      await expect(figure.locator('[data-step] p')).toHaveCount(14);
      for (const line of await figure.locator('[data-step] p').all())
        await expect(line).toBeVisible();
      await expect(figure.locator('.walk-controls')).toBeHidden();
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
