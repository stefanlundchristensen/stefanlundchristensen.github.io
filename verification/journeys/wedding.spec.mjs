import { test, expect } from '../site.mjs';

test('wedding', async ({ page, shot, request, google }) => {
  // Before the party: from 7 March 2027 the page hides the reply form.
  await page.clock.setFixedTime(new Date('2027-01-02T12:00:00Z'));
  await page.goto('/wedding/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('fest!');
  await expect(page.locator('#countdown')).toHaveText('Om 63 dage');
  await shot('wedding');

  await test.step('the calendar file downloads', async () => {
    const response = await request.get(
      await page.locator('#calendar').evaluate((a) => a.href),
    );
    expect(response.status()).toBe(200);
    expect(await response.text()).toContain('BEGIN:VEVENT');
  });

  await test.step('a practical question opens', async () => {
    const question = page.locator('details', {
      has: page.locator('summary', { hasText: 'Find vej' }),
    });
    await question.locator('summary').click();
    await expect(question.locator('p').first()).toBeVisible();
  });

  await test.step('a guest answers the invitation, one question at a time', async () => {
    const next = page.locator('#step-next');
    await page.getByLabel('Ja, vi glæder os!').click();
    await expect(page.locator('#names')).toBeVisible(); // tapping an answer moves on by itself
    await page.locator('#names').fill('Test Testesen');
    await next.click();
    await page.locator('#count').fill('2');
    await next.click();
    await page.locator('#diet').fill('Ingen');
    await next.click();
    await page.locator('#song').fill('Testsang');
    await next.click();
    await page.locator('#email').fill('test@example.com');
    await shot('wedding-reply');
    await next.click();
    await page.locator('#rsvp-form [type=submit]').click();
    await expect(page.locator('#form-result')).toContainText(
      'Tak! Vi har modtaget jeres svar',
    );
    await shot('wedding-reply-sent');
    expect(google.rsvps).toEqual([
      expect.objectContaining({
        attendance: 'yes',
        names: 'Test Testesen',
        guest_count: '2',
        email: 'test@example.com',
      }),
    ]);
  });
});
