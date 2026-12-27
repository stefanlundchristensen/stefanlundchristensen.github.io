// A component file that nothing imports is how the rail, the tag filter,
// and the scroll-fade observer survived the fog redesign. Delete the file
// or import it from a page.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootFlag = process.argv.indexOf('--root');
const root =
  rootFlag === -1
    ? path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
    : path.resolve(process.argv[rootFlag + 1]);

function walk(dir, out = []) {
  if (!statSync(dir, { throwIfNoEntry: false })?.isDirectory()) return out;
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules' || name === 'dist') continue;
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) walk(full, out);
    else if (/\.(astro|ts|tsx|mjs)$/.test(name)) out.push(full);
  }
  return out;
}

const componentsDir = path.join(root, 'src/components');
const components = readdirSync(componentsDir).filter((name) =>
  /\.(astro|tsx|ts)$/.test(name),
);
const sources = walk(path.join(root, 'src')).map((file) => ({
  file,
  text: readFileSync(file, 'utf8'),
}));

const hits = [];
for (const name of components) {
  const stem = name.replace(/\.(astro|tsx|ts)$/, '');
  const marker = `/${stem}`;
  const used = sources.some(
    ({ file, text }) =>
      !file.endsWith(path.join('components', name)) && text.includes(marker),
  );
  if (!used) {
    hits.push(
      `${path.join('src/components', name)}: nothing imports it. Delete it, or import it from a page. RailClient, TagFilter, and SectionObserver were left behind after the homepage stopped rendering them.`,
    );
  }
}

if (hits.length) {
  console.error(hits.join('\n'));
  process.exit(1);
}

console.log(`components: ${components.length} files are imported`);
