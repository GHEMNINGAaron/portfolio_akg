import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { emptyTagPathsFromDisk, fallbackPathsFromDisk } from '../../src/lib/blog-disk';

const root = mkdtempSync(join(tmpdir(), 'blog-disk-'));
afterAll(() => rmSync(root, { recursive: true, force: true }));

function article(folder: string, lang: string, draft?: string) {
  mkdirSync(join(root, folder), { recursive: true });
  const extra = draft === undefined ? '' : `draft: ${draft}\n`;
  writeFileSync(join(root, folder, `${lang}.md`), `---\ntitle: t\n${extra}---\n\ncorps\n`);
}

describe('fallbackPathsFromDisk', () => {
  it('marks the page of a draft language as a fallback of the published one', () => {
    article('2026-01-x', 'fr', 'true # wip');
    article('2026-01-x', 'en');
    article('2026-01-y', 'fr', 'TRUE');
    article('2026-01-y', 'en', 'false');
    expect(fallbackPathsFromDisk([root])).toEqual(
      expect.arrayContaining(['/fr/blog/x/', '/fr/blog/y/']),
    );
  });

  it('has no fallback for a published pair and ignores draft-only articles', () => {
    const dir = mkdtempSync(join(root, 'case-'));
    mkdirSync(join(dir, 'pair'));
    for (const lang of ['fr', 'en'])
      writeFileSync(join(dir, 'pair', `${lang}.md`), '---\ntitle: t\n---\n');
    mkdirSync(join(dir, 'solo'));
    writeFileSync(join(dir, 'solo', 'fr.md'), '---\ntitle: t\ndraft: true\n---\n');
    expect(fallbackPathsFromDisk([dir])).toEqual([]);
  });
});

describe('emptyTagPathsFromDisk', () => {
  it('lists the tag pages of a language that has no article with that tag', () => {
    const dir = mkdtempSync(join(root, 'tags-'));
    const write = (folder: string, lang: string, front: string) => {
      mkdirSync(join(dir, folder), { recursive: true });
      writeFileSync(join(dir, folder, `${lang}.md`), `---\ntitle: t\n${front}\n---\n`);
    };
    write('a', 'fr', "tags: ['AWS']");
    write('a', 'en', "tags: ['AWS', 'Only EN']");
    write('b', 'fr', "tags: ['Draft']\ndraft: true");
    expect(emptyTagPathsFromDisk([dir])).toEqual(['/fr/blog/tags/only-en/']);
  });
});
