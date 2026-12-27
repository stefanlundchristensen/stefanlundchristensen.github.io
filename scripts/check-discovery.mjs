// robots.txt Sitemap must name the file this build actually emits.
// From the Astro rebuild until 97514d0, robots advertised /sitemap.xml while
// @astrojs/sitemap wrote /sitemap-index.xml. A hand list named STATIC_PAGES
// is the same mistake: working-with-me had to be inserted by hand.
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export function checkDiscovery(root) {
  const errors = [];
  const configPath = path.join(root, 'astro.config.mjs');
  if (!existsSync(configPath)) {
    errors.push(`${configPath} is missing. This check is for the Astro site.`);
    return errors;
  }
  const config = readFileSync(configPath, 'utf8');
  const endpoint = existsSync(path.join(root, 'src/pages/sitemap.xml.ts'));
  const integration =
    /@astrojs\/sitemap['"]/.test(config) && /sitemap\s*\(/.test(config);
  const robotsPath = existsSync(path.join(root, 'public/robots.txt'))
    ? path.join(root, 'public/robots.txt')
    : path.join(root, 'static/robots.txt');
  if (!existsSync(robotsPath)) {
    errors.push('Add public/robots.txt with a Sitemap line. Crawlers read it.');
    return errors;
  }
  const robots = readFileSync(robotsPath, 'utf8');
  const advertised = robots.match(/^Sitemap:\s*\S+/m)?.[0].split(/\s+/)[1];
  let advertisedPath;
  try {
    advertisedPath = advertised ? new URL(advertised).pathname : '';
  } catch {
    advertisedPath = '';
  }

  if (endpoint && integration) {
    errors.push(
      'astro.config.mjs loads @astrojs/sitemap and src/pages/sitemap.xml.ts also exists. Keep the hand-rolled endpoint so each post can carry lastmod, and remove the integration.',
    );
  } else if (endpoint && advertisedPath !== '/sitemap.xml') {
    errors.push(
      `robots.txt advertises ${advertisedPath || '(nothing)'} but src/pages/sitemap.xml.ts is served at /sitemap.xml. Set the Sitemap line to https://stefanchristensen.me/sitemap.xml.`,
    );
  } else if (
    integration &&
    !endpoint &&
    advertisedPath !== '/sitemap-index.xml'
  ) {
    errors.push(
      `robots.txt advertises ${advertisedPath || '(nothing)'} but @astrojs/sitemap writes /sitemap-index.xml. That 404 is what 97514d0 fixed. Set the Sitemap line to https://stefanchristensen.me/sitemap-index.xml.`,
    );
  } else if (!endpoint && !integration) {
    errors.push(
      'No sitemap. Add src/pages/sitemap.xml.ts (it reads sitePages()) and point robots.txt at https://stefanchristensen.me/sitemap.xml.',
    );
  }

  const sitemapSource = path.join(root, 'src/pages/sitemap.xml.ts');
  if (
    existsSync(sitemapSource) &&
    readFileSync(sitemapSource, 'utf8').includes('STATIC_PAGES')
  ) {
    errors.push(
      'src/pages/sitemap.xml.ts keeps a STATIC_PAGES list. Call sitePages() from src/lib/sitePages.ts. A new page was left off that list until someone edited it by hand.',
    );
  }
  return errors;
}

const isMain =
  process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
  const rootFlag = process.argv.indexOf('--root');
  const root =
    rootFlag === -1
      ? path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
      : path.resolve(process.argv[rootFlag + 1]);
  const errors = checkDiscovery(root);
  if (errors.length) {
    console.error(errors.join('\n'));
    process.exit(1);
  }
  console.log(
    'discovery: robots.txt Sitemap matches the generator, and the page list is sitePages()',
  );
}
