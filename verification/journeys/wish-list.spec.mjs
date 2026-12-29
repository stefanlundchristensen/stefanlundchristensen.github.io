import { test, expect } from '../site.mjs';

test('wish-list', async ({ page, shot, google }) => {
  page.on('dialog', (dialog) => dialog.accept()); // "Fjern reservationen?"
  const open = async () => {
    await page.goto('/wedding/oenskeliste/');
    await expect(page.locator('#wishes-hint')).toBeVisible(); // shown once reservations have loaded
  };
  const wish = (title) =>
    page
      .locator('#wishes li')
      .filter({ has: page.getByText(title, { exact: true }) });
  await open();
  expect(await page.locator('#wishes li').count()).toBeGreaterThan(0);

  // Any free wish will do, so the journey keeps working when wishes are added or marked reserved.
  const whole = page.locator(
    '#wishes li:has(> button.wish-action):not(.is-reserved)',
  );
  const shared = page.locator(
    '#wishes li:has(.wish-controls):not(.is-reserved)',
  );

  if (await whole.count())
    await test.step('reserve a wish, reload, and remove the reservation', async () => {
      const title = await whole.first().locator('.wish-title').innerText();
      await wish(title).getByRole('button').click();
      await expect(page.locator('#wishes-status')).toHaveText(
        `Tak! »${title}« er reserveret.`,
      );
      await expect(wish(title)).toHaveClass('is-reserved');
      expect(google.wishes.titles()).toEqual([title]);
      await wish(title).scrollIntoViewIfNeeded();
      await shot('wish-reserved');
      await open();
      await expect(wish(title)).toHaveClass('is-reserved');
      await wish(title)
        .getByRole('button', { name: 'Fjern reservation' })
        .click();
      await expect(wish(title)).not.toHaveClass('is-reserved');
      expect(google.wishes.titles()).toEqual([]);
    });
  else
    test.info().annotations.push({
      type: 'not checked',
      description: 'No free whole wish to reserve.',
    });

  if (await shared.count())
    await test.step('reserve one piece of a wish with a quantity', async () => {
      const title = await shared.first().locator('.wish-title').innerText();
      await wish(title).getByRole('button', { name: 'Reservér' }).click();
      await wish(title).getByRole('combobox').selectOption('1');
      await wish(title).getByRole('button', { name: 'Reservér' }).click();
      await expect(page.locator('#wishes-status')).toHaveText(
        `Tak! I har reserveret 1 stk. af »${title}«.`,
      );
      await expect(wish(title).locator('.wish-left')).toContainText('1 af ');
      expect(google.wishes.titles()).toEqual([`${title} · 1`]);
      await shot('wish-shared');
    });
  else
    test.info().annotations.push({
      type: 'not checked',
      description: 'No free wish with a quantity.',
    });
});
