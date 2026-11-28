import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';
import { LANGS, type Lang } from '../i18n/config';
import { fallbackPaths, slugFromId } from './blog';
import { slugifyTag } from './tags';

function readFrontmatter(file: string): Record<string, unknown> {
  const frontmatter = /^---\r?\n([\s\S]*?)\r?\n---/.exec(readFileSync(file, 'utf8'))?.[1] ?? '';
  const data: unknown = parse(frontmatter);
  return typeof data === 'object' && data !== null ? (data as Record<string, unknown>) : {};
}

/** Published article files on disk, with the language and slug derived from the folder layout. */
function publishedArticles(dirs: string[]): { file: string; slug: string; lang: Lang }[] {
  const found: { file: string; slug: string; lang: Lang }[] = [];
  for (const dir of dirs.filter((d) => existsSync(d))) {
    for (const folder of readdirSync(dir, { withFileTypes: true })) {
      if (!folder.isDirectory()) continue;
      for (const lang of LANGS) {
        const file = join(dir, folder.name, `${lang}.md`);
        if (!existsSync(file) || readFrontmatter(file).draft === true) continue;
        found.push({ file, lang, slug: slugFromId(`${folder.name}/${lang}`).slug });
      }
    }
  }
  return found;
}

/**
 * Fallback page paths computed from the content folders on disk. The sitemap integration is
 * configured before `astro:content` exists, so it cannot use the collection; the slug rule is the
 * same `slugFromId` as the blog pages. Drafts are skipped like the collection does in a build.
 */
export function fallbackPathsFromDisk(dirs: string[]): string[] {
  const group = new Map<string, Partial<Record<Lang, true>>>();
  for (const { slug, lang } of publishedArticles(dirs)) {
    group.set(slug, { ...group.get(slug), [lang]: true });
  }
  return fallbackPaths(group);
}

/**
 * Tag pages that list no article: the tag exists only in the other language. They stay reachable
 * from the tag chips but are `noindex`, so they are kept out of the sitemap too.
 */
export function emptyTagPathsFromDisk(dirs: string[]): string[] {
  const used = new Map<Lang, Set<string>>(LANGS.map((lang) => [lang, new Set<string>()]));
  for (const { file, lang } of publishedArticles(dirs)) {
    const tags = readFrontmatter(file).tags;
    for (const tag of Array.isArray(tags) ? tags : []) {
      const tagSlug = typeof tag === 'string' ? slugifyTag(tag) : '';
      if (tagSlug) used.get(lang)?.add(tagSlug);
    }
  }
  const all = new Set([...used.values()].flatMap((slugs) => [...slugs]));
  return LANGS.flatMap((lang) =>
    [...all].filter((tag) => !used.get(lang)?.has(tag)).map((tag) => `/${lang}/blog/tags/${tag}/`),
  );
}
