import type { CollectionEntry } from 'astro:content';
import { describe, expect, it } from 'vitest';
import {
  collectTags,
  fallbackPaths,
  groupPosts,
  listPosts,
  postsWithTag,
  resolvePost,
  slugFromId,
} from '../../src/lib/blog';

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

describe('groupPosts validation', () => {
  it('throws naming both ids when two entries share slug and lang', () => {
    const dup = [entry('2026-01-x/fr', '2026-01-10'), entry('x/fr', '2026-01-11')];
    expect(() => groupPosts(dup, { includeDrafts: false })).toThrow(/2026-01-x\/fr.*x\/fr/);
  });

  it('rejects entries whose language is not supported', () => {
    expect(() => groupPosts([entry('x/de', '2026-01-10')], { includeDrafts: false })).toThrow(
      /x\/de/,
    );
    expect(() => groupPosts([entry('x', '2026-01-10')], { includeDrafts: false })).toThrow(/x/);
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

  it('breaks pubDate ties by slug', () => {
    const tie = groupPosts(
      [entry('b/fr', '2026-01-10'), entry('a/fr', '2026-01-10'), entry('c/fr', '2026-01-10')],
      { includeDrafts: false },
    );
    expect(listPosts(tie, 'fr').map((p) => p.slug)).toEqual(['a', 'b', 'c']);
  });
});

describe('postsWithTag', () => {
  const tagged = (id: string, tags: string[]) => {
    const e = entry(id, '2026-01-10');
    e.data.tags = tags;
    return e;
  };
  const g = groupPosts(
    [tagged('a/fr', ['AWS']), tagged('a/en', ['AWS', 'Terraform']), tagged('b/en', ['CI/CD'])],
    { includeDrafts: false },
  );

  it('matches the shown entry only, case- and accent-insensitively', () => {
    expect(postsWithTag(listPosts(g, 'fr'), 'terraform')).toEqual([]);
    expect(postsWithTag(listPosts(g, 'en'), 'terraform').map((p) => p.slug)).toEqual(['a']);
    expect(postsWithTag(listPosts(g, 'fr'), 'ci-cd').map((p) => p.slug)).toEqual(['b']);
  });
});

describe('collectTags', () => {
  const tagged = (id: string, tags: string[]) => {
    const e = entry(id, '2026-01-10');
    e.data.tags = tags;
    return e;
  };

  it('lists each tag once, grouped by slug, keeping the first spelling', () => {
    const g = groupPosts([tagged('a/fr', ['AWS', 'CI/CD']), tagged('b/fr', ['aws', 'Sécurité'])], {
      includeDrafts: false,
    });
    expect(collectTags(listPosts(g, 'fr'))).toEqual([
      { slug: 'aws', label: 'AWS' },
      { slug: 'ci-cd', label: 'CI/CD' },
      { slug: 'securite', label: 'Sécurité' },
    ]);
  });

  it('skips tags without a usable slug and is empty without posts', () => {
    const g = groupPosts([tagged('a/fr', ['///'])], { includeDrafts: false });
    expect(collectTags(listPosts(g, 'fr'))).toEqual([]);
    expect(collectTags([])).toEqual([]);
  });
});

describe('fallbackPaths', () => {
  it('lists the lang x slug paths served as a fallback, ignoring drafts', () => {
    const g = groupPosts(fixtures, { includeDrafts: false });
    expect(fallbackPaths(g)).toEqual(['/fr/blog/only-en/']);
  });

  it('is empty when every article exists in every language', () => {
    const both = groupPosts([entry('a/fr', '2026-01-01'), entry('a/en', '2026-01-01')], {
      includeDrafts: false,
    });
    expect(fallbackPaths(both)).toEqual([]);
  });
});
