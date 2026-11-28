import { parse } from 'yaml';
import { describe, expect, it } from 'vitest';
import { blogSchema } from '../../src/content.config';
import { buildPost } from '../../scripts/lib/new-post';

const date = new Date(2026, 10, 28);

describe('buildPost', () => {
  it('derives the folder from the date and the slugified title', () => {
    expect(buildPost('Mon Premier Déploiement CI/CD', date).folder).toBe(
      '2026-11-mon-premier-deploiement-ci-cd',
    );
  });

  it('rejects a missing title or one that slugifies to nothing', () => {
    expect(() => buildPost('', date)).toThrow(/title/i);
    expect(() => buildPost('  ', date)).toThrow(/title/i);
    expect(() => buildPost('!!!', date)).toThrow(/title/i);
  });

  it('produces frontmatter that validates against the blog schema once draft is off', () => {
    const { fr, en } = buildPost('Test: "quoted" title', date);
    for (const file of [fr, en]) {
      const data = parse(/^---\n([\s\S]*?)\n---/.exec(file)![1]!) as Record<string, unknown>;
      expect(data.draft).toBe(true);
      expect(data.tags).toEqual(['todo']);
      expect(data.title).toBe('Test: "quoted" title');
      expect(blogSchema.safeParse({ ...data, draft: false }).success).toBe(true);
    }
  });
});
