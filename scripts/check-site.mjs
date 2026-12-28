// Build, serve dist/, and fail when a page or an internal link does not resolve.
// robots.txt pointed at a sitemap the build did not emit (97514d0). The README
// then listed a manual walk of the same URLs. This script is that walk.
import { spawn } from 'node:child_process';
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkDiscovery } from './check-discovery.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const serverStartLimitMs = 10_000;
const evidenceDir = '/tmp/verify-site-evidence';
const siteHost = 'stefanchristensen.me';

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

function routeOf(file) {
  const rel = path.relative(dist, file).split(path.sep).join('/');
  if (rel === 'index.html') return '/';
  if (rel.endsWith('/index.html'))
    return `/${rel.slice(0, -'index.html'.length)}`;
  return `/${rel}`;
}

function fileFor(urlPath) {
  const clean = decodeURIComponent(urlPath);
  const direct = path.join(dist, clean);
  if (clean !== '/' && existsSync(direct) && statSync(direct).isFile())
    return direct;
  const index = path.join(dist, clean, 'index.html');
  if (existsSync(index)) return index;
  return null;
}

// python's http.server answers a folder that has no index.html with a 200
// directory listing, where GitHub Pages answers 404. So a 200 does not prove
// the build wrote the page; the route must also map to a file in dist/.
function listingError(request, urlPath) {
  const missing = path.posix.join('dist', urlPath, 'index.html');
  return `${request} answered 200 with python's folder listing, not a built page: ${missing} is missing. GitHub Pages would answer 404.`;
}

function refs(html) {
  return [...html.matchAll(/\s(?:href|src)=["']([^"']+)["']/gi)].map(
    (match) => match[1],
  );
}

function ids(html) {
  return new Set(
    [...html.matchAll(/\sid=["']([^"']+)["']/gi)].map((match) => match[1]),
  );
}

// The server asks for port 0, so the system gives it a free port, and the
// check reads that port from python's "Serving HTTP on ... port N" line, which
// http.server prints only once it has bound. With a fixed port, a program
// already holding it would answer instead, and the check would report that
// program's pages as this build's. -u keeps the line out of python's pipe
// buffer, which would otherwise hold it until the server exits.
function startServer() {
  return new Promise((resolve, reject) => {
    const server = spawn(
      'python3',
      [
        '-u',
        '-m',
        'http.server',
        '0',
        '--bind',
        '127.0.0.1',
        '--directory',
        dist,
      ],
      { stdio: ['ignore', 'pipe', 'pipe'] },
    );
    let settled = false;
    let stdout = '';
    let stderr = '';
    const fail = (reason) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      server.kill();
      // A traceback ends with the error itself, such as OSError: [Errno 48]
      // Address already in use; the frames above it do not help the reader.
      const lastLine = stderr.trim().split('\n').at(-1);
      const detail = lastLine ? `\npython3 said: ${lastLine}` : '';
      reject(
        new Error(
          `check:site could not start its own server for dist/: ${reason}${detail}`,
        ),
      );
    };
    const timer = setTimeout(
      () =>
        fail(
          `python3 -m http.server did not report a port within ${serverStartLimitMs / 1000} s.`,
        ),
      serverStartLimitMs,
    );
    server.on('error', (error) =>
      fail(`python3 did not run (${error.message}). Install Python 3.`),
    );
    server.on('close', (code, signal) =>
      fail(
        `python3 -m http.server stopped (${signal ?? `exit code ${code}`}) before it served.`,
      ),
    );
    // python logs every request to stderr for as long as it runs; reading it
    // keeps a full pipe from stalling the server, and the tail explains a failure.
    server.stderr.on('data', (chunk) => {
      stderr = (stderr + chunk).slice(-4000);
    });
    server.stdout.on('data', (chunk) => {
      stdout += chunk;
      const port = stdout.match(/Serving HTTP on \S+ port (\d+)/)?.[1];
      if (port && !settled) {
        settled = true;
        clearTimeout(timer);
        resolve({ server, origin: `http://127.0.0.1:${port}` });
      }
    });
  });
}

// Feed readers get each post's whole body from <content:encoded>, which
// src/pages/rss.xml.ts renders with markdown-it. markdown-it majors arrive in
// the grouped Dependabot pull request (14 to 15 did) and can empty or unrender
// those bodies while /rss.xml still answers 200. The headings in each post's
// markdown are the expected value: every one must come out as an <hN> of the
// same level and text, in order.
const decodeEntities = (text) =>
  text
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;|&#39;/g, "'")
    .replace(/&amp;/g, '&');
const plainHeading = (text) =>
  text
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[*_`]/g, '')
    .trim();

function markdownHeadings(markdown) {
  const body = markdown.replace(/^---\n[\s\S]*?\n---\n/, '');
  const headings = [];
  let fenced = false;
  for (const line of body.split('\n')) {
    if (/^(```|~~~)/.test(line)) fenced = !fenced;
    const match = !fenced && line.match(/^(#{1,6})\s+(.*?)(?:\s+#+)?\s*$/);
    if (match) headings.push(`h${match[1].length} ${plainHeading(match[2])}`);
  }
  return headings;
}

function htmlHeadings(html) {
  return [...html.matchAll(/<(h[1-6])>([\s\S]*?)<\/\1>/g)].map(
    ([, tag, inner]) =>
      `${tag} ${plainHeading(decodeEntities(inner.replace(/<[^>]+>/g, '')))}`,
  );
}

function feedErrors(feedXml) {
  const errors = [];
  const items = new Map();
  for (const [, item] of feedXml.matchAll(/<item>([\s\S]*?)<\/item>/g)) {
    const link = item.match(/<link>([^<]+)<\/link>/)?.[1] ?? '';
    const encoded = item.match(
      /<content:encoded>([\s\S]*?)<\/content:encoded>/,
    )?.[1];
    items.set(new URL(link, `https://${siteHost}`).pathname, encoded);
  }
  const published = readdirSync(path.join(dist, 'posts')).filter((name) =>
    existsSync(path.join(dist, 'posts', name, 'index.html')),
  );
  for (const slug of published) {
    const route = `/posts/${slug}/`;
    if (!items.has(route)) {
      errors.push(`rss.xml has no <item> for the published post ${route}.`);
      continue;
    }
    const encoded = items.get(route);
    if (encoded === undefined) {
      errors.push(`rss.xml item ${route} has no <content:encoded> body.`);
      continue;
    }
    const html = decodeEntities(encoded);
    if (!/<p>[\s\S]*?\S[\s\S]*?<\/p>/.test(html)) {
      errors.push(
        `rss.xml item ${route} has no rendered paragraph. Its body did not come out of markdown-it as HTML.`,
      );
    }
    const source = path.join(root, 'src/content/posts', `${slug}.md`);
    if (!existsSync(source)) {
      errors.push(
        `dist has the post ${route}, but ${path.relative(root, source)} is missing, so its feed headings cannot be compared.`,
      );
      continue;
    }
    const expected = markdownHeadings(readFileSync(source, 'utf8'));
    const actual = htmlHeadings(html);
    if (expected.join('\n') !== actual.join('\n')) {
      errors.push(
        `rss.xml item ${route} has headings [${actual.join(' | ')}], but ${path.relative(root, source)} has [${expected.join(' | ')}].`,
      );
    }
  }
  return { errors, posts: published.length };
}

const discoveryErrors = checkDiscovery(root);
if (discoveryErrors.length) {
  console.error(discoveryErrors.join('\n'));
  process.exit(1);
}
if (!existsSync(dist)) {
  console.error(
    'dist/ is missing. Run npm run build, then npm run check:site.',
  );
  process.exit(1);
}

const { server, origin } = await startServer().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
const errors = [];
const log = [];
let feedPosts;

try {
  const htmlFiles = walk(dist).filter((file) => file.endsWith('.html'));
  const routes = htmlFiles.map(routeOf);
  const sitemap = await fetch(`${origin}/sitemap.xml`);
  const sitemapBody = await sitemap.text();
  log.push(`GET /sitemap.xml ${sitemap.status}`);
  if (!sitemap.ok)
    errors.push(
      'GET /sitemap.xml did not return 200. robots.txt sends crawlers there.',
    );
  const locs = [...sitemapBody.matchAll(/<loc>([^<]+)<\/loc>/g)].map(
    (match) => new URL(match[1]).pathname,
  );
  for (const route of routes) {
    if (route === '/404.html' || route.startsWith('/wedding/')) continue;
    if (!locs.includes(route)) {
      errors.push(
        `sitemap.xml has no <loc> for ${route}. Pages come from sitePages() in src/lib/sitePages.ts, posts from getPublishedPosts().`,
      );
    }
  }
  for (const loc of locs) {
    const response = await fetch(origin + loc);
    log.push(`GET ${loc} ${response.status}`);
    if (!response.ok)
      errors.push(`sitemap loc ${loc} returned ${response.status}.`);
    else if (!fileFor(loc))
      errors.push(listingError(`sitemap loc ${loc}`, loc));
  }

  const required = [
    '/',
    '/about/',
    '/experience/',
    '/now/',
    '/posts/',
    '/working-with-me/',
    '/rss.xml',
    '/llms.txt',
    '/llms-full.txt',
  ];
  for (const route of required) {
    const response = await fetch(origin + route);
    const body = await response.text();
    log.push(`GET ${route} ${response.status} ${body.length} bytes`);
    if (!response.ok) errors.push(`GET ${route} returned ${response.status}.`);
    else if (!fileFor(route)) errors.push(listingError(`GET ${route}`, route));
    if (route === '/' && !body.includes('Stefan Christensen')) {
      errors.push('GET / did not include the name Stefan Christensen.');
    }
    if (route === '/posts/' && !body.includes('Unglamorous')) {
      errors.push('GET /posts/ did not include a published essay title.');
    }
  }
  const feed = feedErrors(await (await fetch(`${origin}/rss.xml`)).text());
  errors.push(...feed.errors);
  feedPosts = feed.posts;

  const seen = new Set();
  for (const file of htmlFiles) {
    const html = readFileSync(file, 'utf8');
    const here = routeOf(file);
    for (const ref of refs(html)) {
      if (/^(mailto:|tel:|javascript:|data:)/.test(ref)) continue;
      let url;
      try {
        url = new URL(ref, `https://${siteHost}${here}`);
      } catch {
        errors.push(`${here} has an unreadable link ${ref}.`);
        continue;
      }
      if (url.hostname !== siteHost && url.hostname !== '127.0.0.1') continue;
      const key = url.pathname + url.hash;
      if (seen.has(key)) continue;
      seen.add(key);
      const target = fileFor(url.pathname);
      if (!target) {
        errors.push(
          `${here} links to ${url.pathname}, and dist has no such file.`,
        );
        continue;
      }
      if (url.hash) {
        const id = decodeURIComponent(url.hash.slice(1));
        if (id && !ids(readFileSync(target, 'utf8')).has(id)) {
          errors.push(
            `${here} links to ${url.pathname}${url.hash}, and that page has no matching id.`,
          );
        }
      }
    }
  }
} finally {
  server.kill();
}

mkdirSync(evidenceDir, { recursive: true });
writeFileSync(path.join(evidenceDir, 'check-site.log'), log.join('\n') + '\n');
if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(
  `site: served dist/ on ${origin} and resolved ${log.length} routes; rss.xml carries a rendered body for ${feedPosts} published posts. Log: ${evidenceDir}/check-site.log`,
);
