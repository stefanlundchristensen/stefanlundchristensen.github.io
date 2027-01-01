// The profile URL lives in src/data/stefan.ts. Pages that paste it
// drift: public/cv.json had a www host and a trailing slash while the
// pages used neither, and the SEO pass left four more copies behind.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootFlag = process.argv.indexOf('--root');
const root =
  rootFlag === -1
    ? path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
    : path.resolve(process.argv[rootFlag + 1]);

const owner = path.normalize('src/data/stefan.ts');
const needle = 'linkedin.com' + '/in/';
const slugRe = new RegExp(needle.replace(/\./g, '\\.') + '([A-Za-z0-9_-]+)');

const ownerText = readFileSync(path.join(root, owner), 'utf8');
const ownerSlug = ownerText.match(slugRe)?.[1];
if (!ownerSlug) {
  console.error(
    `${owner}: set contact.linkedin to a ${needle}<slug> path. Pages read STEFAN.contact.linkedin.`,
  );
  process.exit(1);
}

function walk(dir, out = []) {
  if (!statSync(dir, { throwIfNoEntry: false })?.isDirectory()) return out;
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules' || name === 'dist' || name === '.git') continue;
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) walk(full, out);
    else if (/\.(astro|ts|tsx|mjs|js|json|md|html|txt)$/.test(name))
      out.push(full);
  }
  return out;
}

const canonical = `https://${needle}${ownerSlug}`;
// A lookahead, not includes(): a copy ending in a slash still contains canonical.
const canonicalRe = new RegExp(
  canonical.replace(/\./g, '\\.') + '(?![A-Za-z0-9_/-])',
);

const hits = [];
for (const file of walk(root)) {
  const rel = path.normalize(path.relative(root, file));
  if (rel === owner || rel.startsWith('scripts' + path.sep)) continue;
  const text = readFileSync(file, 'utf8');
  if (!text.includes(needle)) continue;
  const slug = text.match(slugRe)?.[1];
  if (slug !== ownerSlug) {
    hits.push(
      `${rel}: LinkedIn slug is ${slug}, STEFAN.contact.linkedin is ${ownerSlug}. Change the profile in src/data/stefan.ts only.`,
    );
    continue;
  }
  if (rel.startsWith('src' + path.sep)) {
    hits.push(
      `${rel}: paste of the LinkedIn URL. Use STEFAN.contact.linkedin from src/data/stefan.ts.`,
    );
    continue;
  }
  if (!canonicalRe.test(text)) {
    hits.push(
      `${rel}: LinkedIn URL is not ${canonical}. public copies must match STEFAN.contact.linkedin exactly (no www, no trailing slash).`,
    );
  }
}

if (hits.length) {
  console.error(hits.join('\n'));
  process.exit(1);
}

console.log(`contact: LinkedIn profile is ${ownerSlug} in src/data/stefan.ts`);
