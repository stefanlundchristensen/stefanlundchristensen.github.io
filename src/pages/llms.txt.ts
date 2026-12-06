import type { APIContext } from 'astro';
import { STEFAN } from '../data/stefan';
import { getPublishedPosts } from '../lib/publishedPosts';
import { profileSection } from '../lib/llmsProfile';
import { sitePages } from '../lib/sitePages';

export async function GET(context: APIContext) {
  const siteUrl = context.site!.toString().replace(/\/$/, '');
  const posts = await getPublishedPosts();

  const writing = posts
    .map(
      (p) =>
        `- [${p.data.title}](${siteUrl}/posts/${p.id}.md)${p.data.description ? `: ${p.data.description}` : ''}`,
    )
    .join('\n');

  const body = [
    profileSection(siteUrl),
    '',
    '## Writing',
    '',
    'Essays on org design, payments infrastructure, and scaling teams. Markdown versions linked; HTML at the same path without the .md suffix, with a trailing slash.',
    '',
    writing,
    '',
    '## Pages',
    '',
    sitePages()
      .filter((page) => page.path !== '/')
      .map((page) =>
        page.blurb
          ? `- [${page.title}](${siteUrl}${page.path}): ${page.blurb}`
          : `- [${page.title}](${siteUrl}${page.path})`,
      )
      .join('\n'),
    '',
    '## Optional',
    '',
    `- [Full posts corpus](${siteUrl}/llms-full.txt): every published post inlined as markdown`,
    `- [RSS feed](${siteUrl}/rss.xml)`,
    `- [CV, PDF](${siteUrl}/files/stefan-christensen-cv.pdf)`,
    `- [CV, JSON](${siteUrl}/cv.json)`,
    `- [LinkedIn](https://${STEFAN.contact.linkedin})`,
    '',
  ].join('\n');

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
