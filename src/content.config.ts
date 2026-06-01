import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';
import { CONTENT_BASE } from './lib/content-base';

const groups = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: `${CONTENT_BASE}/groups` }),
  schema: z.object({
    name: z.string(),
    description: z.string(),
    order: z.number(),
  }),
});

const tutorials = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: `${CONTENT_BASE}/guides` }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    pageNum: z.number().optional(),
    publishDate: z.coerce.date().optional(),
    authors: z.array(z.string()).optional(),
    isDraft: z.boolean().optional(),
  }),
});

export const collections = { groups, tutorials };
