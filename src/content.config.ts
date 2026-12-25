import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const common = {
  title: z.string().min(10).max(60),
  description: z.string().min(50).max(160),
  locale: z
    .string()
    .regex(/^[a-z]{2}(?:-[A-Z]{2})?$/)
    .default('en'),
  translationKey: z.string().min(1),
  author: z.string().min(1),
  reviewStatus: z.enum(['needs-human-review', 'human-reviewed']),
  reviewer: z.string().optional(),
  reviewEvidence: z.url().optional(),
  lastVerified: z.coerce.date(),
  published: z.coerce.date(),
  version: z.string().regex(/^\d+\.\d+\.\d+$/),
  draft: z.boolean().default(true),
};
const step = z.object({ name: z.string().min(1), text: z.string().min(1) });
const reviewCheck = (data: { reviewStatus: string; reviewer?: string }) =>
  data.reviewStatus !== 'human-reviewed' || Boolean(data.reviewer?.trim());

const learn = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/learn' }),
  schema: z
    .object({
      ...common,
      order: z.number().int().positive(),
      duration: z.number().int().min(1).max(20),
      objectives: z.array(z.string()).min(1),
      prerequisites: z.array(z.string()).default([]),
      phase: z.enum(['Start', 'Practice', 'Share']),
    })
    .refine(reviewCheck, { message: 'Human-reviewed content requires a named reviewer.' }),
});
const tools = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/tools' }),
  schema: z
    .object({
      ...common,
      problem: z.string(),
      inputs: z.array(z.string()).min(1),
      outputs: z.array(z.string()).min(1),
      privacyRisk: z.enum(['low', 'medium', 'high']),
      // Heading slug of the section listing what to remove before using a model.
      redactionAnchor: z.string().regex(/^[\p{L}\p{N}][\p{L}\p{N}\p{M}-]*$/u),
      duration: z.number().int().positive(),
      steps: z.array(step).min(1),
      modelTested: z.string(),
    })
    .refine(reviewCheck, { message: 'Human-reviewed content requires a named reviewer.' }),
});
const playbook = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/playbook' }),
  schema: z
    .object({
      ...common,
      audience: z.array(z.string()).min(1),
      order: z.number().int().positive(),
      duration: z.number().int().positive(),
      steps: z.array(step).optional(),
    })
    .refine(reviewCheck, { message: 'Human-reviewed content requires a named reviewer.' }),
});
export const collections = { learn, tools, playbook };
