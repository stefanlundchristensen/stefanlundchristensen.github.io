// The four topic names the site and its Open Graph cards use. Plain ESM so the
// card generator in scripts/ can import it without Astro.

export const TOPICS = [
  { id: 'physics', label: 'Physics' },
  { id: 'payments', label: 'Payments' },
  { id: 'leadership', label: 'Leadership' },
  { id: 'music', label: 'Music' },
];

/** The topic an essay is written in, from its tags and categories. */
export function topicIdOf(tags, categories) {
  if (tags.includes('music')) return 'music';
  if (tags.includes('physics')) return 'physics';
  if (categories.includes('Payments') || categories.includes('FinTech'))
    return 'payments';
  return 'leadership';
}
