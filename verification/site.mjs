// The test object every journey uses: a page that cannot reach the internet, plus `shot` for evidence.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { test as base, expect } from '@playwright/test';

export { expect };

const root = new URL('../', import.meta.url);
const read = (file) => readFileSync(new URL(file, root), 'utf8');

// Google Fonts is the only third party the site may ask for. The guard blocks it too.
const EXPECTED_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com'];

export function weddingConfig() {
  const context = { window: {} };
  vm.runInNewContext(read('public/wedding/assets/config.js'), context);
  return context.window.WEDDING_CONFIG;
}

// Runs the repo's own wishes-apps-script.gs against rows in memory, so a page and script that
// no longer agree fail here. Nothing is sent to Google.
function fakeWishes() {
  const rows = [];
  const sheet = {
    getLastRow: () => rows.length,
    appendRow: (row) => rows.push(row),
    deleteRow: (n) => rows.splice(n - 1, 1),
    setFrozenRows() {},
    getRange: (row, column, count) => ({
      setFontWeight() {},
      getValues: () =>
        rows.slice(row - 1, row - 1 + count).map((r) => [r[column - 1]]),
    }),
  };
  const context = {
    console,
    SpreadsheetApp: {
      getActiveSpreadsheet: () => ({ getSheetByName: () => sheet }),
    },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    ContentService: {
      MimeType: { JSON: 'json' },
      createTextOutput: (text) => ({ setMimeType: () => text }),
    },
  };
  vm.runInNewContext(read('wedding-tools/wishes-apps-script.gs'), context);
  return {
    get: () => context.doGet(),
    post: (parameter) => context.doPost({ parameter }),
    titles: () => rows.slice(1).map((r) => r[0]),
  };
}

export const test = base.extend({
  // What the fake Google endpoints received during this journey.
  // Playwright needs the destructuring pattern even when a fixture takes no inputs.
  // eslint-disable-next-line no-empty-pattern
  google: async ({}, use) => use({ wishes: fakeWishes(), rsvps: [] }),

  guard: [
    async ({ page, baseURL, google }, use) => {
      const { wishesEndpoint, rsvpEndpoint } = weddingConfig();
      const unexpected = [];
      const errors = [];
      page.on('pageerror', (error) => errors.push(error.message));
      await page.context().route('**/*', async (route) => {
        const request = route.request();
        const url = request.url();
        if (new URL(url).origin === new URL(baseURL).origin)
          return route.continue();
        const form = Object.fromEntries(
          new URLSearchParams(request.postData() || ''),
        );
        const answer = (body) =>
          route.fulfill({
            contentType: 'application/json',
            headers: { 'access-control-allow-origin': '*' },
            body,
          });
        if (url === wishesEndpoint)
          return answer(
            request.method() === 'POST'
              ? google.wishes.post(form)
              : google.wishes.get(),
          );
        if (url === rsvpEndpoint && request.method() === 'POST') {
          google.rsvps.push(form);
          return answer('{"ok":true}');
        }
        if (!EXPECTED_HOSTS.includes(new URL(url).hostname))
          unexpected.push(`${request.method()} ${url}`);
        return route.abort();
      });
      await use();
      expect(
        unexpected,
        'requests to hosts the site is not known to use',
      ).toEqual([]);
      expect(errors, 'uncaught errors in the page').toEqual([]);
    },
    { auto: true },
  ],

  shot: async ({ page }, use, info) =>
    use(async (name) => {
      const path = fileURLToPath(
        new URL(
          `verification/evidence/screenshots/${name}-${info.project.name}.png`,
          root,
        ),
      );
      await page.screenshot({ path, animations: 'disabled' });
      await info.attach(name, { path, contentType: 'image/png' });
    }),
});
