import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Photos are not listed here: whatever is in a project's photos/, making/ and more/
// folders shows up by itself.
const projects = defineCollection({
  loader: glob({ pattern: '*/index.md', base: './src/content/projects', generateId: ({ entry }) => entry.split('/')[0] }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    order: z.number().default(99),
    color: z.string().default('#2456d6'),
    // Use dark lettering when the colour is a light one.
    ink: z.enum(['light', 'dark']).default('light'),
    when: z.string().optional(),
    finalVideo: z.string().optional(),
    demoVideo: z.string().optional(),
    makingVideo: z.string().optional(),
    moreTitle: z.string().default('More photos'),
    draft: z.boolean().default(false),
  }),
});

const blog = defineCollection({
  loader: glob({ pattern: '*/index.md', base: './src/content/blog', generateId: ({ entry }) => entry.split('/')[0] }),
  schema: z.object({ title: z.string(), summary: z.string(), date: z.coerce.date(), draft: z.boolean().default(false) }),
});

export const collections = { projects, blog };
