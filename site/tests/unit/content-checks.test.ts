import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  findFoldersWithoutArticle,
  findHeavyImages,
  findImagesWithoutAlt,
} from '../../scripts/lib/content-checks';

describe('findImagesWithoutAlt', () => {
  it('reports Markdown and HTML images without a non-empty alt', () => {
    expect(findImagesWithoutAlt('![](./a.png) ![ok](./b.png) <img src="c.png">')).toEqual([
      './a.png',
      'c.png',
    ]);
  });

  it('ignores images inside code blocks and inline code', () => {
    expect(findImagesWithoutAlt('```md\n![](./in-code.png)\n```')).toEqual([]);
    expect(findImagesWithoutAlt('Use `![](./inline.png)` here')).toEqual([]);
  });

  it('treats blank and missing HTML alt as missing, accepts a real one', () => {
    const html = '<img src="a.png" alt=""> <img src="b.png" alt="  "> <img src="c.png" alt="ok">';
    expect(findImagesWithoutAlt(html)).toEqual(['a.png', 'b.png']);
    expect(findImagesWithoutAlt("<p><img alt='x' src='d.png'></p>")).toEqual([]);
  });

  it('handles unquoted values, self-closing tags, uppercase ALT and bare alt', () => {
    expect(findImagesWithoutAlt('<img src=a.png alt=ok>')).toEqual([]);
    expect(findImagesWithoutAlt('<img src="a.png"/>')).toEqual(['a.png']);
    expect(findImagesWithoutAlt('<img src="a.png" ALT="ok" />')).toEqual([]);
    expect(findImagesWithoutAlt('<img src="a.png" alt>')).toEqual(['a.png']);
  });

  it('checks reference-style images and reports the definition URL', () => {
    const md = '![][logo] ![ ][logo] ![ok][logo]\n\n[logo]: ./logo.png\n';
    expect(findImagesWithoutAlt(md)).toEqual(['./logo.png', './logo.png']);
  });

  it('treats whitespace-only Markdown alt as missing', () => {
    expect(findImagesWithoutAlt('![ ](./a.png)')).toEqual(['./a.png']);
  });
});

describe('filesystem checks', () => {
  let root: string;
  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), 'content-checks-'));
  });
  afterEach(() => rmSync(root, { recursive: true, force: true }));

  it('finds images over the limit, recursively, and ignores small and non-image files', () => {
    mkdirSync(join(root, 'a', 'images'), { recursive: true });
    writeFileSync(join(root, 'a', 'images', 'big.png'), Buffer.alloc(3 * 1024 * 1024));
    writeFileSync(join(root, 'a', 'images', 'small.png'), Buffer.alloc(10));
    writeFileSync(join(root, 'a', 'notes.txt'), Buffer.alloc(3 * 1024 * 1024));
    const heavy = findHeavyImages(root);
    expect(heavy).toHaveLength(1);
    expect(heavy[0]).toMatchObject({ bytes: 3 * 1024 * 1024 });
    expect(heavy[0]?.file.endsWith('big.png')).toBe(true);
  });

  it('lists article folders that have neither fr.md nor en.md', () => {
    mkdirSync(join(root, 'ok'));
    writeFileSync(join(root, 'ok', 'en.md'), '');
    mkdirSync(join(root, 'empty'));
    writeFileSync(join(root, 'empty', 'readme.md'), '');
    expect(findFoldersWithoutArticle(root)).toEqual([join(root, 'empty')]);
  });
});
