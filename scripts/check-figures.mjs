// Every line of a step figure comes from its essay. A figure sits beside the
// essay as <slug>.figure.json; a line the essay does not contain would be a
// claim the essay never made, so it fails here. A figure that sets
// "verbatim": false is exempt (the older payments figure paraphrases).
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootFlag = process.argv.indexOf('--root');
const root =
  rootFlag === -1
    ? path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
    : path.resolve(process.argv[rootFlag + 1]);
const posts = path.join(root, 'src/content/posts');

// Quotes are unified, footnote marks, links and emphasis dropped, and the
// trailing punctuation of a line ignored, so a line may end where the
// sentence continues.
const plain = (text) =>
  text
    .replace(/\[\^[^\]]+\](?!:)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[*_]/g, '')
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/\s+/g, ' ');
const trim = (line) =>
  plain(line)
    .trim()
    .replace(/[.,:;?!]+$/, '');
// A line cut from mid-sentence starts with a capital the essay does not have.
const lowerFirst = (line) => line.charAt(0).toLowerCase() + line.slice(1);
const inEssay = (essay, line) =>
  essay.includes(trim(line)) || essay.includes(lowerFirst(trim(line)));

const hits = [];
const files = readdirSync(posts).filter((name) =>
  name.endsWith('.figure.json'),
);
for (const name of files) {
  const rel = path.join('src/content/posts', name);
  const essayName = name.replace(/\.figure\.json$/, '.md');
  let essay;
  try {
    essay = plain(readFileSync(path.join(posts, essayName), 'utf8'));
  } catch {
    hits.push(`${rel}: no essay ${essayName} beside it.`);
    continue;
  }
  const figure = JSON.parse(readFileSync(path.join(posts, name), 'utf8'));
  if (!figure.title || !figure.intro || figure.lanes?.length !== 2)
    hits.push(`${rel}: needs a title, an intro and two lanes.`);
  if (!Array.isArray(figure.steps) || figure.steps.length === 0) {
    hits.push(`${rel}: has no steps.`);
    continue;
  }
  figure.steps.forEach((step, i) => {
    if (!step.name) hits.push(`${rel}: step ${i + 1} has no name.`);
    if (figure.verbatim === false) return;
    for (const lane of ['a', 'b']) {
      for (const line of [step[lane]].flat()) {
        if (!line || !inEssay(essay, line))
          hits.push(
            `${rel}: step ${i + 1} (${step.name}), lane ${lane}: "${line}" is not in ${essayName}. Use the essay's own words.`,
          );
      }
    }
  });
}

if (hits.length) {
  console.error(hits.join('\n'));
  process.exit(1);
}
console.log(
  `figures: ${files.length} figure files checked against their essays`,
);
