// Fails when a page reads the posts collection on its own.
// Drafts leaked back onto the homepage after getPublishedPosts became
// the filter (4da23f7 copied the predicate again). The fix is the helper.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootFlag = process.argv.indexOf('--root');
const root =
  rootFlag === -1
    ? path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
    : path.resolve(process.argv[rootFlag + 1]);

const owner = path.normalize('src/lib/publishedPosts.ts');

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) walk(full, out);
    else if (/\.(astro|ts|tsx|mjs)$/.test(name)) out.push(full);
  }
  return out;
}

const hits = [];
for (const file of walk(path.join(root, 'src'))) {
  const rel = path.normalize(path.relative(root, file));
  if (rel === owner) continue;
  const text = readFileSync(file, 'utf8');
  if (
    text.includes("getCollection('posts')") ||
    text.includes('getCollection("posts")')
  ) {
    hits.push(
      `${rel}: calls getCollection('posts'). Use getPublishedPosts from src/lib/publishedPosts.ts.`,
    );
  }
  if (/\.data\.draft\b/.test(text)) {
    hits.push(
      `${rel}: reads .data.draft. Use getPublishedPosts from src/lib/publishedPosts.ts so one page cannot publish a draft the others hide.`,
    );
  }
}

if (hits.length) {
  console.error(hits.join('\n'));
  process.exit(1);
}

console.log('published posts: only src/lib/publishedPosts.ts filters drafts');
