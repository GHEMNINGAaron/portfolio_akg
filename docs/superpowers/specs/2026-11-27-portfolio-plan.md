# Portfolio d'Aaron : plan de réalisation

> **Pour les agents qui exécutent ce plan :** SOUS-SKILL REQUIS : superpowers:subagent-driven-development (recommandé) ou superpowers:executing-plans, tâche par tâche. Les étapes utilisent des cases à cocher (`- [ ]`) pour le suivi.

**Objectif :** un portfolio statique bilingue FR/EN (parcours, projets, certifications, blog avec images), publié sur AWS par Terraform et GitHub Actions, où publier un article revient à pousser un fichier Markdown.

**Architecture :** site Astro statique dont tout le contenu vit dans des Content Collections validées par Zod (`site/`). Hébergement S3 privé derrière CloudFront, DNS Route 53, certificat ACM, le tout en Terraform (`infra/`). GitHub Actions vérifie chaque PR et déploie à la fusion via OIDC.

**Stack :** Astro (dernière stable), TypeScript strict, pnpm, Node 24 LTS, Zod (via `astro:content`), Vitest, Playwright, ESLint, Prettier, markdownlint, lychee, Lighthouse CI, Terraform ≥ 1.10, provider AWS ~> 6, tflint, Trivy, GitHub Actions.

**Spec :** [2026-11-27-portfolio-design.md](2026-11-27-portfolio-design.md) (document de conception validé le 27/11/2026, également en ligne : https://claude.ai/artifact/VgyGLtfXDSxHzwCnhFGnzN). Dans le dépôt, les deux fichiers vont dans `docs/superpowers/specs/` et `docs/superpowers/plans/`.

## Prérequis humains (avant la tâche 11, à faire par Aaron)

1. Créer le dépôt public GitHub (`portfolio`) sur le compte GHEMNINGAaron.
2. Avoir un compte AWS et des identifiants administrateur en local (profil CLI).
3. Acheter le domaine chez Porkbun (extension `.dev` recommandée, nom au choix d'Aaron selon disponibilité).
4. Fournir : CV PDF FR et EN, lien(s) Credly, email public, photo (facultatif).

Les tâches 1 à 10 n'ont besoin d'aucun de ces éléments (contenu pré-rempli depuis le CV, domaine en variable).

## Contraintes globales

- Langues : `fr` (défaut) et `en`. Toute page existe sous `/fr/...` et `/en/...`. Aucune URL sans préfixe sauf `/` (redirection).
- Aucun texte d'interface en dur dans les composants : tout passe par `site/src/i18n/ui.ts`.
- Aucun contenu en dur : accroche, expériences, formation, projets, certifications et articles viennent de `site/src/content/`.
- Champs localisés des données courtes : objet `{ fr: string; en: string }`, les deux obligatoires.
- Article : dossier `site/src/content/blog/<slug>/` avec `fr.md` et/ou `en.md` et `images/`. Au moins une langue présente.
- Frontmatter article : `title`, `description`, `pubDate`, `updatedDate?`, `tags`, `cover?`, `coverAlt?` (obligatoire si `cover`), `draft` (défaut `false`).
- Les brouillons (`draft: true`) n'apparaissent jamais dans le build de production, le RSS ni le sitemap.
- Toute image d'article a un texte alternatif non vide ; avertissement CI au-delà de 2 Mo par image source.
- Design system : `design-system/tokens.css` et `maquette/portfolio-ui-kit.html` (validés le 27/11/2026) font foi pour tout le visuel.
- Accroche par défaut : EN « Ship on Friday. Sleep on Friday. » / FR « Livrer le vendredi. Dormir le vendredi. » ; sous-ligne « DevOps & Cloud Engineer · AWS Certified · Terraform, Kubernetes, CI/CD ».
- Aucune date de disponibilité en page d'accueil. Le numéro de téléphone n'est publié nulle part.
- Pas de formulaire, pas de cookie, pas de backend.
- Qualité : Lighthouse ≥ 95 dans les 4 catégories ; page d'accueil < 200 Ko hors images ; WCAG 2.1 AA.
- URL canonique sur le domaine nu (`https://<domaine>`), `www` redirige vers lui.
- Aucune clé AWS dans GitHub : OIDC uniquement. Valeurs personnelles (email du budget, domaine) en variables Terraform / secrets GitHub, jamais commitées.
- Pas de push direct sur `main` : PR + CI verte obligatoires.
- Commits conventionnels (`feat:`, `fix:`, `chore:`, `docs:`, `ci:`, `infra:`).

## Points de vigilance (non couverts par la spec, testés dans les tâches indiquées)

1. **Article publié dans une seule langue** : `/fr/blog/x` d'un article qui n'a que `en.md` doit afficher la version anglaise avec le bandeau, une balise canonique vers `/en/blog/x`, et le bouton de langue doit rester valide. → Tâches 4 et 7.
2. **Langue du navigateur** : `/` avec `Accept-Language: en-US,en;q=0.9` → `/en/` ; en-tête absent ou `de-DE` → `/fr/`. → Tâche 12.
3. **URL inexistante ou sans barre finale** : `/fr/blog/inexistant` renvoie la 404 bilingue avec le code 404 (et non 403 de S3) ; `/fr/blog` et `/fr/blog/` servent la même page. → Tâche 12.
4. **Tags avec accents, majuscules ou barres** (« CI/CD », « Sécurité ») : URL de tag lisible et stable (`ci-cd`, `securite`), regroupement insensible à la casse. → Tâches 4 et 7.
5. **Brouillon ou image sans alt** : un article `draft: true` est absent du build, du RSS et du sitemap ; une image sans alt fait échouer `pnpm check:content`. → Tâches 4, 8 et 9.

---

## Structure des fichiers

```
site/
  astro.config.mjs                 i18n, sitemap, intégrations
  package.json, tsconfig.json, eslint.config.js, .prettierrc, .markdownlint.jsonc
  vitest.config.ts, playwright.config.ts, lighthouserc.json
  src/
    content.config.ts              schémas Zod de toutes les collections
    content/                       contenu (voir spec 5.3)
    i18n/
      config.ts                    LANGS, DEFAULT_LANG, type Lang
      ui.ts                        dictionnaire des textes d'interface
      utils.ts                     getLangFromUrl, t(), getAlternatePath, localize
    lib/
      blog.ts                      récupération et résolution des articles
      tags.ts                      slugifyTag
      reading-time.ts              readingTime
    components/                    Header, LanguageSwitch, Seo, Footer, PostCard, Timeline, FallbackBanner, CopyCode…
    layouts/BaseLayout.astro, PostLayout.astro
    pages/
      index.astro                  page de secours (redirige vers /fr/)
      404.astro
      [lang]/index.astro, parcours.astro, projets.astro, certifications.astro, contact.astro
      [lang]/blog/index.astro, [lang]/blog/[slug].astro, [lang]/blog/tags/[tag].astro
      [lang]/rss.xml.ts
    styles/tokens.css, global.css  jetons du design system (tâche 10)
  scripts/
    new-post.ts                    pnpm new:post
    check-content.ts               pnpm check:content (alt, poids)
  tests/unit/*.test.ts, tests/e2e/*.spec.ts, tests/fixtures/
infra/
  bootstrap/                       état Terraform, OIDC, rôles IAM
  main/                            zone, ACM, S3, CloudFront, fonction, budget
    functions/viewer-request.js
  tests/viewer-request.test.mjs
.github/
  workflows/pr.yml, infra-plan.yml, deploy.yml
  renovate.json, pull_request_template.md
docs/superpowers/specs/, docs/superpowers/plans/
README.md, LICENSE, CONTENT-LICENSE.md, .pre-commit-config.yaml
```

---

### Tâche 1 : Socle du projet et CI minimale

**Fichiers :**
- Créer : `site/package.json`, `site/astro.config.mjs`, `site/tsconfig.json`, `site/eslint.config.js`, `site/.prettierrc`, `site/.markdownlint.jsonc`, `site/vitest.config.ts`, `site/playwright.config.ts`, `.github/workflows/pr.yml`, `.pre-commit-config.yaml`, `.gitignore`, `LICENSE` (MIT), `CONTENT-LICENSE.md` (contenu : tous droits réservés), `.nvmrc` (`24`)
- Test : `site/tests/unit/smoke.test.ts`

**Interfaces :**
- Produit : scripts pnpm `dev`, `build`, `preview`, `lint`, `format:check`, `lint:md`, `check` (`astro check`), `test` (Vitest), `test:e2e` (Playwright sur `preview`, port 4321).

- [ ] **Étape 1 :** créer le projet Astro minimal dans `site/` (template vide, TypeScript `strict`), `"packageManager": "pnpm@<dernière 10.x>"`, `"engines": { "node": ">=24" }`.
- [ ] **Étape 2 :** écrire `smoke.test.ts` : `expect(1 + 1).toBe(2)` (vérifie le câblage Vitest) et un test Playwright `tests/e2e/smoke.spec.ts` : la page `/` répond 200.
- [ ] **Étape 3 :** lancer `pnpm test && pnpm build && pnpm test:e2e`. Attendu : tout PASS.
- [ ] **Étape 4 :** `pr.yml` déclenché sur `pull_request` vers `main` : checkout, `pnpm/action-setup`, `actions/setup-node` (cache pnpm, version depuis `.nvmrc`), `pnpm install --frozen-lockfile`, puis `lint`, `format:check`, `lint:md`, `check`, `test`, `build`, `test:e2e` (navigateurs Playwright installés avec `--with-deps chromium`). `working-directory: site`. Permissions `contents: read`.
- [ ] **Étape 5 :** `.pre-commit-config.yaml` : prettier, markdownlint, `terraform_fmt` (pre-commit-terraform).
- [ ] **Étape 6 :** commit `chore: scaffold Astro site, tooling and PR workflow`.

### Tâche 2 : Noyau i18n

**Fichiers :**
- Créer : `site/src/i18n/config.ts`, `site/src/i18n/ui.ts`, `site/src/i18n/utils.ts`
- Modifier : `site/astro.config.mjs` (bloc `i18n`)
- Test : `site/tests/unit/i18n.test.ts`

**Interfaces :**
- Produit :
  - `config.ts` : `export const LANGS = ['fr', 'en'] as const; export type Lang = typeof LANGS[number]; export const DEFAULT_LANG: Lang = 'fr';`
  - `ui.ts` : `export const ui = { fr: {...}, en: {...} } as const` ; le type de `en` est contraint à `Record<keyof typeof ui.fr, string>` pour qu'une clé manquante échoue à `astro check`.
  - `utils.ts` : `isLang(v: string): v is Lang` ; `getLangFromUrl(url: URL): Lang` ; `useTranslations(lang: Lang): (key: UiKey) => string` ; `getAlternatePath(pathname: string, target: Lang): string` ; `localize(value: { fr: string; en: string }, lang: Lang): string`.
- Config Astro : `i18n: { locales: ['fr','en'], defaultLocale: 'fr', routing: { prefixDefaultLocale: true, redirectToDefaultLocale: false } }`, `trailingSlash: 'ignore'`, `build: { format: 'directory' }`.

- [ ] **Étape 1 : tests qui échouent**

```ts
expect(getLangFromUrl(new URL('https://x.dev/en/blog/a'))).toBe('en');
expect(getLangFromUrl(new URL('https://x.dev/'))).toBe('fr');
expect(getLangFromUrl(new URL('https://x.dev/de/'))).toBe('fr');
expect(getAlternatePath('/fr/blog/mon-article/', 'en')).toBe('/en/blog/mon-article/');
expect(getAlternatePath('/fr', 'en')).toBe('/en/');
expect(getAlternatePath('/en/projets/', 'fr')).toBe('/fr/projets/');
expect(localize({ fr: 'Bonjour', en: 'Hello' }, 'en')).toBe('Hello');
expect(useTranslations('en')('nav.blog')).toBe('Blog');
```

- [ ] **Étape 2 :** `pnpm test -- i18n` → FAIL (modules absents).
- [ ] **Étape 3 :** implémenter. Clés minimales de `ui` : `nav.home`, `nav.journey`, `nav.projects`, `nav.certifications`, `nav.blog`, `nav.contact`, `cta.downloadCv`, `blog.readingTime` (gabarit `{n} min`), `blog.onlyIn` (« Cet article n'est disponible qu'en anglais. » / « This article is only available in French. »), `blog.allTags`, `blog.latest`, `lang.switch`, `notFound.title`, `notFound.back`, `footer.source`. Les slugs de page (`parcours`, `projets`…) sont identiques dans les deux langues (pas d'URL traduites).
- [ ] **Étape 4 :** `pnpm test -- i18n && pnpm check` → PASS.
- [ ] **Étape 5 :** commit `feat(i18n): add locale config, UI dictionary and helpers`.

### Tâche 3 : Schémas de contenu et contenu initial

**Fichiers :**
- Créer : `site/src/content.config.ts`, `site/src/content/profile.yaml`, `site/src/content/experiences/{bwa-solutions,nzhinusoft}.yaml`, `site/src/content/education/{3il,saint-jean}.yaml`, `site/src/content/projects/{logoscope,event-manager,portfolio}.yaml`, `site/src/content/certifications/aws-saa-c03.yaml`, `site/public/cv/.gitkeep`
- Test : `site/tests/unit/schemas.test.ts`, `site/tests/fixtures/`

**Interfaces :**
- Produit (exportés depuis `content.config.ts` pour les tests) : `localized = z.object({ fr: z.string().min(1), en: z.string().min(1) })` ; `profileSchema`, `experienceSchema`, `educationSchema`, `projectSchema`, `certificationSchema`, `blogSchema` ; `collections = { profile, experiences, education, projects, certifications, blog }`.
- Champs :
  - profile : `name`, `tagline: localized`, `subtitle: localized`, `bio: localized`, `skills: { category: localized; items: string[] }[]`, `links: { email, linkedin, github }` (URL), `cv: { fr: string; en: string }` (chemins sous `/cv/`).
  - experience : `company`, `role: localized`, `start: z.coerce.date()`, `end: z.coerce.date().optional()`, `location?`, `summary: localized`, `highlights: z.array(localized)`, `stack: string[]`, `order?: number`.
  - education : `school`, `degree: localized`, `start?`, `end?`.
  - project : `name`, `period: localized`, `role: localized`, `summary: localized`, `highlights: z.array(localized)`, `stack: string[]`, `links: { github?: url; demo?: url }`, `featured: boolean` (défaut `false`), `order?: number`.
  - certification : `name`, `issuer`, `date: z.coerce.date()`, `credlyUrl?: url`, `badge?: image()`.
  - blog : voir Contraintes globales ; `tags: z.array(z.string()).min(1)` ; refine : `cover` ⇒ `coverAlt` non vide.
- Loaders : `glob` pour toutes les collections ; `file()` pour `profile.yaml`. Blog : `glob({ pattern: '**/{fr,en}.md', base: './src/content/blog' })`, id = `<slug>/<lang>`.

- [ ] **Étape 1 : tests qui échouent**, sur les schémas Zod (via `schema.safeParse`) :

```ts
expect(experienceSchema.safeParse(validExperience).success).toBe(true);
expect(experienceSchema.safeParse({ ...validExperience, role: { fr: 'Dev' } }).success).toBe(false); // en manquant
expect(blogSchema.safeParse({ ...validPost, cover: 'x.png', coverAlt: '' }).success).toBe(false);
expect(blogSchema.safeParse({ ...validPost, tags: [] }).success).toBe(false);
expect(blogSchema.parse(validPostWithoutDraft).draft).toBe(false);
```

  (`cover` testé avec un schéma où `image()` est remplacé par `z.string()` : exporter une fabrique `makeBlogSchema(img)`.)
- [ ] **Étape 2 :** `pnpm test -- schemas` → FAIL.
- [ ] **Étape 3 :** implémenter les schémas, puis rédiger le contenu initial FR et EN à partir du CV (expériences BWA Solutions mai 2025 – sept. 2026 et Nzhinusoft mai – déc. 2024 ; projets LogoScope, Event Manager, Portfolio ; certification AWS SAA-C03 juin 2026 ; formations 3IL et Saint Jean Ingénieur). Pas de téléphone. `profile.yaml` porte l'accroche par défaut.
- [ ] **Étape 4 :** `pnpm test -- schemas && pnpm check && pnpm build` → PASS.
- [ ] **Étape 5 :** commit `feat(content): add typed collections and initial content from CV`.

### Tâche 4 : Logique du blog (articles, repli de langue, tags, temps de lecture)

**Fichiers :**
- Créer : `site/src/lib/blog.ts`, `site/src/lib/tags.ts`, `site/src/lib/reading-time.ts`
- Test : `site/tests/unit/blog.test.ts`, `site/tests/unit/tags.test.ts`, `site/tests/unit/reading-time.test.ts`

**Interfaces :**
- Consomme : `Lang`, `LANGS` (tâche 2) ; collection `blog` (tâche 3).
- Produit :
  - `slugFromId(id: string): { slug: string; lang: Lang }` : `'2026-12-bienvenue/fr'` → `{ slug: 'bienvenue', lang: 'fr' }` (préfixe `AAAA-MM-` facultatif retiré).
  - `readingTime(markdown: string): number` : minutes arrondies au supérieur, 200 mots/min, minimum 1, blocs de code exclus.
  - `slugifyTag(tag: string): string` : minuscules, accents retirés (NFD), tout caractère non `[a-z0-9]` → `-`, tirets fusionnés et rognés.
  - `type PostRef = { slug: string; lang: Lang; entry: CollectionEntry<'blog'> }`
  - `groupPosts(entries: CollectionEntry<'blog'>[], opts: { includeDrafts: boolean }): Map<string, Partial<Record<Lang, CollectionEntry<'blog'>>>>` (fonction pure, testable sans Astro).
  - `resolvePost(group, slug: string, lang: Lang): { entry; shownLang: Lang; isFallback: boolean; availableLangs: Lang[] } | undefined` : langue demandée si présente, sinon l'autre.
  - `listPosts(group, lang: Lang): PostRef[]` : un élément par slug, version `lang` si elle existe sinon repli, trié par `pubDate` décroissante.
  - `getBlogGroup(): Promise<…>` : wrapper Astro qui appelle `getCollection('blog')` et `groupPosts` avec `includeDrafts: import.meta.env.DEV`.

- [ ] **Étape 1 : tests qui échouent**

```ts
expect(slugFromId('2026-12-bienvenue/fr')).toEqual({ slug: 'bienvenue', lang: 'fr' });
expect(slugFromId('sans-date/en')).toEqual({ slug: 'sans-date', lang: 'en' });
expect(readingTime('mot '.repeat(401))).toBe(3);
expect(readingTime('')).toBe(1);
expect(slugifyTag('CI/CD')).toBe('ci-cd');
expect(slugifyTag('Sécurité ')).toBe('securite');
expect(slugifyTag('AWS')).toBe(slugifyTag('aws'));
// article "only-en" n'a que en.md
const g = groupPosts(fixtures, { includeDrafts: false });
expect(resolvePost(g, 'only-en', 'fr')).toMatchObject({ shownLang: 'en', isFallback: true, availableLangs: ['en'] });
expect(resolvePost(g, 'both', 'en')?.isFallback).toBe(false);
expect(resolvePost(g, 'inexistant', 'fr')).toBeUndefined();
expect([...groupPosts(fixtures, { includeDrafts: false }).keys()]).not.toContain('brouillon');
expect(listPosts(g, 'fr').map(p => p.slug)).toEqual(['plus-recent', 'only-en', 'both']); // ordre par date
```

- [ ] **Étape 2 :** `pnpm test -- blog tags reading-time` → FAIL.
- [ ] **Étape 3 :** implémenter (les fixtures sont des objets `{ id, data, body }` typés comme `CollectionEntry<'blog'>`).
- [ ] **Étape 4 :** mêmes tests → PASS.
- [ ] **Étape 5 :** commit `feat(blog): add post grouping, language fallback, tags and reading time`.

### Tâche 5 : Mise en page, en-tête, bascule de langue et SEO

**Fichiers :**
- Créer : `site/src/layouts/BaseLayout.astro`, `site/src/components/{Header,Footer,LanguageSwitch,Seo,SkipLink}.astro`, `site/src/styles/global.css`, `site/src/styles/tokens.css` (jetons provisoires neutres), `site/src/pages/index.astro`, `site/public/og-default.png`, `site/public/favicon.svg`, `site/public/robots.txt`
- Test : `site/tests/e2e/layout.spec.ts`

**Interfaces :**
- Consomme : `getLangFromUrl`, `getAlternatePath`, `useTranslations` (tâche 2).
- Produit :
  - `BaseLayout` props : `{ title: string; description: string; lang: Lang; alternates?: Partial<Record<Lang, string>>; canonical?: string; ogImage?: string; ogType?: 'website' | 'article' }`. Par défaut `alternates` = les deux langues via `getAlternatePath`.
  - `Seo` émet `<title>`, meta description, `link rel=canonical` (absolu, à partir de `site` dans `astro.config.mjs` = variable d'env `SITE_URL`), `link rel=alternate hreflang` pour chaque langue + `x-default` → FR, Open Graph et Twitter Card.
  - `LanguageSwitch` props : `{ lang: Lang; alternates: Partial<Record<Lang, string>> }` ; liens `<a hreflang lang>` « FR | EN », langue courante en `aria-current="true"`.
  - `<html lang>` = langue courante ; thème clair/sombre via `prefers-color-scheme`.
  - `pages/index.astro` : page de secours (le vrai routage de `/` est fait par CloudFront, tâche 12) : `<meta http-equiv="refresh" content="0; url=/fr/">` + lien.

- [ ] **Étape 1 : tests e2e qui échouent** (sur une page temporaire `[lang]/index.astro` minimale) :

```ts
await page.goto('/fr/');
await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
await page.getByRole('link', { name: 'EN' }).click();
await expect(page).toHaveURL(/\/en\/$/);
await expect(page.locator('link[rel=alternate][hreflang=fr]')).toHaveAttribute('href', /\/fr\/$/);
await expect(page.locator('link[rel=alternate][hreflang=x-default]')).toHaveCount(1);
await page.keyboard.press('Tab'); // lien d'évitement visible au focus
await expect(page.getByRole('link', { name: /aller au contenu|skip to content/i })).toBeFocused();
```

- [ ] **Étape 2 :** `pnpm build && pnpm test:e2e -- layout` → FAIL.
- [ ] **Étape 3 :** implémenter.
- [ ] **Étape 4 :** mêmes commandes → PASS.
- [ ] **Étape 5 :** commit `feat(layout): add base layout, header, language switch and SEO tags`.

### Tâche 6 : Pages Accueil, Parcours, Projets, Certifications, Contact, 404

**Fichiers :**
- Créer : `site/src/pages/[lang]/{index,parcours,projets,certifications,contact}.astro`, `site/src/pages/404.astro`, `site/src/components/{Hero,SkillList,Timeline,ProjectCard,CertificationCard,ContactLinks}.astro`
- Test : `site/tests/e2e/pages.spec.ts`

**Interfaces :**
- Consomme : `BaseLayout` (tâche 5) ; collections (tâche 3) ; `localize`, `useTranslations` (tâche 2) ; `listPosts`, `getBlogGroup` (tâche 4) pour les derniers articles.
- Produit : chaque page `[lang]` exporte `getStaticPaths() { return LANGS.map(lang => ({ params: { lang } })) }`.
- Accueil : `Hero` (accroche + sous-ligne + bouton CV `profile.cv[lang]`, lien `download`), compétences, 3 derniers articles, projets `featured`. Parcours : expériences triées par `start` décroissante puis formation, rendues par `Timeline` (liste ordonnée sémantique, dates en `<time datetime>`, format via `Intl.DateTimeFormat(lang, { month: 'long', year: 'numeric' })`, « Aujourd'hui / Present » si pas de `end`). Projets : cartes triées par `order`. Certifications : cartes avec lien Credly (`rel="noopener"`). Contact : `mailto:`, LinkedIn, GitHub. 404 : bilingue sur une seule page (les deux textes, liens vers `/fr/` et `/en/`).

- [ ] **Étape 1 : tests e2e qui échouent**

```ts
for (const lang of ['fr', 'en'])
  for (const p of ['', 'parcours/', 'projets/', 'certifications/', 'contact/']) {
    const res = await page.goto(`/${lang}/${p}`);
    expect(res?.status()).toBe(200);
    await expect(page.locator('h1')).toHaveCount(1);
  }
await page.goto('/fr/');
await expect(page.getByText('Livrer le vendredi. Dormir le vendredi.')).toBeVisible();
await expect(page.getByRole('link', { name: /CV/ })).toHaveAttribute('href', /\/cv\/.+\.pdf$/);
await page.goto('/en/parcours/');
await expect(page.getByText('BWA Solutions')).toBeVisible();
await expect(page.locator('body')).not.toContainText('+33'); // pas de téléphone
await page.goto('/fr/');
await expect(page.locator('body')).not.toContainText(/septembre 2026|september 2026/i); // pas de dispo datée
```

- [ ] **Étape 2 :** `pnpm build && pnpm test:e2e -- pages` → FAIL.
- [ ] **Étape 3 :** implémenter.
- [ ] **Étape 4 :** mêmes commandes → PASS.
- [ ] **Étape 5 :** commit `feat(pages): add home, journey, projects, certifications, contact and 404`.

### Tâche 7 : Pages du blog (liste, tags, article, images, repli)

**Fichiers :**
- Créer : `site/src/pages/[lang]/blog/index.astro`, `site/src/pages/[lang]/blog/[slug].astro`, `site/src/pages/[lang]/blog/tags/[tag].astro`, `site/src/layouts/PostLayout.astro`, `site/src/components/{PostCard,TagList,FallbackBanner,CopyCode,ShareLinkedIn}.astro`, `site/src/content/blog/2026-12-bienvenue/{fr.md,en.md,images/architecture.png}`, `site/tests/fixtures/blog/only-en/en.md` (copié dans le contenu en mode test uniquement, voir étape 3)
- Test : `site/tests/e2e/blog.spec.ts`

**Interfaces :**
- Consomme : `getBlogGroup`, `listPosts`, `resolvePost`, `slugifyTag`, `readingTime` (tâche 4) ; `BaseLayout` (tâche 5).
- Produit :
  - `[slug].astro` : `getStaticPaths` génère **toutes** les combinaisons `lang × slug` ; `props` = résultat de `resolvePost`. Si `isFallback` : `FallbackBanner`, `<article lang={shownLang}>`, `canonical` = URL de la langue disponible.
  - `PostLayout` affiche titre, date (`<time>`), `updatedDate` si présent, temps de lecture, tags (liens `/[lang]/blog/tags/<slugifyTag(tag)>/`), couverture via `<Image>` d'`astro:assets`, contenu rendu (`render(entry)`), bouton copier sur chaque `<pre>`, lien de partage LinkedIn (`https://www.linkedin.com/sharing/share-offsite/?url=`).
  - `tags/[tag].astro` : un chemin par tag slugifié présent dans au moins un article (toutes langues), libellé = première forme rencontrée.
  - Les images Markdown relatives (`./images/x.png`) sont optimisées nativement par Astro ; aucune configuration supplémentaire.
  - Coloration Shiki : thèmes `github-light` / `github-dark` en double thème CSS.
- Article d'exemple « Bienvenue / Welcome » : présente le site et son architecture, contient une image avec alt, un bloc de code, 2 tags dont « CI/CD ».

- [ ] **Étape 1 : tests e2e qui échouent**

```ts
await page.goto('/fr/blog/');
await expect(page.getByRole('article')).not.toHaveCount(0);
await page.goto('/fr/blog/bienvenue/'); // slug = dossier 2026-12-bienvenue sans préfixe de date
await expect(page.locator('article img').first()).toHaveAttribute('alt', /.+/);
await expect(page.locator('article img').first()).toHaveAttribute('src', /\.(webp|avif)/);
await page.getByRole('link', { name: 'EN' }).click();
await expect(page).toHaveURL(/\/en\/blog\/bienvenue\/$/);
await page.goto('/fr/blog/tags/ci-cd/');
await expect(page.getByRole('article')).not.toHaveCount(0);
// repli (fixture only-en activée en build de test)
await page.goto('/fr/blog/only-en/');
await expect(page.getByText(/disponible qu'en anglais/)).toBeVisible();
await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', /\/en\/blog\/only-en\/$/);
```

- [ ] **Étape 2 :** `pnpm build && pnpm test:e2e -- blog` → FAIL.
- [ ] **Étape 3 :** implémenter. Le slug vient de `slugFromId` (tâche 4). Les fixtures de test sont injectées par une variable `CONTENT_FIXTURES=1` qui ajoute `tests/fixtures/blog` comme second `base` du loader ; le build de production ne la définit jamais.
- [ ] **Étape 4 :** `pnpm test && pnpm build && pnpm test:e2e -- blog` → PASS.
- [ ] **Étape 5 :** commit `feat(blog): add blog list, tag pages and article page with fallback`.

### Tâche 8 : Flux RSS, sitemap, Open Graph

**Fichiers :**
- Créer : `site/src/pages/[lang]/rss.xml.ts`
- Modifier : `site/astro.config.mjs` (`@astrojs/sitemap` avec `i18n: { defaultLocale: 'fr', locales: { fr: 'fr-FR', en: 'en-US' } }`), `site/public/robots.txt` (lien vers `sitemap-index.xml`)
- Test : `site/tests/e2e/feeds.spec.ts`

**Interfaces :**
- Consomme : `getBlogGroup`, `listPosts` (tâche 4).
- Produit : `/fr/rss.xml` et `/en/rss.xml` via `@astrojs/rss`, uniquement les articles **écrits** dans cette langue (pas les replis), triés par date ; `<link rel="alternate" type="application/rss+xml">` ajouté dans `Seo`.

- [ ] **Étape 1 : tests qui échouent**

```ts
const fr = await (await request.get('/fr/rss.xml')).text();
expect(fr).toContain('<title>Bienvenue');
expect(fr).not.toContain('only-en');
const sm = await (await request.get('/sitemap-0.xml')).text();
expect(sm).toContain('hreflang="en-US"');
expect(sm).not.toContain('brouillon'); // fixture draft
```

- [ ] **Étape 2 :** `pnpm build && pnpm test:e2e -- feeds` → FAIL.
- [ ] **Étape 3 :** implémenter ; exclure du sitemap les pages de repli (filtre sur les chemins `lang × slug` où `isFallback`, liste exportée par `lib/blog.ts` : `fallbackPaths(group): string[]`).
- [ ] **Étape 4 :** → PASS.
- [ ] **Étape 5 :** commit `feat(seo): add per-language RSS feeds and i18n sitemap`.

### Tâche 9 : Outils de rédaction (`new:post`, `check:content`)

**Fichiers :**
- Créer : `site/scripts/new-post.ts`, `site/scripts/check-content.ts`, `site/scripts/lib/content-checks.ts`
- Modifier : `site/package.json` (scripts `new:post`, `check:content`, exécutés avec `tsx`), `.github/workflows/pr.yml` (étape `pnpm check:content` après `check`)
- Test : `site/tests/unit/content-checks.test.ts`

**Interfaces :**
- Produit :
  - `findImagesWithoutAlt(markdown: string): string[]` : retourne les sources des images `![](…)` ou `<img>` sans alt non vide.
  - `findHeavyImages(dir: string, maxBytes = 2 * 1024 * 1024): { file: string; bytes: number }[]`.
  - `check-content.ts` : parcourt `src/content/blog/**/{fr,en}.md` ; code de sortie 1 si une image sans alt ; avertissement (`::warning file=…::` en CI) pour les images lourdes ; code 1 aussi si un dossier d'article n'a ni `fr.md` ni `en.md`.
  - `new-post.ts "<Titre>"` : crée `src/content/blog/<AAAA-MM>-<slug>/` avec `fr.md` et `en.md` (frontmatter prérempli : titre, `pubDate` du jour, `draft: true`, `tags: [todo]`) et `images/.gitkeep` ; refuse d'écraser un dossier existant.

- [ ] **Étape 1 : tests qui échouent**

```ts
expect(findImagesWithoutAlt('![](./a.png) ![ok](./b.png) <img src="c.png">')).toEqual(['./a.png', 'c.png']);
expect(findImagesWithoutAlt('```md\n![](./in-code.png)\n```')).toEqual([]); // ignoré dans les blocs de code
expect(findHeavyImages(fixtureDirWith3MbImage)).toHaveLength(1);
```

- [ ] **Étape 2 :** `pnpm test -- content-checks` → FAIL.
- [ ] **Étape 3 :** implémenter (analyse Markdown avec `remark-parse` + `unist-util-visit`, pas d'expressions régulières sur le texte brut).
- [ ] **Étape 4 :** → PASS ; puis `pnpm new:post "Test"` crée le dossier attendu (supprimer ensuite).
- [ ] **Étape 5 :** commit `feat(tooling): add new:post generator and content checks`.

### Tâche 10 : Intégration du design system « Vendredi soir »

**Référence :** design system et maquettes validés par Elinor le 27/11/2026 : `maquette/portfolio-ui-kit.html` (ouvrable dans un navigateur, pages cliquables desktop/mobile) et `design-system/tokens.css` (jetons à copier tels quels). Direction : 70 % House of Giants, 30 % Aristide Wafo.

**Fichiers :**
- Remplacer : `site/src/styles/tokens.css` par `design-system/tokens.css`
- Modifier : `site/src/styles/global.css`, composants et pages des tâches 5 à 7
- Créer : `site/src/styles/typography.css`, `site/src/components/{DeployStrip,Mascot,CtaBand,About,CommitTrail,StatusPill,CertBadge,CodeBlock}.astro`, `site/src/data/last-deploy.json` (valeur par défaut versionnée), `site/scripts/write-deploy-info.ts`, `site/lighthouserc.json`
- Test : `site/tests/e2e/a11y.spec.ts`, `site/tests/e2e/visual.spec.ts`, `site/tests/unit/deploy-info.test.ts`

**Décisions visuelles (copiées de la maquette, ne pas réinterpréter) :**
- Couleurs : uniquement les variables de `tokens.css` (`--paper`, `--surface`, `--ink`, `--muted`, `--tint`, `--line`, `--pine`, `--pine-ink`, `--deep`, `--deep-ink`, `--signal`, `--signal-ink`, `--ok`, `--fail`). `--signal` (ambre) n'est **jamais** une couleur de texte sur fond sable ; en texte, utiliser `--signal-ink`.
- Thème : suit `prefers-color-scheme` ; `data-theme` sur `<html>` reste possible mais aucun bouton de thème n'est requis.
- Polices auto-hébergées via `@fontsource-variable/anybody`, `@fontsource/instrument-serif` (400 italique), `@fontsource-variable/instrument-sans`, `@fontsource/martian-mono` (400, 500), `font-display: swap`. Aucun appel à Google Fonts.
- Échelle typographique (classes utilitaires dans `typography.css`) : `display-xl` Anybody 900, `font-stretch:118%`, capitales, `letter-spacing:-.035em`, `clamp(38px, 7.2cqi, 104px)` / 0,88 ; `display-l` `clamp(32px, 5.5cqi, 64px)` / 0,9 ; `display-m` 26–38px / 0,92 ; `kicker` Instrument Serif italique 22–30px / 1, couleur `--signal-ink` ; `title` Instrument Sans 600 21–28px / 1,25 ; `lead` 400 20–24px / 1,6 ; `body` 17–18px / 1,7, 68ch max ; `label` Martian Mono 11px capitales +0,08em ; `code` Martian Mono 12,5–13px / 1,75.
- Espacements base 4 (`--s-1` 4px … `--s-10` 128px) ; rayons `--r-0` 0 (cartes, blocs), `--r-1` 2px (tags), `--r-2` 6px (code, images), `--r-pill` (statuts). Angles droits ; seule ombre : décalée, dure, ambre (`4px 4px 0 var(--signal)`) au survol des boutons et cartes.
- Grille : conteneur 1200px max, 12 colonnes, gouttière 24px, marges 16px (mobile) à 56px ; sections espacées de 96px (64px mobile) ; points de rupture 560px et 860px (requêtes de conteneur, comme la maquette).
- Animations : peinture du mot surligné de l'accroche (0,9s), « Z » de la mascotte, trace de commits au scroll, survols. Toutes désactivées sous `prefers-reduced-motion: reduce`.

**Composants (classe CSS de la maquette → composant Astro) :**

| Maquette | Composant | Notes |
|---|---|---|
| `.site-nav`, `.site-logo`, `.site-links`, `.site-cta` | `Header` | logo `agk_` en bloc plein `--ink` avec curseur ambre clignotant, liens dans une boîte `--tint`, bouton « Me contacter », menu mobile sous 560px |
| `.s-lang` | `LanguageSwitch` | FR \| EN, `aria-current` |
| `.hero` + `.mascot` | `Hero` + `Mascot` | lune qui dort (SVG inline de la maquette), accroche avec `.s-mark` sur « Dormir / Sleep », pastille « ✓ prod : tout va bien » |
| `.s-pipe.strip` | `DeployStrip` | « dernier déploiement de ce site » : 5 étapes, durées, SHA, Lighthouse ; données lues dans `src/data/last-deploy.json` |
| `.s-btn` (primary, secondary, ghost) | `Button` | `<a>` ou `<button>` |
| `.s-tag`, `.s-status` | `Tag`, `StatusPill` | statuts `ok`, `run`, `fail` |
| `.s-card`, `.s-card.dark` + `.shot` | `ProjectCard` | variante sombre sur section `.sec.pine`, extrait de terminal facultatif (`terminal` dans le YAML du projet) |
| `.stack` | `SkillList` | 5 colonnes : cloud, infra as code, conteneurs, ci/cd, dev |
| `.about` | `About` | photo 4:3 (placeholder tant qu'Aaron n'en fournit pas) + texte |
| `.trail` | `CommitTrail` | décoratif, `aria-hidden` |
| `.s-post` | `PostCard` | date, titre, résumé, tags, temps de lecture |
| `.s-log` (`.now`, `.edu`) | `Timeline` | style « git log » ; expérience en cours = point ambre, formation = cercle pointillé |
| `.s-cert` (+ `.empty`) | `CertBadge` | hexagone mousse ; emplacement vide « prochaine certification » facultatif |
| `.s-code` | `CodeBlock` / style Shiki | en-tête nom de fichier + bouton copier (seul JS client du site) |
| `.s-banner` | `FallbackBanner` | bordure ambre |
| `.cta-band` | `CtaBand` | « Un poste DevOps à pourvoir ? Parlons-en » + CV |
| `.page-head`, `.log-wrap`, `.article`, `.contact`, `.e404` | pages | mises en page des pages Parcours, Article (sommaire latéral collant), Contact, 404 (chiffres en contour) |

**Interfaces :**
- `writeDeployInfo(input: { sha: string; durationsSec: Record<'lint'|'tests'|'build'|'plan'|'deploy', number>; lighthouse?: number; deployedAt: string }): string` dans `site/scripts/write-deploy-info.ts` : renvoie le JSON écrit dans `src/data/last-deploy.json`. Appelé par `deploy.yml` (tâche 13) avant le build, à partir des durées des jobs précédents ; en local, la valeur par défaut versionnée est utilisée.
- Schéma du JSON : `{ sha: string (7 car.), totalSec: number, lighthouse: number | null, deployedAt: string (ISO), steps: { id: string; label: { fr: string; en: string }; sec: number }[] }`.

- [ ] **Étape 1 : tests qui échouent**
  - `deploy-info.test.ts` : `writeDeployInfo({ sha: 'a3f9c1e8d2', durationsSec: { lint: 14, tests: 48, build: 22, plan: 9, deploy: 17 }, deployedAt: '2026-12-05T17:04:00Z' })` → JSON où `sha === 'a3f9c1e'`, `totalSec === 110`, `steps.length === 5`, `lighthouse === null`.
  - `a11y.spec.ts` : `@axe-core/playwright` sans violation `serious`/`critical` sur `/fr/`, `/en/parcours/`, `/fr/projets/`, `/fr/blog/bienvenue/`, `/fr/contact/`, en clair **et** en sombre (`page.emulateMedia({ colorScheme: 'dark' })`).
  - `visual.spec.ts` : `/fr/` en 1280×800 et 390×844 : le `h1` utilise `Anybody` (`getComputedStyle(h1).fontFamily` contient `Anybody`) ; aucun débordement horizontal (`document.documentElement.scrollWidth <= innerWidth`) ; avec `reducedMotion: 'reduce'`, aucune animation en cours (`document.getAnimations().length === 0`).
  - `lighthouserc.json` : `categories:performance|accessibility|best-practices|seo` ≥ 0.95, `resource-summary:total:size` ≤ 204800 hors images, sur `/fr/` et `/fr/blog/bienvenue/`.
- [ ] **Étape 2 :** lancer → échecs attendus (jetons provisoires, composants absents).
- [ ] **Étape 3 :** copier `tokens.css`, installer les polices, construire les composants en reprenant le HTML/CSS de la maquette (CSS scopé dans chaque `.astro`, variables uniquement).
- [ ] **Étape 4 :** `pnpm test -- deploy-info && pnpm build && pnpm test:e2e -- a11y visual && pnpm dlx @lhci/cli autorun` → PASS. Comparer à l'œil chaque page à la maquette ouverte côte à côte. Ajouter Lighthouse CI et lychee (`lycheeverse/lychee-action` sur `dist/`, liens externes en avertissement) dans `pr.yml`.
- [ ] **Étape 5 :** commit `feat(ui): integrate "Vendredi soir" design system`.

### Tâche 11 : Terraform, amorçage (état, OIDC, rôles)

**Fichiers :**
- Créer : `infra/bootstrap/{versions.tf,variables.tf,main.tf,outputs.tf,README.md}`, `infra/.tflint.hcl`
- Test : validation statique (pas de tests unitaires Terraform)

**Interfaces :**
- Variables : `aws_region` (défaut `eu-west-3`), `github_repository` (`GHEMNINGAaron/portfolio`), `create_oidc_provider` (bool, défaut `true`), `state_bucket_name`, `site_bucket_name`, `domain_name`.
- Ressources : bucket d'état (versionné, chiffré SSE-S3, accès public bloqué, politique TLS obligatoire) ; fournisseur OIDC `token.actions.githubusercontent.com` (ou `data` si `create_oidc_provider = false`) ; rôle `portfolio-deploy` (condition `sub` = `repo:<repo>:ref:refs/heads/main` et `repo:<repo>:environment:production`) limité à `s3:ListBucket`, `s3:PutObject`, `s3:DeleteObject` sur le bucket du site et `cloudfront:CreateInvalidation` sur la distribution (ARN par motif de compte) ; rôle `portfolio-terraform-plan` (lecture seule, `sub` = `repo:<repo>:pull_request`) ; rôle `portfolio-terraform-apply` (`sub` = environnement `production`) avec les droits nécessaires à `infra/main` (S3, CloudFront, ACM, Route 53, Budgets, IAM limité au préfixe `portfolio-*`).
- Outputs : `state_bucket`, `deploy_role_arn`, `plan_role_arn`, `apply_role_arn`.
- État du bootstrap : local (le README explique pourquoi et comment le migrer dans le bucket ensuite avec `terraform init -migrate-state`).

- [ ] **Étape 1 :** écrire les fichiers.
- [ ] **Étape 2 :** `terraform -chdir=infra/bootstrap init -backend=false && terraform -chdir=infra/bootstrap validate && terraform fmt -check -recursive infra && tflint --chdir=infra/bootstrap && trivy config infra/bootstrap` → aucune erreur, aucun constat `HIGH`/`CRITICAL`.
- [ ] **Étape 3 :** README du bootstrap : commande unique `terraform apply` avec le profil admin d'Aaron, et où recopier les outputs (variables du dépôt GitHub `AWS_DEPLOY_ROLE_ARN`, `AWS_PLAN_ROLE_ARN`, `AWS_APPLY_ROLE_ARN`).
- [ ] **Étape 4 :** commit `infra: add bootstrap module for state, GitHub OIDC and IAM roles`.

### Tâche 12 : Terraform, hébergement (DNS, certificat, S3, CloudFront, budget)

**Fichiers :**
- Créer : `infra/main/{versions.tf,backend.tf,variables.tf,dns.tf,certificate.tf,storage.tf,cdn.tf,budget.tf,outputs.tf}`, `infra/main/functions/viewer-request.js`, `infra/tests/viewer-request.test.mjs`
- Test : `infra/tests/viewer-request.test.mjs` (exécuté par `node --test`)

**Interfaces :**
- Consomme : bucket d'état (tâche 11) via `backend "s3" { use_lockfile = true }`.
- Variables : `domain_name`, `budget_email` (sensible, fournie par secret), `budget_limit_usd` (défaut `5`), `aws_region`.
- Ressources : zone Route 53 ; ACM dans `us-east-1` (alias de provider) pour `domain_name` et `www.domain_name`, validation DNS ; bucket du site privé, versionné, règle de cycle de vie supprimant les versions non courantes après 30 jours ; OAC + politique de bucket limitée à la distribution ; CloudFront (`http2and3`, compression, `PriceClass_100`, alias apex + www, certificat ACM, `default_root_object` non utilisé) ; politique d'en-têtes de réponse (HSTS 2 ans `includeSubDomains; preload`, `X-Content-Type-Options`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`, CSP `default-src 'self'` + domaines de l'outil d'audience) ; deux comportements de cache : `/_astro/*` (TTL 1 an) et défaut (TTL court, respecte `Cache-Control`) ; `custom_error_response` 403 et 404 → `/404.html` avec code 404 ; enregistrements A/AAAA alias apex et www ; budget mensuel avec notification à 80 % et 100 %.
- Outputs : `name_servers` (à coller chez Porkbun), `distribution_id`, `site_bucket`.
- `viewer-request.js` (runtime `cloudfront-js-2.0`) exporte `handler(event)` ; logique :
  1. Hôte `www.` → 301 vers le domaine nu, même chemin.
  2. Chemin `/` → 302 vers `/en/` si la première langue de `accept-language` commence par `en`, sinon `/fr/`. En-tête `vary: accept-language`.
  3. Chemin se terminant par `/` → ajouter `index.html` ; chemin sans extension → 301 vers chemin + `/`.

- [ ] **Étape 1 : tests qui échouent** (le fichier se termine par `if (typeof module !== 'undefined') module.exports = { handler };` pour être chargeable par Node) :

```js
const ev = (uri, headers = {}) => ({ request: { uri, headers, querystring: {} } });
assert.equal(handler(ev('/', { 'accept-language': { value: 'en-US,en;q=0.9' }, host: { value: 'x.dev' } })).headers.location.value, '/en/');
assert.equal(handler(ev('/', { host: { value: 'x.dev' } })).headers.location.value, '/fr/');
assert.equal(handler(ev('/', { 'accept-language': { value: 'de-DE' }, host: { value: 'x.dev' } })).headers.location.value, '/fr/');
assert.equal(handler(ev('/fr/blog/', { host: { value: 'x.dev' } })).uri, '/fr/blog/index.html');
assert.equal(handler(ev('/fr/blog', { host: { value: 'x.dev' } })).statusCode, 301);
assert.equal(handler(ev('/_astro/a.css', { host: { value: 'x.dev' } })).uri, '/_astro/a.css');
assert.equal(handler(ev('/fr/', { host: { value: 'www.x.dev' } })).headers.location.value, 'https://x.dev/fr/');
```

- [ ] **Étape 2 :** `node --test infra/tests` → FAIL.
- [ ] **Étape 3 :** implémenter la fonction puis les fichiers Terraform.
- [ ] **Étape 4 :** `node --test infra/tests` → PASS ; `terraform -chdir=infra/main init -backend=false && terraform -chdir=infra/main validate && tflint --chdir=infra/main && trivy config infra/main` → aucune erreur, aucun constat `HIGH`/`CRITICAL` non justifié (exceptions documentées en commentaire `#trivy:ignore` avec raison, ex. journalisation CloudFront désactivée pour le coût).
- [ ] **Étape 5 :** commit `infra: add hosting stack (Route 53, ACM, S3, CloudFront, budget)`.

### Tâche 13 : Pipelines de déploiement et maintenance des dépendances

**Fichiers :**
- Créer : `.github/workflows/infra-plan.yml`, `.github/workflows/deploy.yml`, `.github/renovate.json`, `.github/pull_request_template.md`, `site/scripts/deploy-sync.sh`
- Modifier : `.github/workflows/pr.yml` (job `infra-tests` : `node --test infra/tests`)

**Interfaces :**
- Consomme : variables de dépôt `AWS_DEPLOY_ROLE_ARN`, `AWS_PLAN_ROLE_ARN`, `AWS_APPLY_ROLE_ARN`, `SITE_BUCKET`, `DISTRIBUTION_ID`, `SITE_URL`, `DOMAIN_NAME` ; secret `BUDGET_EMAIL`.
- `infra-plan.yml` : sur PR touchant `infra/**` : `aws-actions/configure-aws-credentials` (OIDC, rôle plan), `fmt -check`, `validate`, `tflint`, `trivy config`, `terraform plan -no-color`, résultat publié en commentaire de PR (mise à jour du même commentaire). Permissions `id-token: write`, `contents: read`, `pull-requests: write`.
- `deploy.yml` : sur `push` vers `main`, `concurrency: deploy` (pas d'annulation). Job `infra` (si `infra/**` modifié, via `dorny/paths-filter`) dans l'environnement GitHub `production` (approbation requise) → `terraform apply -auto-approve` du plan généré dans le même job. Job `site` (après `infra`, toujours exécuté) : `pnpm tsx scripts/write-deploy-info.ts` (SHA du commit, durées des jobs du workflow `pr` de la PR fusionnée lues via `gh run view --json jobs`, à défaut durées du job courant), build, puis `deploy-sync.sh`.
- `deploy-sync.sh <dist> <bucket> <distribution_id>` : 1) `aws s3 sync <dist>/_astro s3://…/_astro --cache-control "public,max-age=31536000,immutable"` ; 2) `aws s3 sync <dist> s3://… --delete --exclude "_astro/*" --cache-control "public,max-age=0,must-revalidate"` ; 3) `aws cloudfront create-invalidation --paths "/*"` sauf `/_astro/*` (chemins HTML : `"/" "/fr/*" "/en/*" "/404.html" "/*.xml"`). `set -euo pipefail`.
- Test de fumée final : `curl -fsS -o /dev/null -w '%{http_code}'` sur `/fr/`, `/en/`, `/fr/blog/`, `/fr/rss.xml` → `200` ; `/fr/inexistant/` → `404`.
- `renovate.json` : `config:recommended`, regroupement hebdomadaire des mises à jour non majeures, `automerge` des patchs de devDependencies quand la CI est verte, Terraform providers et actions GitHub inclus, actions épinglées par SHA (`helpers:pinGitHubActionDigests`).
- Protection de `main` (documentée dans le README, appliquée à la main par Aaron ou via `gh api`) : PR obligatoire, checks `pr` requis, pas de force push.

- [ ] **Étape 1 :** écrire les workflows et le script.
- [ ] **Étape 2 :** `actionlint` et `shellcheck site/scripts/deploy-sync.sh` → aucune erreur.
- [ ] **Étape 3 :** ouvrir une PR de test touchant `infra/` sur le dépôt réel une fois les prérequis humains faits : le commentaire de plan apparaît. Fusionner : le job `infra` attend l'approbation, puis le site est en ligne et le test de fumée passe.
- [ ] **Étape 4 :** commit `ci: add infra plan, deploy pipeline and Renovate`.

### Tâche 14 : Documentation, mesure d'audience et mise en ligne

**Fichiers :**
- Créer : `README.md`, `docs/PUBLISHING.md`, `docs/OPERATIONS.md`
- Modifier : `site/src/layouts/BaseLayout.astro` (script d'audience), `infra/main/cdn.tf` (CSP si domaine d'audience)
- Test : `site/tests/e2e/analytics.spec.ts`

**Interfaces :**
- Mesure d'audience : outil sans cookie choisi par le builder (Umami Cloud gratuit ou GoatCounter recommandés) ; identifiant lu dans `PUBLIC_ANALYTICS_ID` ; script chargé en `defer` uniquement si la variable est définie, jamais en `dev`.
- `README.md` : présentation du projet (vitrine de l'architecture, schéma de la spec 6.2), démarrage local, structure, lien vers `docs/PUBLISHING.md`.
- `docs/PUBLISHING.md` : publier un article en 5 étapes (spec section 7), traduire un article existant, ajouter une expérience, un projet ou une certification, changer l'accroche, remplacer les CV PDF.
- `docs/OPERATIONS.md` : amorçage AWS, délégation DNS Porkbun → Route 53 (coller les 4 `name_servers`), revenir à une version précédente (versionnement S3 ou `git revert` + déploiement), renouvellement du domaine, alerte budget.

- [ ] **Étape 1 : test qui échoue** : sans `PUBLIC_ANALYTICS_ID`, aucune balise `<script>` d'audience dans `/fr/` ; avec la variable au build, une seule, attribut `defer`.
- [ ] **Étape 2 :** → FAIL ; implémenter ; → PASS.
- [ ] **Étape 3 :** rédiger les trois documents.
- [ ] **Étape 4 : vérification de mise en ligne**, sur le site en production : `https://<domaine>/` redirige selon la langue ; `https://www.<domaine>/fr/` → 301 vers le domaine nu ; certificat valide ; Lighthouse ≥ 95 sur `/fr/` en production ; aperçu LinkedIn correct (Post Inspector) ; flux RSS valide (validateur W3C) ; Aaron publie un vrai article en suivant uniquement `docs/PUBLISHING.md`.
- [ ] **Étape 5 :** commit `docs: add README, publishing and operations guides; add analytics`.

---

## Ordre et parallélisme

1 → 2 → 3 → 4 → 5 → 6 → 7 → 8 → 9 sont séquentielles (chaque tâche consomme les interfaces de la précédente).
11 → 12 peuvent avancer en parallèle de 2 à 9 (elles ne touchent pas `site/`).
10 peut démarrer dès la tâche 7 terminée (design system validé). 13 attend 9, 12 et les prérequis humains. 14 vient en dernier.

Jalons : **site complet en local** après la tâche 9 ; **site au design final** après la tâche 10 ; **en ligne** après la tâche 13 ; **prêt à être annoncé** après la tâche 14 et la relecture du contenu par Aaron.
