import { defineCollection } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';

type ImageFn = () => z.ZodType;

export const localized = z.object({ fr: z.string().min(1), en: z.string().min(1) });

export const profileSchema = z.object({
  name: z.string().min(1),
  tagline: localized,
  subtitle: localized,
  bio: localized,
  skills: z.array(z.object({ category: localized, items: z.array(z.string().min(1)) })),
  links: z.object({ email: z.email(), linkedin: z.url(), github: z.url(), repo: z.url() }),
  cv: z.object({
    fr: z.string().startsWith('/cv/'),
    en: z.string().startsWith('/cv/'),
  }),
});

export const experienceSchema = z.object({
  company: z.string().min(1),
  role: localized,
  start: z.coerce.date(),
  end: z.coerce.date().optional(),
  location: z.string().optional(),
  summary: localized,
  highlights: z.array(localized),
  stack: z.array(z.string()),
  order: z.number().optional(),
});

export const educationSchema = z.object({
  school: z.string().min(1),
  degree: localized,
  start: z.coerce.date().optional(),
  end: z.coerce.date().optional(),
});

export const projectSchema = z.object({
  name: z.string().min(1),
  period: localized,
  role: localized,
  summary: localized,
  highlights: z.array(localized),
  stack: z.array(z.string()),
  links: z.object({ github: z.url().optional(), demo: z.url().optional() }),
  /** Optional terminal excerpt shown on the card: `$ ` lines are commands, others are output. */
  terminal: z.string().optional(),
  featured: z.boolean().default(false),
  order: z.number().optional(),
});

export const makeCertificationSchema = (img: ImageFn) =>
  z.object({
    name: z.string().min(1),
    issuer: z.string().min(1),
    date: z.coerce.date(),
    credlyUrl: z.url().optional(),
    badge: img().optional(),
  });

/** Same shape as the collection schema with the image helper replaced by a plain string (tests). */
export const certificationSchema = makeCertificationSchema(() => z.string());

export const makeBlogSchema = (img: ImageFn) =>
  z
    .object({
      title: z.string().min(1),
      description: z.string().min(1),
      pubDate: z.coerce.date(),
      updatedDate: z.coerce.date().optional(),
      tags: z.array(z.string().min(1)).min(1),
      cover: img().optional(),
      coverAlt: z.string().optional(),
      draft: z.boolean().default(false),
    })
    .refine((post) => !post.cover || (post.coverAlt ?? '').trim().length > 0, {
      message: 'coverAlt is required and must be non-empty when cover is set',
      path: ['coverAlt'],
    });

/** Same shape as the collection schema with the image helper replaced by a plain string (tests). */
export const blogSchema = makeBlogSchema(() => z.string());

const profile = defineCollection({
  loader: file('src/content/profile.yaml'),
  schema: profileSchema,
});
const experiences = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/experiences' }),
  schema: experienceSchema,
});
const education = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/education' }),
  schema: educationSchema,
});
const projects = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/projects' }),
  schema: projectSchema,
});
const certifications = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/certifications' }),
  schema: ({ image }) => makeCertificationSchema(image),
});
/**
 * Test-only fixtures (`CONTENT_FIXTURES=1`, set by the e2e web server, never by a production build).
 * One glob loader cannot be paired with a second one on the same collection (each loader's
 * cleanup would delete the other's entries), so a single loader rooted at the project covers both
 * directories and `generateId` strips the directory prefix to keep ids as `<folder>/<lang>`.
 */
const BLOG_DIRS = ['src/content/blog', 'tests/fixtures/blog'];
const blogLoader =
  process.env.CONTENT_FIXTURES === '1'
    ? glob({
        pattern: BLOG_DIRS.map((dir) => `${dir}/**/{fr,en}.md`),
        base: '.',
        generateId: ({ entry }) => {
          const dir = BLOG_DIRS.find((d) => entry.startsWith(`${d}/`));
          return entry.slice(dir ? dir.length + 1 : 0).replace(/\.md$/, '');
        },
      })
    : glob({ pattern: '**/{fr,en}.md', base: './src/content/blog' });
const blog = defineCollection({
  loader: blogLoader,
  schema: ({ image }) => makeBlogSchema(image),
});

export const collections = { profile, experiences, education, projects, certifications, blog };
