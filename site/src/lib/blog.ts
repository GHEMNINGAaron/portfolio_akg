import type { CollectionEntry } from 'astro:content';
import { LANGS, type Lang } from '../i18n/config';
import { slugifyTag } from './tags';

type BlogEntry = CollectionEntry<'blog'>;
export type BlogGroup = Map<string, Partial<Record<Lang, BlogEntry>>>;
export type PostRef = { slug: string; lang: Lang; entry: BlogEntry };

const DATE_PREFIX = /^\d{4}-\d{2}-/;

export function slugFromId(id: string): { slug: string; lang: Lang } {
  const [folder = '', lang = ''] = id.split('/');
  return { slug: folder.replace(DATE_PREFIX, ''), lang: lang as Lang };
}

const isLang = (value: string): value is Lang => (LANGS as readonly string[]).includes(value);

export function groupPosts(entries: BlogEntry[], opts: { includeDrafts: boolean }): BlogGroup {
  const group: BlogGroup = new Map();
  for (const entry of entries) {
    const { slug, lang } = slugFromId(entry.id);
    if (!isLang(lang)) {
      throw new Error(`Blog entry "${entry.id}" has an unsupported language "${lang}"`);
    }
    if (!opts.includeDrafts && entry.data.draft) continue;
    const versions = group.get(slug) ?? {};
    const existing = versions[lang];
    if (existing) {
      throw new Error(
        `Blog entries "${existing.id}" and "${entry.id}" map to the same slug "${slug}" and language "${lang}"`,
      );
    }
    group.set(slug, { ...versions, [lang]: entry });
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
  return posts.sort(
    (a, b) =>
      b.entry.data.pubDate.getTime() - a.entry.data.pubDate.getTime() ||
      a.slug.localeCompare(b.slug),
  );
}

/** Posts whose shown entry carries the tag (compared by slug), so a card always shows the tag. */
export function postsWithTag(posts: PostRef[], tagSlug: string): PostRef[] {
  return posts.filter((post) => post.entry.data.tags.some((tag) => slugifyTag(tag) === tagSlug));
}

/** Distinct tags of the given posts (grouped by slug, first spelling wins), in order of appearance. */
export function collectTags(posts: PostRef[]): { slug: string; label: string }[] {
  const tags = new Map<string, string>();
  for (const post of posts) {
    for (const label of post.entry.data.tags) {
      const slug = slugifyTag(label);
      if (slug && !tags.has(slug)) tags.set(slug, label);
    }
  }
  return [...tags].map(([slug, label]) => ({ slug, label }));
}

/** Paths of the `lang x slug` pages that show another language's version (fallbacks). */
export function fallbackPaths(group: Map<string, Partial<Record<Lang, unknown>>>): string[] {
  const paths: string[] = [];
  for (const [slug, versions] of group) {
    if (!LANGS.some((l) => versions[l])) continue;
    for (const lang of LANGS) {
      if (!versions[lang]) paths.push(`/${lang}/blog/${slug}/`);
    }
  }
  return paths;
}

export async function getBlogGroup(): Promise<BlogGroup> {
  const { getCollection } = await import('astro:content');
  return groupPosts(await getCollection('blog'), { includeDrafts: import.meta.env.DEV });
}
