import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const posts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/posts' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    draft: z.boolean().default(false),
    tags: z.array(z.string()).default([]),
    categories: z.array(z.string()).default([]),
    description: z
      .string({
        error: 'Add description in frontmatter. Listings, RSS, and the meta description read it.',
      })
      .min(1, 'Add description in frontmatter. Listings, RSS, and the meta description read it.'),
    linkedinPost: z.string().optional(),
    twitterPost: z.string().optional(),
    // Marks are derived from the post's own structure, so there is nothing to
    // configure — only to suppress, for a post the mark doesn't suit.
    visual: z.enum(['auto', 'none']).default('auto'),
  }),
});

export const collections = { posts };
