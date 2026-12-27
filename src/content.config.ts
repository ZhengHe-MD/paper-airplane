import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const lessons = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/lessons' }),
  schema: z.object({
    id: z.string().regex(/^\d{2}$/),
    title: z.string().min(1),
    one: z.string().min(1),
    related: z.array(z.string()).default([]),
    readingMinutes: z.number().int().min(1).default(2),
  }),
});

export const collections = { lessons };
