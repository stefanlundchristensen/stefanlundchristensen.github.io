// Intent: the LinkedIn profile is written once, in src/data/stefan.ts, and
// every public copy matches it exactly. A public copy with a www host or a
// trailing slash is drift. Each test seeds one such drift into a copy of the
// real owner file and reads the check's answer. The public copy is
// scripts/fixtures/public-cv.json, a profile-only JSON Resume file shaped like
// the served /cv.json, copied to public/cv.json in each scratch root.
import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { runCheck, scratchRoot } from './fixture-root.mjs';

const SLUG = 'stefanlchristensen';
const CANONICAL = `https://linkedin.com/in/${SLUG}`;
const publicCopy = readFileSync(
  path.join(
    path.dirname(fileURLToPath(import.meta.url)),
    'fixtures',
    'public-cv.json',
  ),
  'utf8',
);

let site;
beforeEach(() => {
  site = scratchRoot(['src/data/stefan.ts']);
  site.write('public/cv.json', publicCopy);
});
afterEach(() => site.cleanup());

test('the real profile data passes and names the slug', () => {
  const run = runCheck('check-contact.mjs', site.root);
  assert.equal(run.status, 0, run.stderr);
  assert.match(run.stdout, new RegExp(`LinkedIn profile is ${SLUG}`));
});

test('a www host in a public copy fails', () => {
  site.write(
    'public/cv.json',
    site
      .read('public/cv.json')
      .replaceAll(CANONICAL, `https://www.linkedin.com/in/${SLUG}`),
  );
  const run = runCheck('check-contact.mjs', site.root);
  assert.equal(run.status, 1);
  assert.match(
    run.stderr,
    /public[\\/]cv\.json: LinkedIn URL is not https:\/\/linkedin\.com\/in\/stefanlchristensen/,
  );
});

test('a trailing slash in a public copy fails', () => {
  site.write(
    'public/cv.json',
    site.read('public/cv.json').replaceAll(CANONICAL, `${CANONICAL}/`),
  );
  const run = runCheck('check-contact.mjs', site.root);
  assert.equal(run.status, 1);
  assert.match(run.stderr, /public[\\/]cv\.json: LinkedIn URL is not /);
});

test('a public copy with another profile slug fails and points at the owner', () => {
  site.write(
    'public/cv.json',
    site.read('public/cv.json').replaceAll(SLUG, 'someone-else'),
  );
  const run = runCheck('check-contact.mjs', site.root);
  assert.equal(run.status, 1);
  assert.match(
    run.stderr,
    /public[\\/]cv\.json: LinkedIn slug is someone-else, STEFAN\.contact\.linkedin is stefanlchristensen/,
  );
});

test('a page under src/ that pastes the URL fails, even with the right slug', () => {
  site.write('src/pages/about.astro', `<a href="${CANONICAL}">LinkedIn</a>\n`);
  const run = runCheck('check-contact.mjs', site.root);
  assert.equal(run.status, 1);
  assert.match(
    run.stderr,
    /src[\\/]pages[\\/]about\.astro: paste of the LinkedIn URL/,
  );
});

test('an owner file without a LinkedIn path fails before anything else is read', () => {
  site.write(
    'src/data/stefan.ts',
    site
      .read('src/data/stefan.ts')
      .replace(/linkedin: '[^']*'/, "linkedin: ''"),
  );
  const run = runCheck('check-contact.mjs', site.root);
  assert.equal(run.status, 1);
  assert.match(
    run.stderr,
    /set contact\.linkedin to a linkedin\.com\/in\/<slug> path/,
  );
});
