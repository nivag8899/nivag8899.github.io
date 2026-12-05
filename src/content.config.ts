import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { file } from 'astro/loaders';

// A single profile object, stored as a dictionary keyed by id ("main").
const profile = defineCollection({
  loader: file('src/content/profile.json'),
  schema: z.object({
    name: z.string(),
    // Surname first, used in labels (hero, top bar, titles, footer). Sentences keep `name`.
    displayName: z.string().optional(),
    // Chinese name, shown small next to the display name.
    nameZh: z.string().optional(),
    tagline: z.string(),
    location: z.string(),
    email: z.email(),
    github: z.url(),
    about: z.array(z.string()).min(1),
  }),
});

// Work experience, newest first. `summary` is one or two short sentences.
const experience = defineCollection({
  loader: file('src/content/experience.json'),
  schema: z.object({
    order: z.number().int(),
    company: z.string(),
    logo: z.string().optional(),
    // Company website (English), linked from the company name.
    url: z.url().optional(),
    title: z.string(),
    location: z.string(),
    start: z.string(),
    end: z.string(),
    summary: z.array(z.string()).min(1).max(2),
    tech: z.array(z.string()).default([]),
  }),
});

const education = defineCollection({
  loader: file('src/content/education.json'),
  schema: z.object({
    order: z.number().int(),
    institution: z.string(),
    logo: z.string().optional(),
    program: z.string().optional(),
    location: z.string().optional(),
    gap: z.boolean().default(false),
    // Institution website (English), linked from the name.
    url: z.url().optional(),
    // One short line shown under the entry (used by the gap year).
    note: z.string().optional(),
    // Shown as a film slate ("TAKE n") in place of a logo.
    take: z.number().int().positive().optional(),
    start: z.string(),
    end: z.string(),
  }),
});

// Projects. `repo` is a full github.com URL; omit it when there is no public link.
const projects = defineCollection({
  loader: file('src/content/projects.json'),
  schema: z.object({
    order: z.number().int(),
    name: z.string(),
    featured: z.boolean().default(false),
    // Also listed on the résumé; drives the "hit rate" line on /projects.
    onResume: z.boolean().default(false),
    art: z.enum(['btree', 'portal', 'firmware', 'cpu', 'gomoku', 'fpga', 'orbits', 'neural']),
    subtitle: z.string().optional(),
    highlight: z.string().optional(),
    context: z.string().optional(),
    dates: z.string().optional(),
    description: z.array(z.string()).min(1).max(2),
    tech: z.array(z.string()).default([]),
    repo: z.url().optional(),
    // Shown instead of a code link when there is no public repo.
    codeNote: z.string().optional(),
  }),
});

export const collections = { profile, experience, education, projects };
