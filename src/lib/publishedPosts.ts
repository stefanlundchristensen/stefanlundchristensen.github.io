import { getCollection, type CollectionEntry } from 'astro:content';

export type Post = CollectionEntry<'posts'>;

export async function getPublishedPosts(): Promise<Post[]> {
  const posts = await getCollection('posts');
  return posts
    .filter((p) => !p.data.draft)
    .sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

/** Notebook numbers: the oldest published essay is 1. */
export function entryNumbers(posts: Post[]): Map<string, number> {
  return new Map(posts.map((post, i) => [post.id, posts.length - i]));
}
