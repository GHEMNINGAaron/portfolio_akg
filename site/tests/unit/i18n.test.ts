import { describe, expect, it } from 'vitest';
import { DEFAULT_LANG, LANGS } from '../../src/i18n/config';
import { ui } from '../../src/i18n/ui';
import {
  getAlternatePath,
  getLangFromUrl,
  isLang,
  localize,
  useTranslations,
} from '../../src/i18n/utils';

describe('config', () => {
  it('exposes fr and en with fr as default', () => {
    expect(LANGS).toEqual(['fr', 'en']);
    expect(DEFAULT_LANG).toBe('fr');
  });
});

describe('isLang', () => {
  it('accepts supported languages only', () => {
    expect(isLang('fr')).toBe(true);
    expect(isLang('en')).toBe(true);
    expect(isLang('de')).toBe(false);
  });
});

describe('getLangFromUrl', () => {
  it('reads the language prefix', () => {
    expect(getLangFromUrl(new URL('https://x.dev/en/blog/a'))).toBe('en');
    expect(getLangFromUrl(new URL('https://x.dev/fr/'))).toBe('fr');
  });
  it('falls back to the default language', () => {
    expect(getLangFromUrl(new URL('https://x.dev/'))).toBe('fr');
    expect(getLangFromUrl(new URL('https://x.dev/de/'))).toBe('fr');
  });
});

describe('getAlternatePath', () => {
  it('swaps the leading language segment', () => {
    expect(getAlternatePath('/fr/blog/mon-article/', 'en')).toBe('/en/blog/mon-article/');
    expect(getAlternatePath('/en/projets/', 'fr')).toBe('/fr/projets/');
  });
  it('always returns a trailing slash', () => {
    expect(getAlternatePath('/fr', 'en')).toBe('/en/');
    expect(getAlternatePath('/fr/blog/a', 'en')).toBe('/en/blog/a/');
  });
  it('adds the prefix when the path has none', () => {
    expect(getAlternatePath('/', 'en')).toBe('/en/');
    expect(getAlternatePath('/projets/', 'en')).toBe('/en/projets/');
  });
  it('replaces only the leading segment', () => {
    expect(getAlternatePath('/fr/en/x/', 'en')).toBe('/en/en/x/');
  });
});

describe('localize', () => {
  it('picks the requested language', () => {
    expect(localize({ fr: 'Bonjour', en: 'Hello' }, 'en')).toBe('Hello');
    expect(localize({ fr: 'Bonjour', en: 'Hello' }, 'fr')).toBe('Bonjour');
  });
});

describe('useTranslations', () => {
  it('returns the string for the language', () => {
    expect(useTranslations('en')('nav.blog')).toBe('Blog');
    expect(useTranslations('fr')('nav.journey')).toBe(ui.fr['nav.journey']);
  });
  it('keeps the {n} template raw', () => {
    expect(useTranslations('en')('blog.readingTime')).toBe('{n} min');
  });
  it('has the same keys in both languages', () => {
    expect(Object.keys(ui.en).sort()).toEqual(Object.keys(ui.fr).sort());
  });
});
