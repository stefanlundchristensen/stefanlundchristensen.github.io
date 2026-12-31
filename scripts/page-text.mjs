// Visible text, not markup. Script and style hold the clock, JSON-LD and
// component code. Hashing those would pin a build artifact, not the words
// on the page. Essay routes are absent on purpose: the pin is four pages.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

export const HELLO_DIGEST =
  '185f8db32271fe25f561a6fc938b2e264306ec304eda518007d1764826381969';

export const PAGE_ROUTES = ['/', '/about/', '/now/', '/posts/'];

const NAMED_ENTITIES = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: '\u00a0',
  mdash: '\u2014',
  ndash: '\u2013',
  rsquo: '\u2019',
  lsquo: '\u2018',
  rdquo: '\u201d',
  ldquo: '\u201c',
  hellip: '\u2026',
  middot: '\u00b7',
  times: '\u00d7',
  shy: '\u00ad',
};

export function hashBytes(bytes) {
  return createHash('sha256').update(bytes).digest('hex');
}

export function helloUnitCheck() {
  const bytes = Buffer.from('Hello');
  if (bytes.length !== 5 || bytes.includes(0x0a)) {
    return 'unit check: Hello must be the five bytes 48 65 6c 6c 6f, with no newline';
  }
  const digest = hashBytes(bytes);
  if (digest !== HELLO_DIGEST) {
    return `unit check: SHA-256 of Hello is ${digest}, expected ${HELLO_DIGEST}`;
  }
  return null;
}

function decodeCodePoint(value) {
  if (!Number.isInteger(value) || value < 0 || value > 0x10ffff) return '';
  return String.fromCodePoint(value);
}

function decodeEntities(text) {
  return text
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) =>
      decodeCodePoint(Number.parseInt(hex, 16)),
    )
    .replace(/&#([0-9]+);/g, (_, dec) =>
      decodeCodePoint(Number.parseInt(dec, 10)),
    )
    .replace(/&([a-z]+);/gi, (all, name) => NAMED_ENTITIES[name] ?? all);
}

export function visibleText(html) {
  const stripped = html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<noscript\b[^>]*>[\s\S]*?<\/noscript>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<[^>]+>/g, ' ');
  return decodeEntities(stripped).replace(/\s+/g, ' ').trim();
}

export function hashVisible(html) {
  return hashBytes(Buffer.from(visibleText(html), 'utf8'));
}

export function formatPin(entries) {
  return (
    entries.map((entry) => `${entry.hash}  ${entry.route}`).join('\n') + '\n'
  );
}

export function pageHtmlPath(distDir, route) {
  if (route === '/') return path.join(distDir, 'index.html');
  const rel = route.replace(/^\//, '').replace(/\/$/, '');
  return path.join(distDir, rel, 'index.html');
}

export function parsePin(text) {
  const errors = [];
  const entries = [];
  const lines = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');
  if (lines.at(-1) !== '') {
    errors.push('proof/pages.sha256 must end with a newline');
  }
  const body = lines.at(-1) === '' ? lines.slice(0, -1) : lines;
  body.forEach((line, index) => {
    const match = /^([0-9a-f]{64}) {2}(\/\S*)$/.exec(line);
    if (!match) {
      errors.push(
        `proof/pages.sha256:${index + 1}: expected "<64 hex>  <route>", got ${JSON.stringify(line)}`,
      );
      return;
    }
    entries.push({ hash: match[1], route: match[2] });
  });
  return { entries, errors };
}

function sameRoutes(entries) {
  if (entries.length !== PAGE_ROUTES.length) return false;
  return entries.every((entry, index) => entry.route === PAGE_ROUTES[index]);
}

export function checkPages({ htmlByRoute, pinText }) {
  const errors = [];
  const hello = helloUnitCheck();
  if (hello) errors.push(hello);

  const parsed = parsePin(pinText);
  errors.push(...parsed.errors);
  if (!sameRoutes(parsed.entries)) {
    errors.push(
      `proof/pages.sha256 must list exactly ${PAGE_ROUTES.join(' ')}, not essay bodies`,
    );
  }

  const hashes = new Map();
  for (const route of PAGE_ROUTES) {
    const html = htmlByRoute[route];
    if (typeof html !== 'string') {
      errors.push(`${route}: built page is missing`);
      continue;
    }
    hashes.set(route, hashVisible(html));
  }

  if (parsed.errors.length === 0 && sameRoutes(parsed.entries)) {
    for (const entry of parsed.entries) {
      const computed = hashes.get(entry.route);
      if (computed === entry.hash) continue;
      errors.push(
        `${entry.route}: visible text hash is ${computed}, proof/pages.sha256 has ${entry.hash}. The hash differs and the pin file was not updated in the same change.`,
      );
    }
  }

  return {
    ok: errors.length === 0,
    errors,
    hashes: PAGE_ROUTES.map((route) => ({
      route,
      hash: hashes.get(route) ?? '',
    })),
  };
}

export function readBuiltPages(root) {
  const distDir = path.join(root, 'dist');
  const htmlByRoute = {};
  const missing = [];
  for (const route of PAGE_ROUTES) {
    const file = pageHtmlPath(distDir, route);
    if (!existsSync(file)) {
      missing.push(route);
      continue;
    }
    htmlByRoute[route] = readFileSync(file, 'utf8');
  }
  return { htmlByRoute, missing };
}

export function checkRoot(root) {
  const pinPath = path.join(root, 'proof', 'pages.sha256');
  if (!existsSync(pinPath)) {
    return {
      ok: false,
      errors: [
        'proof/pages.sha256 is missing. Commit the visible-text hashes in that file in the same change.',
      ],
      hashes: [],
    };
  }
  const { htmlByRoute, missing } = readBuiltPages(root);
  if (missing.length) {
    return {
      ok: false,
      errors: missing.map(
        (route) =>
          `${route}: built page is missing. Run npm run build, then npm run check:pages.`,
      ),
      hashes: [],
    };
  }
  return checkPages({
    htmlByRoute,
    pinText: readFileSync(pinPath, 'utf8'),
  });
}
