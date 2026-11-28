import { describe, expect, it } from 'vitest';
import { z } from 'astro/zod';
import {
  certificationSchema,
  educationSchema,
  experienceSchema,
  makeBlogSchema,
  projectSchema,
  profileSchema,
} from '../../src/content.config';
import validExperience from '../fixtures/experience.json';
import validPost from '../fixtures/post.json';

const blogSchema = makeBlogSchema(() => z.string());

describe('content schemas', () => {
  it('accepts a valid experience and coerces dates', () => {
    const parsed = experienceSchema.parse(validExperience);
    expect(parsed.start).toBeInstanceOf(Date);
  });

  it('rejects an experience with a missing localized value', () => {
    expect(experienceSchema.safeParse({ ...validExperience, role: { fr: 'Dev' } }).success).toBe(
      false,
    );
  });

  it('rejects empty localized strings', () => {
    expect(
      experienceSchema.safeParse({ ...validExperience, role: { fr: 'Dev', en: '' } }).success,
    ).toBe(false);
  });

  it('accepts education without dates', () => {
    expect(
      educationSchema.safeParse({ school: '3IL', degree: { fr: 'Ingénieur', en: 'Engineer' } })
        .success,
    ).toBe(true);
  });

  it('defaults project.featured to false', () => {
    const parsed = projectSchema.parse({
      name: 'P',
      period: { fr: '2026', en: '2026' },
      role: { fr: 'Dev', en: 'Dev' },
      summary: { fr: 'a', en: 'a' },
      highlights: [],
      stack: [],
      links: {},
    });
    expect(parsed.featured).toBe(false);
  });

  it('rejects a profile link that is not a URL', () => {
    expect(
      profileSchema.safeParse({
        name: 'A',
        tagline: { fr: 'a', en: 'a' },
        subtitle: { fr: 'a', en: 'a' },
        bio: { fr: 'a', en: 'a' },
        skills: [],
        links: {
          email: 'a@b.c',
          linkedin: 'nope',
          github: 'https://github.com/x',
          repo: 'https://github.com/x/y',
        },
        cv: { fr: '/cv/a.pdf', en: '/cv/b.pdf' },
      }).success,
    ).toBe(false);
  });

  it('accepts a certification without credly url', () => {
    expect(
      certificationSchema.safeParse({ name: 'N', issuer: 'I', date: '2026-06-01' }).success,
    ).toBe(true);
  });

  it('requires a non-empty coverAlt when cover is set', () => {
    expect(blogSchema.safeParse({ ...validPost, cover: 'x.png', coverAlt: '' }).success).toBe(
      false,
    );
    expect(blogSchema.safeParse({ ...validPost, cover: 'x.png' }).success).toBe(false);
    expect(
      blogSchema.safeParse({ ...validPost, cover: 'x.png', coverAlt: 'A cover' }).success,
    ).toBe(true);
  });

  it('requires at least one tag', () => {
    expect(blogSchema.safeParse({ ...validPost, tags: [] }).success).toBe(false);
  });

  it('defaults draft to false', () => {
    expect(blogSchema.parse(validPost).draft).toBe(false);
  });
});
