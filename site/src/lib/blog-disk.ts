import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';
import { LANGS, type Lang } from '../i18n/config';
import { fallbackPaths, slugFromId } from './blog';

function isPublished(file: string): boolean {
  const frontmatter = /^---\r?\n([\s\S]*?)\r?\n---/.exec(readFileSync(file, 'utf8'))?.[1] ?? '';
  const data: unknown = parse(frontmatter);
  return !(typeof data === 'object' && data !== null && 'draft' in data && data.draft === true);
}

/**
 * Fallback page paths computed from the content folders on disk. The sitemap integration is
 * configured before `astro:content` exists, so it cannot use the collection; the slug rule is the
 * same `slugFromId` as the blog pages. Drafts are skipped like the collection does in a build.
 */
export function fallbackPathsFromDisk(dirs: string[]): string[] {
  const group = new Map<string, Partial<Record<Lang, true>>>();
  for (const dir of dirs.filter((d) => existsSync(d))) {
    for (const folder of readdirSync(dir, { withFileTypes: true })) {
      if (!folder.isDirectory()) continue;
      for (const lang of LANGS) {
        const file = join(dir, folder.name, `${lang}.md`);
        if (!existsSync(file) || !isPublished(file)) continue;
        const { slug } = slugFromId(`${folder.name}/${lang}`);
        group.set(slug, { ...group.get(slug), [lang]: true });
      }
    }
  }
  return fallbackPaths(group);
}
