import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const groups = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/groups' }),
  schema: z.object({
    name: z.string(),
    description: z.string(),
    order: z.number(),
  }),
});

const tutorials = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/guides' }),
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