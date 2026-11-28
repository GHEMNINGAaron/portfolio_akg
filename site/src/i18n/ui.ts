const fr = {
  'nav.home': 'Accueil',
  'nav.journey': 'Parcours',
  'nav.projects': 'Projets',
  'nav.certifications': 'Certifications',
  'nav.blog': 'Blog',
  'nav.contact': 'Contact',
  'cta.downloadCv': 'Télécharger le CV',
  'blog.readingTime': '{n} min',
  'blog.onlyIn': "Cet article n'est disponible qu'en anglais.",
  'blog.allTags': 'Tous les tags',
  'blog.latest': 'Derniers articles',
  'lang.switch': 'Changer de langue',
  'notFound.title': 'Page introuvable',
  'notFound.back': "Retour à l'accueil",
  'footer.source': 'Code source',
} as const;

export type UiKey = keyof typeof fr;

const en: Record<UiKey, string> = {
  'nav.home': 'Home',
  'nav.journey': 'Journey',
  'nav.projects': 'Projects',
  'nav.certifications': 'Certifications',
  'nav.blog': 'Blog',
  'nav.contact': 'Contact',
  'cta.downloadCv': 'Download CV',
  'blog.readingTime': '{n} min',
  'blog.onlyIn': 'This article is only available in French.',
  'blog.allTags': 'All tags',
  'blog.latest': 'Latest posts',
  'lang.switch': 'Switch language',
  'notFound.title': 'Page not found',
  'notFound.back': 'Back to home',
  'footer.source': 'Source code',
};

export const ui = { fr, en } as const;
