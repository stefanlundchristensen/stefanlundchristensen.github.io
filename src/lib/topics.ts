import type { Post } from './publishedPosts';

export const TOPICS = [
  { id: 'physics', label: 'Physics' },
  { id: 'payments', label: 'Payments' },
  { id: 'leadership', label: 'Leadership' },
  { id: 'music', label: 'Music' },
] as const;

export type Topic = (typeof TOPICS)[number]['id'];

/** The ink an essay is written in, read from the frontmatter it already has. */
export function topicOf(post: Post): Topic {
  const { tags, categories } = post.data;
  if (tags.includes('music')) return 'music';
  if (tags.includes('physics')) return 'physics';
  if (categories.includes('Payments') || categories.includes('FinTech'))
    return 'payments';
  return 'leadership';
}

export function topicLabel(topic: Topic): string {
  return TOPICS.find((t) => t.id === topic)!.label;
}
