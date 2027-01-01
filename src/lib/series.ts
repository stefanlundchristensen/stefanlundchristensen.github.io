import seriesData from '../data/series.json';
import type { Post } from './publishedPosts';

export type SeriesId = keyof typeof seriesData;

export interface Series {
  title: string;
  description: string;
  parts: number;
}

export const SERIES: Record<string, Series> = seriesData;

/** The series a post belongs to and its part number, when it has either. */
export function seriesOf(post: Post): { id: string; part: number } | undefined {
  const { series, part } = post.data;
  if (!series || part === undefined) return undefined;
  return { id: series, part };
}

/**
 * Published parts of one series, in part order. Two published posts sharing a
 * part number would put one of them out of the part box without a trace, so
 * that fails the build, naming both posts.
 */
export function publishedParts(posts: Post[], id: string): Post[] {
  const parts = posts
    .filter((p) => seriesOf(p)?.id === id)
    .sort((a, b) => seriesOf(a)!.part - seriesOf(b)!.part);
  for (let i = 1; i < parts.length; i++) {
    if (seriesOf(parts[i])!.part === seriesOf(parts[i - 1])!.part) {
      throw new Error(
        `Series "${id}" has two published parts numbered ${seriesOf(parts[i])!.part}: "${parts[i - 1].id}" and "${parts[i].id}". Give one of them another part number.`,
      );
    }
  }
  return parts;
}
