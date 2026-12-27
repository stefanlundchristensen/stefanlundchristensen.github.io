#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = process.argv.includes('--root')
  ? process.argv[process.argv.indexOf('--root') + 1]
  : join(dirname(fileURLToPath(import.meta.url)), '..');

const page = readFileSync(
  join(root, 'src/pages/posts/[...slug].astro'),
  'utf8',
);
const layout = readFileSync(join(root, 'src/layouts/Post.astro'), 'utf8');
const drawn = layout.includes('set:html={mark}');
const built = page.includes('renderVisual');

if (built && !drawn) {
  console.error(
    'src/pages/posts/[...slug].astro builds a mark that src/layouts/Post.astro does not draw. The fog redesign removed the post-mark element. Delete the renderVisual call.',
  );
  process.exit(1);
}

if (drawn && !built) {
  console.error(
    'src/layouts/Post.astro draws a mark, but src/pages/posts/[...slug].astro does not build one. Pass the SVG or remove set:html={mark}.',
  );
  process.exit(1);
}

console.log('check:mark passed');
