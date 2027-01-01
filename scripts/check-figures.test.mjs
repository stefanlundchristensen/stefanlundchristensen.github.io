// Intent: a step figure says only what its essay says (the task that added the
// figures: "each step's words come from its essay only, with no new claim").
// Each test writes one essay and figure into a scratch root, using sentences
// from the published Faster Payments essay, and reads the check's answer.
import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { repoRoot, runCheck, scratchRoot } from './fixture-root.mjs';

const essay = `---
title: "Why the question is wrong"
---

Faster Payments worked perfectly at 2pm on a Tuesday.

At 9pm? Customer tries to move money into their account. Nothing happens.

What should have been 24/7/365 instant payments worked weekdays during business hours, and nothing outside them.[^fps]

[^fps]: Pay.UK, "Faster Payment System," which says the system "is available day and night, 365 days per year."
`;

const figure = (steps, extra = {}) =>
  JSON.stringify({
    title: 'T',
    intro: 'I',
    lanes: ['What we tried', 'What happened'],
    steps,
    ...extra,
  });

let site;
beforeEach(() => {
  site = scratchRoot([]);
  site.write('src/content/posts/rails.md', essay);
});
afterEach(() => site.cleanup());

test('the real figures pass', () => {
  const run = runCheck('check-figures.mjs', repoRoot);
  assert.equal(run.status, 0, run.stderr);
});

test('lines that are in the essay pass, across footnote marks and line ends', () => {
  site.write(
    'src/content/posts/rails.figure.json',
    figure([
      {
        name: '9pm',
        a: 'Customer tries to move money into their account.',
        b: 'Nothing happens.',
      },
      {
        name: 'Weekend',
        a: 'What should have been 24/7/365 instant payments',
        b: ['worked weekdays during business hours, and nothing outside them.'],
      },
    ]),
  );
  const run = runCheck('check-figures.mjs', site.root);
  assert.equal(run.status, 0, run.stderr);
});

test('a line cut from mid-sentence may start with a capital', () => {
  site.write(
    'src/content/posts/rails.figure.json',
    figure([
      {
        name: 'Tuesday',
        a: 'Faster Payments worked perfectly',
        b: 'Worked weekdays during business hours, and nothing outside them.',
      },
    ]),
  );
  const run = runCheck('check-figures.mjs', site.root);
  assert.equal(run.status, 0, run.stderr);
});

test('a line the essay does not contain fails and names the step', () => {
  site.write(
    'src/content/posts/rails.figure.json',
    figure([
      { name: 'Tuesday', a: 'Tested at 2pm.', b: 'Worked 99.9% of the time.' },
    ]),
  );
  const run = runCheck('check-figures.mjs', site.root);
  assert.equal(run.status, 1);
  assert.match(
    run.stderr,
    /rails\.figure\.json: step 1 \(Tuesday\), lane a: "Tested at 2pm\."/,
  );
  assert.match(run.stderr, /lane b: "Worked 99\.9% of the time\."/);
});

test('a figure with no essay beside it fails', () => {
  site.write(
    'src/content/posts/orphan.figure.json',
    figure([{ name: 'X', a: 'a', b: 'b' }]),
  );
  const run = runCheck('check-figures.mjs', site.root);
  assert.equal(run.status, 1);
  assert.match(run.stderr, /orphan\.figure\.json: no essay orphan\.md/);
});

test('a figure that sets verbatim to false is not held to the essay', () => {
  site.write(
    'src/content/posts/rails.figure.json',
    figure([{ name: 'X', a: 'Paraphrase.', b: 'Another.' }], {
      verbatim: false,
    }),
  );
  const run = runCheck('check-figures.mjs', site.root);
  assert.equal(run.status, 0, run.stderr);
});
