import type { APIContext } from 'astro';
import { getPublishedPosts } from '../lib/publishedPosts';
import { sitePages } from '../lib/sitePages';

export async function GET(context: APIContext) {
  const siteUrl = context.site!.toString().replace(/\/$/, '');
  const posts = await getPublishedPosts();

  const urls = [
    ...sitePages().map(
      (page) => `  <url><loc>${siteUrl}${page.path}</loc></url>`,
    ),
    ...posts.map((p) => {
      const lastmod = (p.data.updated ?? p.data.date).toISOString();
      return `  <url><loc>${siteUrl}/posts/${p.id}/</loc><lastmod>${lastmod}</lastmod></url>`;
    }),
  ];

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls,
    '</urlset>',
    '',
  ].join('\n');

  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
}
