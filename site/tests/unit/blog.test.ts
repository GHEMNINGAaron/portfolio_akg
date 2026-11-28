import type { CollectionEntry } from 'astro:content';
import { describe, expect, it } from 'vitest';
import { groupPosts, listPosts, resolvePost, slugFromId } from '../../src/lib/blog';

const entry = (id: string, pubDate: string, draft = false): CollectionEntry<'blog'> =>
  ({
    id,
    collection: 'blog',
    body: 'corps',
    data: { title: id, description: id, pubDate: new Date(pubDate), tags: [], draft },
  }) as unknown as CollectionEntry<'blog'>;

const fixtures = [
  entry('2026-01-both/fr', '2026-01-10'),
  entry('2026-01-both/en', '2026-01-10'),
  entry('2026-02-only-en/en', '2026-02-10'),
  entry('2026-03-plus-recent/fr', '2026-03-10'),
  entry('2026-03-plus-recent/en', '2026-03-10'),
  entry('2026-04-brouillon/fr', '2026-04-10', true),
];

describe('slugFromId', () => {
  it('removes the optional date prefix', () => {
    expect(slugFromId('2026-12-bienvenue/fr')).toEqual({ slug: 'bienvenue', lang: 'fr' });
    expect(slugFromId('sans-date/en')).toEqual({ slug: 'sans-date', lang: 'en' });
  });
});

describe('groupPosts', () => {
  it('groups languages under the slug in LANGS order', () => {
    const g = groupPosts(fixtures, { includeDrafts: false });
    expect(Object.keys(g.get('both') ?? {})).toEqual(['fr', 'en']);
  });

  it('drops drafts unless included', () => {
    expect([...groupPosts(fixtures, { includeDrafts: false }).keys()]).not.toContain('brouillon');
    expect([...groupPosts(fixtures, { includeDrafts: true }).keys()]).toContain('brouillon');
  });
});

describe('resolvePost', () => {
  const g = groupPosts(fixtures, { includeDrafts: false });

  it('falls back to the other language', () => {
    expect(resolvePost(g, 'only-en', 'fr')).toMatchObject({
      shownLang: 'en',
      isFallback: true,
      availableLangs: ['en'],
    });
  });

  it('uses the requested language when present', () => {
    expect(resolvePost(g, 'both', 'en')?.isFallback).toBe(false);
    expect(resolvePost(g, 'both', 'en')?.availableLangs).toEqual(['fr', 'en']);
  });

  it('returns undefined for unknown slugs', () => {
    expect(resolvePost(g, 'inexistant', 'fr')).toBeUndefined();
  });
});

describe('listPosts', () => {
  const g = groupPosts(fixtures, { includeDrafts: false });

  it('lists one post per slug, newest first', () => {
    expect(listPosts(g, 'fr').map((p) => p.slug)).toEqual(['plus-recent', 'only-en', 'both']);
  });

  it('uses fallback entries', () => {
    const only = listPosts(g, 'fr').find((p) => p.slug === 'only-en');
    expect(only?.lang).toBe('en');
  });
});
