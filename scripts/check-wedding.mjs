#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import {
  cpSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootFlag = process.argv.indexOf('--root');
const root =
  rootFlag === -1
    ? path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
    : path.resolve(process.argv[rootFlag + 1]);

const pages = ['index.html', 'oenskeliste/index.html'];
const fix =
  'public/wedding does not match wedding-tools/build.py. Edit wedding-tools/build.py or its inputs and run python3 wedding-tools/build.py.';
const tmp = mkdtempSync(path.join(tmpdir(), 'wedding-build-'));

try {
  cpSync(path.join(root, 'wedding-tools'), path.join(tmp, 'wedding-tools'), {
    recursive: true,
  });
  const outWedding = path.join(tmp, 'public', 'wedding');
  mkdirSync(outWedding, { recursive: true });
  symlinkSync(
    path.join(root, 'public', 'wedding', 'assets'),
    path.join(outWedding, 'assets'),
  );

  const run = spawnSync(
    'python3',
    [path.join(tmp, 'wedding-tools', 'build.py')],
    { encoding: 'utf8' },
  );
  if (run.status !== 0) {
    console.error((run.stderr || run.stdout || '').trim());
    console.error(fix);
    process.exit(1);
  }

  for (const page of pages) {
    const generated = readFileSync(path.join(outWedding, page), 'utf8');
    const committed = readFileSync(
      path.join(root, 'public', 'wedding', page),
      'utf8',
    );
    if (generated !== committed) {
      console.error(`${page}: ${fix}`);
      process.exit(1);
    }
  }
  console.log(
    'wedding: index.html and oenskeliste/index.html match wedding-tools/build.py',
  );
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
