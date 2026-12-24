import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const posts = defineCollection({
  loader: glob({ base: './src/content/posts', pattern: '**/*.md' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    date: z.coerce.date(),
    tags: z.array(z.string()).default([]),
  }),
});

const projects = defineCollection({
  loader: glob({ base: './src/content/projects', pattern: '**/*.md' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      url: z.url(),
      labels: z.array(z.string()),
      order: z.number(),
      glyph: z.optional(z.array(z.string().length(9)).length(9)),
      cover: z.optional(z.object({ src: image(), alt: z.string() })),
    }),
});

export const collections = { posts, projects };
