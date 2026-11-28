import rss from '@astrojs/rss';
import type { APIRoute, GetStaticPaths } from 'astro';
import { LANGS, type Lang } from '../../i18n/config';
import { useTranslations } from '../../i18n/utils';
import { getBlogGroup, listPosts } from '../../lib/blog';

export const getStaticPaths = (() =>
  LANGS.map((lang) => ({ params: { lang } }))) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ params, site }) => {
  const lang = params.lang as Lang;
  const t = useTranslations(lang);
  // Only articles written in this language: fallbacks would duplicate the other feed.
  const posts = listPosts(await getBlogGroup(), lang).filter((post) => post.lang === lang);
  return rss({
    title: t('site.name'),
    description: t('blog.description'),
    site: site ?? '',
    customData: `<language>${lang}</language>`,
    items: posts.map(({ slug, entry }) => ({
      title: entry.data.title,
      description: entry.data.description,
      pubDate: entry.data.pubDate,
      link: `/${lang}/blog/${slug}/`,
    })),
  });
};
