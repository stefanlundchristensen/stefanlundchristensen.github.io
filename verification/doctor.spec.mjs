// Read-only checks that the setup can be trusted. The journeys do not run if one fails.
import { execFileSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { test, expect, weddingConfig } from './site.mjs';

const names = (dir, ending) =>
  readdirSync(new URL(dir, import.meta.url))
    .filter((file) => file.endsWith(ending))
    .map((file) => file.slice(0, -ending.length))
    .sort();

test('the preview serves this site', async ({ page }) => {
  const response = await page.goto('/');
  expect(response.status()).toBe(200);
  await expect(page).toHaveTitle(/Stefan Christensen/);
});

test('every feature file has a journey, and every journey a feature file', () => {
  expect(names('./journeys/', '.spec.mjs')).toEqual(
    names('./features/', '.md'),
  );
});

test('the fake Google endpoints stand in for the configured ones', () => {
  const { wishesEndpoint, rsvpEndpoint } = weddingConfig();
  expect(wishesEndpoint).toMatch(/^https:\/\/script\.google\.com\//);
  expect(rsvpEndpoint).toMatch(/^https:\/\/script\.google\.com\//);
  expect(wishesEndpoint).not.toBe(rsvpEndpoint);
});

test('wishes.yaml is well formed', () => {
  execFileSync(
    'node',
    [
      fileURLToPath(
        new URL('../wedding-tools/check-wishes.cjs', import.meta.url),
      ),
    ],
    { stdio: 'pipe' },
  );
});
