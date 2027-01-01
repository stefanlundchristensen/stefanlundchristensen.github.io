import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { SERIES } from './lib/series';

const posts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/posts' }),
  schema: z
    .object({
      title: z.string(),
      date: z.coerce.date(),
      updated: z.coerce.date().optional(),
      revisionNote: z.string().optional(),
      draft: z.boolean().default(false),
      tags: z.array(z.string()).default([]),
      categories: z.array(z.string()).default([]),
      description: z
        .string({
          error:
            'Add description in frontmatter. Listings and the meta description read it.',
        })
        .min(
          1,
          'Add description in frontmatter. Listings and the meta description read it.',
        ),
      linkedinPost: z.string().optional(),
      twitterPost: z.string().optional(),
      series: z
        .string()
        .optional()
        .describe('Series id from src/data/series.json'),
      part: z
        .number()
        .int()
        .optional()
        .describe('Part number within the series, 1 to its parts count'),
    })
    .superRefine((post, ctx) => {
      if (post.series === undefined && post.part === undefined) return;
      if (post.series === undefined || post.part === undefined) {
        ctx.addIssue({
          code: 'custom',
          message: 'series and part go together: add both or neither.',
        });
        return;
      }
      const series = SERIES[post.series];
      if (!series) {
        ctx.addIssue({
          code: 'custom',
          path: ['series'],
          message: `Unknown series "${post.series}". Add it to src/data/series.json.`,
        });
        return;
      }
      if (post.part < 1 || post.part > series.parts) {
        ctx.addIssue({
          code: 'custom',
          path: ['part'],
          message: `Part ${post.part} is outside "${post.series}", which has ${series.parts} parts.`,
        });
      }
    }),
});

export const collections = { posts };
