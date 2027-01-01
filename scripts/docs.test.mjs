// Intent: agent instructions name only npm scripts and repo paths that exist,
// so an agent that follows them does not run a missing command or open a
// missing file. Captain's words: agent instructions and docs current.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  appendFileSync,
  cpSync,
  existsSync,
  mkdtempSync,
  readFileSync,
  rmSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
);

const DOCS = [
  'AGENTS.md',
  'README.md',
  'verification/README.md',
  'wedding-tools/README.md',
];
const REPO_DIRS = [
  'scripts/',
  'src/',
  'public/',
  'verification/',
  'wedding-tools/',
  '.github/',
  'proof/',
];
// Created by a run of the gate or by npm, so absent from a clean checkout.
const GENERATED = [
  /^verification\/evidence(\/|$)/,
  /^dist(\/|$)/,
  /^node_modules(\/|$)/,
  /^scripts\/\.fonts(\/|$)/,
];

export function staleReferences(root) {
  const { scripts } = JSON.parse(
    readFileSync(path.join(root, 'package.json'), 'utf8'),
  );
  const problems = [];
  for (const doc of DOCS) {
    const text = readFileSync(path.join(root, doc), 'utf8');
    for (const [, name] of text.matchAll(/npm run ([\w:-]+)/g)) {
      if (!(name in scripts)) {
        problems.push(`${doc}: npm run ${name} is not in package.json`);
      }
    }
    const repoPaths = new Set();
    for (const [, token] of text.matchAll(/`([^`\s]+)`/g)) {
      // Only repo-relative paths: a bare file name is shorthand for a file
      // somewhere under a folder, and a placeholder names a file to create.
      const isRepoPath = REPO_DIRS.some((dir) => token.startsWith(dir));
      if (isRepoPath && !/[*[\]{}<>$]|your-/.test(token)) repoPaths.add(token);
    }
    for (const [, target] of text.matchAll(/\]\(([^)\s#]+)\)/g)) {
      if (!/^(https?:|mailto:|\/)/.test(target)) {
        repoPaths.add(path.posix.join(path.posix.dirname(doc), target));
      }
    }
    for (const p of repoPaths) {
      const rel = path.posix.normalize(p);
      if (GENERATED.some((re) => re.test(rel))) continue;
      if (!existsSync(path.join(root, rel))) {
        problems.push(`${doc}: ${rel} does not exist`);
      }
    }
  }
  return problems;
}

test('instruction files name only npm scripts and repo paths that exist', () => {
  assert.deepEqual(staleReferences(repoRoot), []);
});

test('a stale script or path in the instructions is reported', () => {
  const copy = mkdtempSync(path.join(tmpdir(), 'docs-drift-'));
  try {
    cpSync(repoRoot, copy, {
      recursive: true,
      filter: (src) => !/[\\/](node_modules|dist|\.git)([\\/]|$)/.test(src),
    });
    appendFileSync(
      path.join(copy, 'AGENTS.md'),
      '\nRun `npm run retired-gate` and read `scripts/retired-check.mjs`.\n',
    );
    assert.deepEqual(staleReferences(copy), [
      'AGENTS.md: npm run retired-gate is not in package.json',
      'AGENTS.md: scripts/retired-check.mjs does not exist',
    ]);
  } finally {
    rmSync(copy, { recursive: true, force: true });
  }
});
