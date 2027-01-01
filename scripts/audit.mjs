// npm audit gate with a short, dated allowlist.
// Fails on any advisory not listed below. Remove an entry as soon as a fix ships.
// Fails closed: a report it cannot read (registry unreachable, npm error) is a
// failure, not a pass, so an outage blocks a deploy until the audit can run again.
//
// package.json overrides pin css-what 8.1.0, css-select 7.0.0 and domutils 4.1.2
// because svgo 4.1.0 still declares css-what ^7 and css-select ^6, which resolve
// to domutils 3. Remove the overrides once svgo declares css-what ^8.1 and
// css-select ^7. Leaving the exact pins after that would force svgo below its
// declared range. GHSA-fc5q-39xc-vjpf is withdrawn and npm no longer reports it;
// do not re-add it.
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const allow = {};

// `text` is what `npm audit --json` printed. With the registry unreachable npm
// prints {"message": ..., "error": {...}} and no "vulnerabilities" key, which
// reads the same as a clean report unless the key is required.
export function evaluateAudit(text, { allow, today }) {
  let report;
  try {
    report = JSON.parse(text);
  } catch {
    return { error: 'npm audit printed no JSON' };
  }
  if (
    !report ||
    typeof report.vulnerabilities !== 'object' ||
    report.vulnerabilities === null
  ) {
    return {
      error:
        report?.message ||
        report?.error?.summary ||
        'the report has no vulnerabilities list',
    };
  }
  const blocking = new Set();
  const allowed = new Map();
  for (const v of Object.values(report.vulnerabilities)) {
    for (const via of v.via) {
      if (typeof via !== 'object') continue;
      const id = (via.url || '').split('/').pop();
      if (allow[id] && today <= allow[id]) allowed.set(id, allow[id]);
      else blocking.add(`${id} (${via.name}, ${via.severity}): ${via.title}`);
    }
  }
  return { blocking: [...blocking], allowed: [...allowed] };
}

const isMain =
  process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
  let out;
  try {
    out = execFileSync('npm', ['audit', '--json'], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'inherit'],
    });
  } catch (e) {
    // npm exits non-zero when it finds advisories and still prints the report.
    out = e.stdout;
  }
  const today = new Date().toISOString().slice(0, 10);
  const result = evaluateAudit(out, { allow, today });
  if (result.error) {
    console.error(
      `audit: could not read the npm audit report (${result.error}). The gate fails closed; run it again once the registry answers.`,
    );
    process.exit(1);
  }
  for (const [id, until] of result.allowed)
    console.warn(`audit: allowed until ${until}: ${id}`);
  if (result.blocking.length) {
    console.error(
      'audit: blocking advisories:\n  ' + result.blocking.join('\n  '),
    );
    process.exit(1);
  }
  console.log('audit: ok');
}
