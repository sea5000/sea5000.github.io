import { defineCollection, reference } from 'astro:content';
import { glob, file } from 'astro/loaders';
import { z } from 'astro/zod';

const tone = z.enum(['teal', 'sun', 'mint']);

/** Case studies: one MDX file per project, rendered at /projects/<id>.html. */
const projects = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/projects' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      /** Page <title> and meta description. */
      seoTitle: z.string(),
      description: z.string(),
      /** One-sentence card summary. */
      summary: z.string(),
      /** Standfirst under the H1, from the existing lead. */
      lead: z.string(),
      /** Bottom line up front: the question the work answers, from existing copy. */
      question: z.string(),
      /** Optional: the call the work informs, only where the copy states one. */
      decision: z.string().optional(),
      kind: z.string(),
      tone: tone.default('teal'),
      tier: z.enum(['flagship', 'more', 'archive']),
      order: z.number(),
      /** First year of work, for the WorkChart. */
      year: z.number().int(),
      yearLabel: z.string(),
      role: z.string(),
      status: z.string(),
      stack: z.array(z.string()),
      links: z
        .object({ source: z.string().url().optional(), live: z.string().url().optional(), extra: z.array(z.object({ label: z.string(), href: z.string().url() })).optional() })
        .default({}),
      cover: image().optional(),
      coverAlt: z.string().optional(),
      /** CSS object-position for cropped covers. */
      coverPosition: z.string().default('50% 0%'),
      facts: z.array(z.object({ value: z.string(), label: z.string() })).max(4).default([]),
      draft: z.boolean().default(false),
    }),
});

/** Archive rows without a case-study page. */
const archive = defineCollection({
  loader: file('./src/content/archive.yaml'),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    stack: z.array(z.string()),
    href: z.string().url(),
    order: z.number(),
    project: reference('projects').optional(),
  }),
});

export const collections = { projects, archive };
