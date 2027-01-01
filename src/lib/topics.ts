import type { Post } from './publishedPosts';
import { TOPICS, topicIdOf, type TopicId } from './topicRules.mjs';

export { TOPICS };

export type Topic = TopicId;

/** The ink an essay is written in, read from the frontmatter it already has. */
export function topicOf(post: Post): Topic {
  return topicIdOf(post.data.tags, post.data.categories);
}

export function topicLabel(topic: Topic): string {
  return TOPICS.find((t) => t.id === topic)!.label;
}
