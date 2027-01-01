// Intent: the audit gate fails on an advisory that is not allowed and fails
// when it cannot read the audit at all. It used to print "audit: ok" with the
// registry unreachable, so an outage passed the gate unchecked.
// The fixtures are real `npm audit --json` output, kept verbatim:
// vulnerable = mkdirp 0.5.1 (two minimist advisories, and mkdirp listed
// through "minimist"), clean = this repository, unreachable = registry down.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { evaluateAudit } from './audit.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const reading = (name) =>
  readFileSync(path.join(here, 'fixtures', `npm-audit-${name}.json`), 'utf8');

const MINIMIST_CRITICAL = 'GHSA-xvch-5gv4-984h';
const MINIMIST_MODERATE = 'GHSA-vh95-rmgr-6w4m';

test('a clean report passes with nothing blocking', () => {
  const result = evaluateAudit(reading('clean'), {
    allow: {},
    today: '2027-01-01',
  });
  assert.deepEqual(result, { blocking: [], allowed: [] });
});

test('each advisory blocks once, and a dependent listed only by name adds none', () => {
  const result = evaluateAudit(reading('vulnerable'), {
    allow: {},
    today: '2027-01-01',
  });
  assert.equal(result.error, undefined);
  assert.equal(result.blocking.length, 2);
  assert.match(
    result.blocking[0],
    new RegExp(`^${MINIMIST_MODERATE} \\(minimist, moderate\\)`),
  );
  assert.match(
    result.blocking[1],
    new RegExp(`^${MINIMIST_CRITICAL} \\(minimist, critical\\)`),
  );
});

test('an allowed advisory stops blocking until its date has passed', () => {
  const allow = { [MINIMIST_CRITICAL]: '2027-01-31' };
  const before = evaluateAudit(reading('vulnerable'), {
    allow,
    today: '2027-01-31',
  });
  assert.deepEqual(before.allowed, [[MINIMIST_CRITICAL, '2027-01-31']]);
  assert.equal(before.blocking.length, 1);
  assert.ok(before.blocking[0].startsWith(MINIMIST_MODERATE));

  const after = evaluateAudit(reading('vulnerable'), {
    allow,
    today: '2027-02-01',
  });
  assert.deepEqual(after.allowed, []);
  assert.equal(after.blocking.length, 2);
});

test('a report from an unreachable registry is an error, not a pass', () => {
  const result = evaluateAudit(reading('unreachable'), {
    allow: {},
    today: '2027-01-01',
  });
  assert.match(result.error, /ECONNREFUSED/);
  assert.equal(result.blocking, undefined);
});

test('no output at all is an error', () => {
  for (const text of [undefined, '', 'npm ERR! something broke']) {
    const result = evaluateAudit(text, { allow: {}, today: '2027-01-01' });
    assert.equal(result.error, 'npm audit printed no JSON');
  }
});

test('the script exits 1 when npm cannot reach the registry', () => {
  const run = spawnSync(process.execPath, [path.join(here, 'audit.mjs')], {
    encoding: 'utf8',
    env: {
      ...process.env,
      npm_config_registry: 'http://127.0.0.1:1',
      npm_config_fetch_retries: '0',
    },
  });
  assert.equal(run.status, 1);
  assert.match(run.stderr, /could not read the npm audit report/);
  assert.doesNotMatch(run.stdout, /audit: ok/);
});
