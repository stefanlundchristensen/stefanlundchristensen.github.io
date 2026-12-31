// Intent: the site-text pin (task words). The Hello digest is typed, not
// taken from hashBytes. A one-byte change must fail until the pin file is
// updated in that same change. Essay bodies are not pinned.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';
import {
  PAGE_ROUTES,
  checkRoot,
  formatPin,
  hashBytes,
  hashVisible,
  visibleText,
} from './page-text.mjs';

const HELLO_DIGEST =
  '185f8db32271fe25f561a6fc938b2e264306ec304eda518007d1764826381969';

const HELLP_DIGEST =
  '2113cd4a7aebc3a400a234c3de8a5c0c4d9fa8c6ca370d030aac9ab51e8c4476';

function helloPin() {
  return formatPin(PAGE_ROUTES.map((route) => ({ route, hash: HELLO_DIGEST })));
}

function writeSite(root, htmlByRoute, pinText) {
  for (const route of PAGE_ROUTES) {
    const rel =
      route === '/' ? 'index.html' : path.join(route.slice(1), 'index.html');
    const file = path.join(root, 'dist', rel);
    mkdirSync(path.dirname(file), { recursive: true });
    writeFileSync(file, htmlByRoute[route]);
  }
  mkdirSync(path.join(root, 'proof'), { recursive: true });
  writeFileSync(path.join(root, 'proof', 'pages.sha256'), pinText);
}

function fixture() {
  const root = mkdtempSync(path.join(tmpdir(), 'page-text-'));
  const htmlByRoute = Object.fromEntries(
    PAGE_ROUTES.map((route) => [route, '<main>Hello</main>']),
  );
  writeSite(root, htmlByRoute, helloPin());
  return { root, htmlByRoute };
}

test('hashes the five bytes Hello with no newline', () => {
  const bytes = Buffer.from('Hello');
  assert.equal(bytes.length, 5);
  assert.equal(bytes.includes(0x0a), false);
  assert.equal(
    hashBytes(bytes),
    '185f8db32271fe25f561a6fc938b2e264306ec304eda518007d1764826381969',
  );
  assert.notEqual(
    hashBytes(Buffer.from('Hello\n')),
    '185f8db32271fe25f561a6fc938b2e264306ec304eda518007d1764826381969',
  );
  assert.equal(visibleText('<main>Hello</main>'), 'Hello');
  assert.equal(
    hashVisible('<main>Hello</main>'),
    '185f8db32271fe25f561a6fc938b2e264306ec304eda518007d1764826381969',
  );
});

test('a one-byte change fails when the pin file is not updated', () => {
  const { root } = fixture();
  const checker = path.join(
    path.dirname(fileURLToPath(import.meta.url)),
    'check-page-text.mjs',
  );
  try {
    assert.equal(checkRoot(root).ok, true);
    writeFileSync(
      path.join(root, 'dist', 'now', 'index.html'),
      '<main>Hellp</main>',
    );
    const failed = spawnSync(process.execPath, [checker, '--root', root], {
      encoding: 'utf8',
    });
    assert.equal(failed.status, 1);
    assert.match(
      failed.stderr,
      /\/now\/: visible text hash is .+ proof\/pages\.sha256 has 185f8db32271fe25f561a6fc938b2e264306ec304eda518007d1764826381969\. The hash differs and the pin file was not updated in the same change\./,
    );
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('the checker passes once the pin file is updated in the same change', () => {
  const { root } = fixture();
  try {
    writeFileSync(
      path.join(root, 'dist', 'about', 'index.html'),
      '<main>Hellp</main>',
    );
    assert.equal(checkRoot(root).ok, false);
    const updated = helloPin().replace(
      `${HELLO_DIGEST}  /about/`,
      `${HELLP_DIGEST}  /about/`,
    );
    writeFileSync(path.join(root, 'proof', 'pages.sha256'), updated);
    assert.equal(checkRoot(root).ok, true);

    const wrong = updated.replace(HELLP_DIGEST, '0'.repeat(64));
    writeFileSync(path.join(root, 'proof', 'pages.sha256'), wrong);
    const still = checkRoot(root);
    assert.equal(still.ok, false);
    assert.match(still.errors.join('\n'), /not updated in the same change/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test('does not hash essay bodies', () => {
  const { root } = fixture();
  const essay = path.join(root, 'dist', 'posts', 'some-essay', 'index.html');
  try {
    mkdirSync(path.dirname(essay), { recursive: true });
    writeFileSync(essay, '<article>Full essay body.</article>');
    assert.equal(checkRoot(root).ok, true);
    writeFileSync(essay, '<article>A one-byte change in the essay.</article>');
    const after = checkRoot(root);
    assert.equal(after.ok, true);
    assert.deepEqual(
      after.hashes.map((entry) => entry.route),
      ['/', '/about/', '/now/', '/posts/'],
    );

    const withEssay = `${helloPin().trimEnd()}\n${HELLO_DIGEST}  /posts/some-essay/\n`;
    writeFileSync(path.join(root, 'proof', 'pages.sha256'), withEssay);
    const rejected = checkRoot(root);
    assert.equal(rejected.ok, false);
    assert.match(rejected.errors.join('\n'), /not essay bodies/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
