import { DEFAULT_LANG, LANGS, type Lang } from './config';
import { ui, type UiKey } from './ui';

export type { UiKey };

export function isLang(v: string): v is Lang {
  return (LANGS as readonly string[]).includes(v);
}

export function getLangFromUrl(url: URL): Lang {
  const [, first] = url.pathname.split('/');
  return first !== undefined && isLang(first) ? first : DEFAULT_LANG;
}

export function useTranslations(lang: Lang): (key: UiKey) => string {
  return (key) => ui[lang][key];
}

export function getAlternatePath(pathname: string, target: Lang): string {
  const segments = pathname.split('/').filter(Boolean);
  if (segments[0] !== undefined && isLang(segments[0])) segments.shift();
  return `/${[target, ...segments].join('/')}/`;
}

export function localize(value: { fr: string; en: string }, lang: Lang): string {
  return value[lang];
}
