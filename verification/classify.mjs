// Says whether a pull request is Tier A or Tier B, and why. Report only: it merges nothing.
// Usage: node verification/classify.mjs [--base <ref>] [--head <ref>]
// CI passes the results of the two checks in VALIDATE_RESULT and JOURNEYS_RESULT.
import { execFileSync } from 'node:child_process';
import { appendFileSync, readFileSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const option = (name, fallback) => {
  const at = process.argv.indexOf(`--${name}`);
  return at === -1 ? fallback : process.argv[at + 1];
};
const git = (...args) =>
  execFileSync('git', args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
const here = (file) => readFileSync(new URL(file, import.meta.url), 'utf8');

const head = option('head', 'HEAD');
const base = git('merge-base', option('base', 'origin/main'), head).trim();
const POSTS = 'src/content/posts/';
const WISHES = 'public/wedding/wishes.yaml';

const allowed = here('tier-a-paths.txt')
  .split('\n')
  .map((line) => line.trim())
  .filter((line) => line && !line.startsWith('#'));

// --no-renames: a rename is a deletion plus an addition. -z: names with special characters stay intact.
const fields = git(
  'diff',
  '--name-status',
  '--no-renames',
  '-z',
  base,
  head,
).split('\0');
const changes = [];
for (let i = 0; i + 1 < fields.length; i += 2)
  changes.push({ status: fields[i], file: fields[i + 1] });

const reasons = [];
if (!changes.length) reasons.push('No changed files.');

for (const { status, file } of changes) {
  if (!allowed.some((glob) => path.matchesGlob(file, glob)))
    reasons.push(`\`${file}\` is not on the Tier A list.`);
  else if (status === 'D')
    reasons.push(
      `\`${file}\` is deleted or renamed, so its address stops working.`,
    );
  else if (status === 'T') reasons.push(`\`${file}\` changes file type.`);
}

// No contract change: published addresses stay the same. Publishing, unpublishing or re-addressing
// a post changes the site's routes; editing a post, or adding a draft, does not.
function address(ref, file) {
  if (
    !file.endsWith('.md') ||
    !git('ls-tree', '--name-only', ref, '--', file).trim()
  )
    return null;
  const frontmatter =
    git('show', `${ref}:${file}`).match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ??
    '';
  if (/^draft:\s*true\b/im.test(frontmatter)) return null;
  return frontmatter.match(/^slug:\s*(.+)$/m)?.[1] ?? file;
}
for (const { file } of changes.filter((change) =>
  change.file.startsWith(POSTS),
)) {
  const [before, after] = [address(base, file), address(head, file)];
  if (before === after) continue;
  reasons.push(
    `\`${file}\` ${!before ? 'is published' : !after ? 'is unpublished' : 'gets a new address'} by this change.`,
  );
}

// No contract change: the wedding Apps Script stores reservations by wish title, and by piece number
// for a wish with a quantity. Changing either on an existing wish loses or misreads reservations.
function wishes(ref) {
  const context = { window: {}, document: { querySelector: () => null } };
  vm.runInNewContext(here('../public/wedding/assets/wishes.js'), context);
  return new Map(
    context.window
      .parseWishes(git('show', `${ref}:${WISHES}`))
      .map((wish) => [wish.title, wish.quantity]),
  );
}
if (changes.some(({ status, file }) => file === WISHES && status === 'M')) {
  const after = wishes(head);
  for (const [title, quantity] of wishes(base)) {
    if (!after.has(title))
      reasons.push(
        `The wish "${title}" is removed or renamed, which drops any reservation of it.`,
      );
    else if (after.get(title) !== quantity)
      reasons.push(
        `The wish "${title}" gets a new quantity, which can misread its reservations.`,
      );
  }
}

for (const [name, result] of [
  ['npm run validate', process.env.VALIDATE_RESULT],
  ['The mapped journeys', process.env.JOURNEYS_RESULT],
]) {
  if (result !== 'success') reasons.push(`${name}: ${result || 'not run'}.`);
}

const tier = reasons.length ? 'B' : 'A';
const report = [
  `## Tier ${tier}`,
  '',
  tier === 'A'
    ? 'Safe-path change. Both checks passed and no contract changed.'
    : 'Needs a manual merge. Reasons:',
  '',
  ...reasons.map((reason) => `- ${reason}`),
  '',
  `Files compared: ${changes.length}. Report only.`,
  '',
].join('\n');
console.log(report);
if (process.env.GITHUB_STEP_SUMMARY)
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, report);
if (process.env.GITHUB_OUTPUT)
  appendFileSync(process.env.GITHUB_OUTPUT, `tier=${tier}\n`);
