import type { APIContext } from 'astro';
import { cvResume } from '../lib/cvResume';

export function GET(context: APIContext) {
  const siteUrl = context.site!.toString().replace(/\/$/, '');
  return new Response(JSON.stringify(cvResume(siteUrl), null, 2) + '\n', {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}
