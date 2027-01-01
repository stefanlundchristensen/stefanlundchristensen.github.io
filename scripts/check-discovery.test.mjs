// Intent: robots.txt names the sitemap file this build actually emits, and the
// sitemap page list comes from sitePages(). From the Astro rebuild until
// 97514d0 robots advertised /sitemap.xml while @astrojs/sitemap wrote
// /sitemap-index.xml, and a hand list left new pages out (see
// check-discovery.mjs). Each test seeds one such mismatch into a copy of the
// real files and reads the errors checkDiscovery returns.
import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { checkDiscovery } from './check-discovery.mjs';
import { runCheck, scratchRoot } from './fixture-root.mjs';

const FILES = [
  'astro.config.mjs',
  'public/robots.txt',
  'src/pages/sitemap.xml.ts',
];
const ENDPOINT_URL = 'https://stefanchristensen.me/sitemap.xml';
const INDEX_URL = 'https://stefanchristensen.me/sitemap-index.xml';

let site;
beforeEach(() => {
  site = scratchRoot(FILES);
});
afterEach(() => site.cleanup());

// What astro.config.mjs looks like when @astrojs/sitemap replaces the endpoint.
function useIntegration() {
  site.remove('src/pages/sitemap.xml.ts');
  site.write(
    'astro.config.mjs',
    site
      .read('astro.config.mjs')
      .replace(
        "import { defineConfig } from 'astro/config';",
        "import { defineConfig } from 'astro/config';\nimport sitemap from '@astrojs/sitemap';",
      )
      .replace(
        "output: 'static',",
        "output: 'static',\n  integrations: [sitemap()],",
      ),
  );
}

test('the real endpoint, robots.txt and page list agree', () => {
  assert.deepEqual(checkDiscovery(site.root), []);
});

test('robots.txt advertising the integration file while the endpoint serves /sitemap.xml fails', () => {
  site.write(
    'public/robots.txt',
    site.read('public/robots.txt').replace(ENDPOINT_URL, INDEX_URL),
  );
  const [error, ...rest] = checkDiscovery(site.root);
  assert.equal(rest.length, 0);
  assert.match(
    error,
    /robots\.txt advertises \/sitemap-index\.xml but src\/pages\/sitemap\.xml\.ts is served at \/sitemap\.xml/,
  );
});

test('the integration with robots.txt still on /sitemap.xml fails: the 97514d0 bug', () => {
  useIntegration();
  const [error, ...rest] = checkDiscovery(site.root);
  assert.equal(rest.length, 0);
  assert.match(
    error,
    /robots\.txt advertises \/sitemap\.xml but @astrojs\/sitemap writes \/sitemap-index\.xml/,
  );
});

test('the integration with robots.txt on /sitemap-index.xml passes', () => {
  useIntegration();
  site.write(
    'public/robots.txt',
    site.read('public/robots.txt').replace(ENDPOINT_URL, INDEX_URL),
  );
  assert.deepEqual(checkDiscovery(site.root), []);
});

test('the integration and the endpoint together fail', () => {
  site.write(
    'astro.config.mjs',
    site
      .read('astro.config.mjs')
      .replace(
        "import { defineConfig } from 'astro/config';",
        "import { defineConfig } from 'astro/config';\nimport sitemap from '@astrojs/sitemap';",
      )
      .replace(
        "output: 'static',",
        "output: 'static',\n  integrations: [sitemap()],",
      ),
  );
  const [error] = checkDiscovery(site.root);
  assert.match(
    error,
    /loads @astrojs\/sitemap and src\/pages\/sitemap\.xml\.ts also exists/,
  );
});

test('no sitemap source at all fails', () => {
  site.remove('src/pages/sitemap.xml.ts');
  const [error] = checkDiscovery(site.root);
  assert.match(error, /^No sitemap\./);
});

test('a robots.txt without a Sitemap line fails and says nothing is advertised', () => {
  site.write(
    'public/robots.txt',
    site.read('public/robots.txt').replace(/^Sitemap:.*\n/m, ''),
  );
  const [error] = checkDiscovery(site.root);
  assert.match(error, /robots\.txt advertises \(nothing\)/);
});

test('a missing robots.txt fails', () => {
  site.remove('public/robots.txt');
  assert.deepEqual(checkDiscovery(site.root), [
    'Add public/robots.txt with a Sitemap line. Crawlers read it.',
  ]);
});

test('a hand-kept STATIC_PAGES list in the endpoint fails', () => {
  site.write(
    'src/pages/sitemap.xml.ts',
    `const STATIC_PAGES = ['/', '/about/'];\n${site.read('src/pages/sitemap.xml.ts')}`,
  );
  const [error] = checkDiscovery(site.root);
  assert.match(error, /keeps a STATIC_PAGES list\. Call sitePages\(\)/);
});

test('a missing astro.config.mjs fails', () => {
  site.remove('astro.config.mjs');
  const [error] = checkDiscovery(site.root);
  assert.match(error, /astro\.config\.mjs is missing/);
});

test('the script exits 1 with the errors on stderr, and 0 when they agree', () => {
  assert.equal(runCheck('check-discovery.mjs', site.root).status, 0);
  site.write(
    'public/robots.txt',
    site.read('public/robots.txt').replace(ENDPOINT_URL, INDEX_URL),
  );
  const run = runCheck('check-discovery.mjs', site.root);
  assert.equal(run.status, 1);
  assert.match(run.stderr, /robots\.txt advertises \/sitemap-index\.xml/);
});
