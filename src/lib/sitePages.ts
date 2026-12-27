export type SitePage = { path: string; title: string; blurb?: string };

// Titles and blurbs for the routes under src/pages. `/` is discovered, not listed.
export const PAGE_INDEX: SitePage[] = [
  {
    path: '/about/',
    title: 'About',
    blurb: "background, beliefs, and what's next",
  },
  {
    path: '/working-with-me/',
    title: 'Working with me',
    blurb: 'communication, feedback, availability, and colleague reflections',
  },
  {
    path: '/experience/',
    title: 'Experience',
    blurb: 'career history with dates and outcomes',
  },
  { path: '/now/', title: 'Now', blurb: 'current focus' },
  { path: '/posts/', title: 'Writing index' },
];

const pageFiles = import.meta.glob('../pages/**/*.astro');

function discover(): string[] {
  const found: string[] = [];
  for (const key of Object.keys(pageFiles)) {
    const rel = key.replace(/^\.\.\/pages\//, '');
    if (rel.includes('[') || rel === '404.astro') continue;
    const route = rel.replace(/\.astro$/, '');
    found.push(route === 'index' ? '/' : `/${route.replace(/\/index$/, '')}/`);
  }
  return found;
}

export function sitePages(): SitePage[] {
  const found = new Set(discover());
  const pages: SitePage[] = [];
  if (found.has('/')) pages.push({ path: '/', title: 'Home' });
  for (const row of PAGE_INDEX) {
    if (!found.has(row.path)) {
      throw new Error(
        `PAGE_INDEX lists ${row.path} but src/pages has no such route. Remove it from src/lib/sitePages.ts.`,
      );
    }
    pages.push(row);
  }
  for (const route of found) {
    if (route === '/') continue;
    if (!PAGE_INDEX.some((row) => row.path === route)) {
      throw new Error(
        `Add ${route} to PAGE_INDEX in src/lib/sitePages.ts. The sitemap and llms.txt both render it.`,
      );
    }
  }
  return pages;
}
