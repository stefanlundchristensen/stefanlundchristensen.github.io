// Intent: only src/lib/publishedPosts.ts decides which posts are published.
// Drafts leaked onto the homepage once because a page copied the filter
// (see check-published-posts.mjs). Each test adds one such copy to a scratch
// copy of the real src/ tree and reads the check's answer.
import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { runCheck, scratchRoot } from './fixture-root.mjs';

let site;
beforeEach(() => {
  site = scratchRoot(['src']);
});
afterEach(() => site.cleanup());

test('the real src/ tree passes', () => {
  const run = runCheck('check-published-posts.mjs', site.root);
  assert.equal(run.status, 0, run.stderr);
});

test('a page that calls getCollection with single quotes fails and names the file', () => {
  site.write(
    'src/pages/drafts.astro',
    "---\nimport { getCollection } from 'astro:content';\nconst posts = await getCollection('posts');\n---\n",
  );
  const run = runCheck('check-published-posts.mjs', site.root);
  assert.equal(run.status, 1);
  assert.match(
    run.stderr,
    /src[\\/]pages[\\/]drafts\.astro: calls getCollection\('posts'\)/,
  );
});

test('a component that calls getCollection with double quotes fails', () => {
  site.write(
    'src/components/Latest.tsx',
    'export const load = () => getCollection("posts");\n',
  );
  const run = runCheck('check-published-posts.mjs', site.root);
  assert.equal(run.status, 1);
  assert.match(
    run.stderr,
    /src[\\/]components[\\/]Latest\.tsx: calls getCollection/,
  );
});

test('a page that re-filters on .data.draft fails', () => {
  site.write(
    'src/pages/feed.astro',
    '---\nconst posts = all.filter((p) => !p.data.draft);\n---\n',
  );
  const run = runCheck('check-published-posts.mjs', site.root);
  assert.equal(run.status, 1);
  assert.match(
    run.stderr,
    /src[\\/]pages[\\/]feed\.astro: reads \.data\.draft/,
  );
});

test('every offending file is listed, not only the first', () => {
  site.write('src/pages/a.astro', "getCollection('posts');\n");
  site.write('src/pages/b.astro', 'x.data.draft;\n');
  const run = runCheck('check-published-posts.mjs', site.root);
  assert.equal(run.status, 1);
  assert.match(run.stderr, /a\.astro/);
  assert.match(run.stderr, /b\.astro/);
});

test('a collection other than posts is left alone', () => {
  site.write('src/pages/notes.astro', "getCollection('notes');\n");
  const run = runCheck('check-published-posts.mjs', site.root);
  assert.equal(run.status, 0, run.stderr);
});
