import type { CollectionEntry } from 'astro:content';
import { LANGS, type Lang } from '../i18n/config';

type BlogEntry = CollectionEntry<'blog'>;
export type BlogGroup = Map<string, Partial<Record<Lang, BlogEntry>>>;
export type PostRef = { slug: string; lang: Lang; entry: BlogEntry };

const DATE_PREFIX = /^\d{4}-\d{2}-/;

export function slugFromId(id: string): { slug: string; lang: Lang } {
  const [folder = '', lang = ''] = id.split('/');
  return { slug: folder.replace(DATE_PREFIX, ''), lang: lang as Lang };
}

export function groupPosts(entries: BlogEntry[], opts: { includeDrafts: boolean }): BlogGroup {
  const group: BlogGroup = new Map();
  for (const entry of entries) {
    if (!opts.includeDrafts && entry.data.draft) continue;
    const { slug, lang } = slugFromId(entry.id);
    group.set(slug, { ...group.get(slug), [lang]: entry });
  }
  for (const [slug, versions] of group) {
    group.set(
      slug,
      Object.fromEntries(LANGS.filter((l) => versions[l]).map((l) => [l, versions[l]])),
    );
  }
  return group;
}

export function resolvePost(
  group: BlogGroup,
  slug: string,
  lang: Lang,
): { entry: BlogEntry; shownLang: Lang; isFallback: boolean; availableLangs: Lang[] } | undefined {
  const versions = group.get(slug);
  if (!versions) return undefined;
  const availableLangs = LANGS.filter((l) => versions[l]);
  const shownLang = versions[lang] ? lang : availableLangs[0];
  const entry = shownLang && versions[shownLang];
  if (!shownLang || !entry) return undefined;
  return { entry, shownLang, isFallback: shownLang !== lang, availableLangs };
}

export function listPosts(group: BlogGroup, lang: Lang): PostRef[] {
  const posts: PostRef[] = [];
  for (const slug of group.keys()) {
    const resolved = resolvePost(group, slug, lang);
    if (resolved) posts.push({ slug, lang: resolved.shownLang, entry: resolved.entry });
  }
  return posts.sort((a, b) => b.entry.data.pubDate.getTime() - a.entry.data.pubDate.getTime());
}

export async function getBlogGroup(): Promise<BlogGroup> {
  const { getCollection } = await import('astro:content');
  return groupPosts(await getCollection('blog'), { includeDrafts: import.meta.env.DEV });
}
