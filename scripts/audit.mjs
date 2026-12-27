// npm audit gate with a short, dated allowlist.
// Fails on any advisory not listed below. Remove an entry as soon as a fix ships.
import { execFileSync } from 'node:child_process';

const allow = {
  // picomatch ReDoS (build-time only; static output is unaffected). No patched
  // version exists yet (all <=4.0.7). Added 2026-11-17; drop when picomatch >4.0.7 ships.
  'GHSA-fc5q-39xc-vjpf': '2026-12-31',
  // css-what selector injection and call-stack overflows. Patched in 8.1.0.
  // Astro 7 still pulls svgo 4.1.0, which requires css-what ^7, and 7.0.0 is
  // the last 7.x. Build-time only. Added 2026-12-12; drop when svgo accepts 8.1.0.
  'GHSA-4x64-245j-54h4': '2027-01-31',
  'GHSA-2xp8-p559-r942': '2027-01-31',
  'GHSA-9j36-46c5-8qff': '2027-01-31',
  // domutils slow or stack-overflowing traversal of deeply nested documents.
  // Patched in 4.1.0. Astro 7 still pulls svgo 4.1.0 -> css-select 6.0.0, which
  // resolves to domutils 3.2.2, the last 3.x. Build-time only. Added 2026-12-25;
  // drop when svgo accepts css-select 7 (domutils 4).
  'GHSA-42h4-gpjh-8xhf': '2027-01-31',
  'GHSA-qx47-vpjg-465w': '2027-01-31',
  'GHSA-f3vc-4w2g-4762': '2027-01-31',
  'GHSA-5pwf-qwq7-cwxj': '2027-01-31',
  'GHSA-pvqx-4ghw-x6gp': '2027-01-31',
  'GHSA-67qx-9g9r-35qr': '2027-01-31',
};

let out;
try {
  out = execFileSync('npm', ['audit', '--json'], {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'inherit'],
  });
} catch (e) {
  out = e.stdout;
}
const report = JSON.parse(out);
const today = new Date().toISOString().slice(0, 10);
const blocking = new Set();
const allowed = new Set();
for (const v of Object.values(report.vulnerabilities || {})) {
  for (const via of v.via) {
    if (typeof via !== 'object') continue;
    const id = (via.url || '').split('/').pop();
    if (allow[id] && today <= allow[id]) allowed.add(id);
    else blocking.add(`${id} (${via.name}, ${via.severity}): ${via.title}`);
  }
}
for (const id of allowed)
  console.warn(`audit: allowed until ${allow[id]}: ${id}`);
if (blocking.size) {
  console.error('audit: blocking advisories:\n  ' + [...blocking].join('\n  '));
  process.exit(1);
}
console.log('audit: ok');
