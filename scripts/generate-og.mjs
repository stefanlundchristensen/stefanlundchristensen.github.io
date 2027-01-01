import {
  existsSync,
  readFileSync,
  writeFileSync,
  mkdirSync,
  readdirSync,
} from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Resvg } from '@resvg/resvg-js';
import wawoff2 from 'wawoff2';
import { composeOgCard } from '../src/lib/visuals/ogcard.mjs';
import { LIGHT } from '../src/lib/visuals/palette.mjs';
import { TOPICS, topicIdOf } from '../src/lib/topicRules.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const checkMode = process.argv.includes('--check');
const cacheDir = path.join(__dirname, '.fonts');
mkdirSync(cacheDir, { recursive: true });

async function woff2ToTtf(woff2Path, outName) {
  const woff2Buf = readFileSync(woff2Path);
  const ttfBuf = await wawoff2.decompress(woff2Buf);
  const outPath = path.join(cacheDir, outName);
  writeFileSync(outPath, Buffer.from(ttfBuf));
  return outPath;
}

const inter = await woff2ToTtf(
  path.join(
    root,
    'node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2',
  ),
  'inter.ttf',
);
const interExt = await woff2ToTtf(
  path.join(
    root,
    'node_modules/@fontsource-variable/inter/files/inter-latin-ext-wght-normal.woff2',
  ),
  'inter-ext.ttf',
);

const fontOptions = {
  fontFiles: [inter, interExt],
  loadSystemFonts: false,
};

const mismatches = [];

function renderPng(svg, outPath) {
  const resvg = new Resvg(svg, {
    font: fontOptions,
    background: '#f0f1ee',
    fitTo: { mode: 'width', value: 1200 },
  });
  const pngBuffer = resvg.render().asPng();
  const relativePath = path.relative(root, outPath);

  if (checkMode) {
    if (!existsSync(outPath)) {
      mismatches.push(`missing ${relativePath}`);
      return;
    }

    const current = readFileSync(outPath);
    if (!current.equals(pngBuffer)) {
      mismatches.push(`stale ${relativePath}`);
      return;
    }

    console.log(`Fresh: ${relativePath}`);
    return;
  }

  writeFileSync(outPath, pngBuffer);
  console.log(`Generated: ${relativePath} (${pngBuffer.length} bytes)`);
}

// ---------------------------------------------------------------------------
// Default site-wide card
// ---------------------------------------------------------------------------

const defaultSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#f0f1ee"/>
  <text x="80" y="200" font-family="Inter" font-size="68" font-weight="500" letter-spacing="-2" fill="#343d40">Stefan Christensen</text>
  <text x="80" y="252" font-family="Inter" font-size="28" font-weight="500" fill="rgba(52,61,64,0.72)">Writing, experiments, and things I keep coming back to.</text>
  <line x1="80" y1="306" x2="164" y2="306" stroke="#566e79" stroke-width="3"/>
  <text x="80" y="362" font-family="Inter" font-size="18" font-weight="500" letter-spacing="0.9" fill="rgba(52,61,64,0.62)">PHYSICS  ·  PEOPLE  ·  PAYMENTS  ·  MUSIC</text>
  <text x="1120" y="595" font-family="Inter" font-size="14" font-weight="400" fill="rgba(52,61,64,0.5)" text-anchor="end">stefanchristensen.me</text>
</svg>`;

renderPng(defaultSvg, path.join(root, 'public/og-default.png'));

// ---------------------------------------------------------------------------
// Per-post cards
// ---------------------------------------------------------------------------

const SERIES = JSON.parse(
  readFileSync(path.join(root, 'src/data/series.json'), 'utf8'),
);

function postSvg({ title, dek, label, series }) {
  return composeOgCard({ title, dek, label, part: series }, LIGHT);
}

// One quoted or bare scalar, with its quotes removed.
function scalar(head, key) {
  const raw = head.match(new RegExp(`^${key}:\\s*(.+?)\\s*$`, 'm'))?.[1];
  return raw?.replace(/^["'](.*)["']$/, '$1');
}

// An inline list such as tags: ["a", "b"]. A block list would parse to nothing
// and give the card the wrong topic, so it stops the run and names the file.
function list(head, key, file) {
  if (!new RegExp(`^${key}:`, 'm').test(head)) return [];
  const inner = head.match(new RegExp(`^${key}:\\s*\\[(.*)\\]\\s*$`, 'm'))?.[1];
  if (inner === undefined) {
    throw new Error(
      `${file}: ${key} must be one inline list on one line, such as ${key}: ["a", "b"].`,
    );
  }
  return inner
    .split(',')
    .map((item) => item.trim().replace(/^["'](.*)["']$/, '$1'))
    .filter(Boolean);
}

function parseFrontmatter(md, file) {
  const fm = md.match(/^---\n([\s\S]*?)\n---/);
  if (!fm) return null;
  const head = fm[1];
  // Quotes optional: an unquoted title used to fail the match and the post was
  // skipped with only a console warning.
  const title = scalar(head, 'title');
  const draft = /^draft:\s*true\s*$/m.test(head);
  const dek = scalar(head, 'description');
  const tags = list(head, 'tags', file);
  const categories = list(head, 'categories', file);
  const seriesId = scalar(head, 'series');
  const partNumber = head.match(/^part:\s*(\d+)\s*$/m)?.[1];
  if (seriesId && !SERIES[seriesId]) {
    throw new Error(
      `${file}: unknown series "${seriesId}". Add it to src/data/series.json.`,
    );
  }
  const series =
    seriesId && partNumber
      ? { n: Number(partNumber), of: SERIES[seriesId].parts }
      : undefined;
  const label = TOPICS.find((t) => t.id === topicIdOf(tags, categories)).label;
  return { title, draft, dek, label, series };
}

const postsDir = path.join(root, 'src/content/posts');
const ogDir = path.join(root, 'public/og');
mkdirSync(ogDir, { recursive: true });

for (const file of readdirSync(postsDir).filter((f) => f.endsWith('.md'))) {
  const meta = parseFrontmatter(
    readFileSync(path.join(postsDir, file), 'utf8'),
    file,
  );
  if (!meta?.title) {
    console.warn(`Skipped (no title parsed): ${file}`);
    continue;
  }
  if (checkMode && meta.draft) continue;

  // Generation mode writes draft cards too. The post page emits og:image for
  // whatever it builds, so skipping drafts meant any post going live without a
  // re-run pointed at a 404 with no fallback.
  const slug = file.replace(/\.md$/, '');
  renderPng(postSvg(meta), path.join(ogDir, `${slug}.png`));
}

if (checkMode) {
  if (mismatches.length > 0) {
    console.error('OG assets are missing or stale:');
    for (const mismatch of mismatches) console.error(`- ${mismatch}`);
    console.error('Run `npm run og` and commit the refreshed assets.');
    process.exit(1);
  }

  console.log(
    'OG assets are fresh for the site default card and published posts.',
  );
}
