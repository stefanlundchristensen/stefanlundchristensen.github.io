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

/** Published parts of one series, in part order. */
export function publishedParts(posts: Post[], id: string): Post[] {
  return posts
    .filter((p) => seriesOf(p)?.id === id)
    .sort((a, b) => seriesOf(a)!.part - seriesOf(b)!.part);
}
