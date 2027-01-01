export type TopicId = 'physics' | 'payments' | 'leadership' | 'music';

export const TOPICS: ReadonlyArray<{ id: TopicId; label: string }>;

export function topicIdOf(tags: string[], categories: string[]): TopicId;
