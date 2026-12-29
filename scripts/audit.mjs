// npm audit gate with a short, dated allowlist.
// Fails on any advisory not listed below. Remove an entry as soon as a fix ships.
//
// The list is empty because the patched releases are pinned in package.json overrides:
// css-what 8.1.0, css-select 7.0.0 and domutils 4.1.2. svgo 4.1.0 still declares
// css-what ^7 and css-select ^6, which resolve to domutils 3. Dropping the overrides
// brings those advisories back, and this gate fails on any advisory that is not listed.
// GHSA-fc5q-39xc-vjpf is withdrawn and npm no longer reports it; do not re-add it.
import { execFileSync } from 'node:child_process';

const allow = {};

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
