// Shared by the tests of check-contact, check-published-posts,
// check-discovery and check-figures. Each of those checks reads a repository root; these helpers
// copy the real files it reads into a scratch root, so a test seeds one defect
// into real data and reads the check's answer.
import { spawnSync } from 'node:child_process';
import {
  cpSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const repoRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
);

// `paths` are repo-relative files or folders. Posts are left out of src/ because
// they are most of its size; a test that needs one writes it (check-figures).
export function scratchRoot(paths) {
  const root = mkdtempSync(path.join(tmpdir(), 'check-fixture-'));
  for (const rel of paths) {
    const target = path.join(root, rel);
    mkdirSync(path.dirname(target), { recursive: true });
    cpSync(path.join(repoRoot, rel), target, {
      recursive: true,
      filter: (source) => !source.endsWith(path.join('src', 'content')),
    });
  }
  return {
    root,
    read: (rel) => readFileSync(path.join(root, rel), 'utf8'),
    write(rel, text) {
      const target = path.join(root, rel);
      mkdirSync(path.dirname(target), { recursive: true });
      writeFileSync(target, text);
    },
    remove: (rel) => rmSync(path.join(root, rel), { force: true }),
    cleanup: () => rmSync(root, { recursive: true, force: true }),
  };
}

export function runCheck(script, root) {
  const run = spawnSync(
    process.execPath,
    [path.join(repoRoot, 'scripts', script), '--root', root],
    { encoding: 'utf8' },
  );
  return { status: run.status, stdout: run.stdout, stderr: run.stderr };
}
