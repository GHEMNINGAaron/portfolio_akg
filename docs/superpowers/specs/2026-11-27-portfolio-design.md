# Portfolio d'Aaron — document de conception

Date : 27/11/2026 · Statut : Validé par Aaron

## 1. Intention

Aaron Ghemning Kom est DevOps / Software Engineer (≈2 ans d'expérience, certifié AWS Solutions Architect Associate) et cherche un CDI DevOps. Le portfolio présente son parcours, ses expériences, ses projets, ses certifications et des articles de blog qu'il écrira au fil du temps.

Deux publics : les recruteurs et managers techniques (qui doivent comprendre son profil en moins d'une minute) et les lecteurs de ses articles. Le site est aussi une preuve de compétence : son code et son infrastructure sont publics et montrent ce qu'Aaron sait faire (Infrastructure as Code, CI/CD, AWS).

Priorité absolue : un site simple à utiliser et à maintenir, surtout pour publier un article.

## 2. Objectifs, non-objectifs, anti-objectifs

**Objectifs**
- Publier un article = créer un dossier, écrire un fichier Markdown (une version par langue), ajouter des images, pousser sur GitHub. Le site est à jour en quelques minutes sans autre action.
- Site entièrement bilingue FR/EN, avec un bouton qui bascule la page courante (articles compris) vers l'autre langue.
- Tout le contenu (accroche, expériences, projets, certifications, formation, articles) vit dans des fichiers, jamais en dur dans le code.
- Infrastructure AWS décrite en Terraform, déployée par GitHub Actions, code public sur le GitHub d'Aaron.
- Rapide, accessible (WCAG 2.1 AA), bien référencé (SEO, partage LinkedIn).
- Coût d'hébergement de l'ordre de 1 à 3 € par mois, hors nom de domaine.

**Non-objectifs**
- Pas de CMS ni d'interface d'administration : seul Aaron publie, via Git.
- Pas de commentaires sous les articles, pas de newsletter, pas de formulaire de contact (liens mailto, LinkedIn, GitHub).
- Pas de traduction automatique : Aaron écrit lui-même chaque version.
- Pas d'URL traduites (le même identifiant d'article sert dans les deux langues).

**Anti-objectifs** (ce qui ferait échouer le projet même s'il « marche »)
- Une publication qui demande de toucher au code, de lancer une commande manuelle sur AWS ou de se souvenir d'une procédure non documentée.
- Une infrastructure surdimensionnée (serveurs, Kubernetes, base de données) qui coûte et demande de la maintenance.
- Des informations datées en page d'accueil (ex. « disponible en septembre 2026 »).
- Un pipeline fragile qui casse régulièrement à cause de dépendances non maintenues.

## 3. Contraintes

- Auteur unique : Aaron, à l'aise avec Git, Markdown, JS/TS, React, AWS, Terraform.
- Hébergement statique sur AWS (choix validé : option A).
- Bilingue FR (langue par défaut) et EN.
- Les articles peuvent contenir des images.

## 4. Approches envisagées

| Approche | Avantages | Inconvénients |
|---|---|---|
| **A. Astro + AWS S3/CloudFront en Terraform + GitHub Actions** (retenue) | Contenu en fichiers typés, site très rapide, coût minime, démontre AWS/Terraform/CI | Un peu plus de mise en place initiale (Terraform, OIDC, domaine) |
| B. Astro + GitHub Pages / Cloudflare Pages | Gratuit, zéro infra, en ligne en une soirée | Peu de matière DevOps à montrer |
| C. Hugo | Binaire unique, très stable et rapide | Gabarits Go peu naturels pour un profil React/JS |

Écartées : WordPress / CMS headless (maintenance inutile, Aaron écrit dans Git) ; application Next.js sur ECS ou Kubernetes (coûteux, lourd, contredit la priorité « facile »).

**Choix : A**, validé par Elinor. Le contenu est indépendant de l'hébergeur : on pourrait basculer vers B sans réécrire d'article.

## 5. Le site

### 5.1 Pages (chaque page existe en `/fr/...` et `/en/...`)

| Page | Contenu |
|---|---|
| Accueil | Accroche (sans date), courte présentation, compétences clés, derniers articles, projets phares, bouton « Télécharger le CV » |
| Parcours | Expériences professionnelles (BWA Solutions, Nzhinusoft…) et formation (3IL, Saint Jean Ingénieur) sur une frise |
| Projets | LogoScope, Event Manager, ce portfolio ; pour chacun : contexte, rôle, stack, résultats, liens GitHub / démo |
| Certifications | Badges (AWS SAA-C03…) avec date et lien de vérification (Credly) |
| Blog | Liste des articles de la langue courante, filtrable par tag |
| Article | Titre, date, temps de lecture, tags, contenu (images, code coloré), lien vers l'autre langue, partage LinkedIn |
| Contact | Email, LinkedIn, GitHub |
| 404 | Page d'erreur bilingue |

Accroche : courte, percutante, avec de la personnalité, dans l'esprit de « I make delivery boring ». Elle vit dans `profile.yaml` (FR et EN) et se change en une ligne. Propositions :

| # | EN | FR |
|---|---|---|
| 1 (par défaut) | Ship on Friday. Sleep on Friday. | Livrer le vendredi. Dormir le vendredi. |
| 2 | Boring deployments. Exciting products. | Des déploiements ennuyeux. Des produits passionnants. |
| 3 | From git push to production. No drama. | Du git push à la prod. Sans drama. |
| 4 | Infrastructure as code. Deployments on autopilot. Weekends intact. | L'infra en code. Les déploiements en pilote automatique. Les week-ends intacts. |

Sous l'accroche, une ligne factuelle : « DevOps & Cloud Engineer · AWS Certified · Terraform, Kubernetes, CI/CD ».

### 5.2 Bilingue

- Routage i18n natif d'Astro : préfixe `/fr/` et `/en/` sur toutes les pages, FR par défaut.
- La racine `/` redirige vers `/fr/` ou `/en/` selon la langue du navigateur (fonction CloudFront), FR à défaut.
- Bouton FR | EN dans l'en-tête : simple lien vers la même page dans l'autre langue (aucun JavaScript nécessaire).
- Textes d'interface (menus, boutons) dans un fichier de traductions unique, typé pour qu'une clé manquante fasse échouer le build.
- Article non traduit : la page de l'autre langue affiche la version disponible avec un bandeau « This article is only available in French » (et inversement), et la page porte une balise canonique vers l'original. Aaron peut donc publier dans une seule langue d'abord.
- Balises `hreflang` et sitemap multilingue pour le référencement.

### 5.3 Organisation du contenu

```
site/src/content/
  profile.yaml            accroche, bio, compétences, liens (champs fr/en)
  experiences/*.yaml      une expérience par fichier (champs fr/en)
  education/*.yaml        une formation par fichier
  projects/*.yaml         un projet par fichier (champs fr/en)
  certifications/*.yaml   une certification par fichier
  blog/
    2026-12-mon-article/
      fr.md               version française
      en.md               version anglaise (facultative)
      images/             images de l'article
site/public/cv/           CV PDF (fr et en)
```

- Données courtes (expériences, projets, certifications) : un seul fichier YAML par entrée, avec les textes localisés `fr` / `en` côte à côte, pour qu'Aaron ne mette jamais à jour une langue en oubliant l'autre.
- Articles : un dossier par article ; le nom du dossier est l'identifiant dans l'URL (`/fr/blog/mon-article`). Les deux langues partagent les images.
- Chaque collection a un schéma Zod (Content Collections d'Astro) : un champ manquant ou mal typé fait échouer le build avec un message clair, avant toute mise en ligne.

En-tête d'un article :

```yaml
---
title: "Déployer un site statique sur AWS avec Terraform"
description: "Résumé de 1 à 2 phrases (sert au SEO et au partage)"
pubDate: 2026-12-05
updatedDate: 2026-12-10      # facultatif
tags: [aws, terraform, ci-cd]
cover: ./images/cover.png    # facultatif
coverAlt: "Schéma de l'architecture"
draft: false                 # true = non publié en production
---
```

### 5.4 Images dans les articles

- Images posées dans `images/` du dossier de l'article, insérées en Markdown standard `![texte alternatif](./images/schema.png)`.
- Astro (`astro:assets`) les optimise au build : redimensionnement, formats modernes (WebP/AVIF), dimensions fixées pour éviter les sauts de mise en page, chargement différé.
- Texte alternatif obligatoire : une vérification en CI fait échouer la PR si une image n'en a pas.
- Taille maximale conseillée des sources : 2 Mo par image ; une vérification en CI avertit au-delà.

### 5.5 Autres fonctions

- Coloration syntaxique du code (Shiki, inclus dans Astro), avec bouton copier.
- Temps de lecture calculé automatiquement.
- Flux RSS par langue, sitemap, balises Open Graph / Twitter (image de partage par défaut, ou couverture de l'article).
- Thème clair / sombre suivant le réglage du système.
- Mesure d'audience sans cookie (pas de bandeau de consentement nécessaire).
- Brouillons : `draft: true` visibles en local, exclus de la production.
- Script `pnpm new:post "Titre"` qui crée le dossier, `fr.md`, `en.md` et `images/` avec l'en-tête prérempli.

## 6. Architecture technique

### 6.1 Stack

- Astro (dernière version stable), TypeScript strict, pnpm, Node LTS.
- Styles : CSS natif avec variables (ou Tailwind, au choix du builder), pas de framework JS côté client sauf besoin ponctuel (îlots Astro).
- Mise en forme et qualité : ESLint, Prettier, markdownlint, `astro check`.
- Tests : Vitest (fonctions utilitaires : i18n, repli de langue, temps de lecture), Playwright (parcours clés : bascule de langue, rendu d'un article avec image, 404).

### 6.2 Hébergement AWS (Terraform)

```
Navigateur ──HTTPS──> CloudFront (+ certificat ACM, en-têtes de sécurité,
                       fonction : index.html + redirection de langue)
                          │ Origin Access Control
                          ▼
                       S3 (bucket privé, versionné)
Route 53 (DNS du domaine)
```

- S3 privé, accessible uniquement par CloudFront (OAC), versionnement activé pour pouvoir revenir en arrière.
- CloudFront : HTTP/2 et HTTP/3, compression, politique d'en-têtes de sécurité (HSTS, CSP, X-Content-Type-Options, Referrer-Policy), page 404 personnalisée.
- Cache : fichiers à nom hashé (`/_astro/*`) cachés 1 an `immutable` ; HTML cache court ; invalidation CloudFront limitée au HTML à chaque déploiement.
- Certificat ACM en us-east-1 (exigence CloudFront), validation DNS automatique.
- État Terraform dans un bucket S3 dédié, chiffré, avec verrouillage natif S3 (`use_lockfile`, Terraform ≥ 1.10), créé une fois par un petit module d'amorçage.
- Rôle IAM pour GitHub Actions via OIDC (aucune clé AWS stockée), droits limités au bucket du site, à l'invalidation CloudFront et, pour un second rôle, à l'application Terraform.
- Alerte AWS Budgets (ex. 5 €/mois) envoyée à Aaron.
- Un seul environnement de production au départ (voir 9).
- DNS : zone hébergée Route 53 gérée en Terraform ; domaine `aaron-ghemning.cloud` acheté chez GoDaddy (voir 10).
- Amorçage unique : Aaron applique une fois en local, avec des identifiants administrateur, le module `bootstrap/` (bucket d'état, fournisseur OIDC GitHub, rôles). C'est la seule étape manuelle, documentée dans le README. Si le compte AWS a déjà un fournisseur OIDC GitHub, une variable permet de le réutiliser au lieu d'en créer un second. *(Choix de conception.)*
- L'email de l'alerte budget et les autres valeurs personnelles sont des variables Terraform, hors du dépôt public. *(Choix de conception.)*
- URL canonique sur le domaine nu (`https://domaine`), `www` redirige vers lui. *(Choix de conception.)*

### 6.3 Dépôt

Un dépôt public unique sur le GitHub d'Aaron :

```
/site        projet Astro
/infra       Terraform (bootstrap/ pour l'état, main/ pour le site)
/.github     workflows, modèle de PR, Dependabot/Renovate
README.md    présentation + « Comment publier un article » en 5 étapes
```

Bonnes pratiques : branche `main` protégée (PR et CI verte obligatoires), commits conventionnels, Renovate ou Dependabot pour les mises à jour groupées, hooks pre-commit (format, lint, terraform fmt), licence (code MIT, contenu tous droits réservés ou CC BY-NC).

### 6.4 CI/CD (GitHub Actions)

**Sur chaque pull request**
1. Installation (cache pnpm), lint (ESLint, Prettier, markdownlint).
2. `astro check` (types + schémas de contenu) et vérification des images (alt, poids).
3. Tests Vitest, build, tests Playwright sur le build.
4. Vérification des liens cassés (lychee) et audit Lighthouse CI (seuils : performance, accessibilité, SEO ≥ 95).
5. Si `/infra` change : `terraform fmt`, `validate`, `tflint`, analyse de sécurité (Trivy ou Checkov), `terraform plan` publié en commentaire de la PR.

**Sur fusion dans `main`**
1. Si `/infra` change : `terraform apply` dans un environnement GitHub protégé (validation manuelle d'Aaron).
2. Build, synchronisation vers S3 (`aws s3 sync --delete` avec en-têtes de cache adaptés), invalidation CloudFront du HTML.
3. Test de fumée sur le site en ligne (pages clés en 200).

Pas de push direct sur `main` : toute modification, article compris, passe par une PR qu'Aaron fusionne lui-même dès que la CI est verte. Le déploiement ne rejoue donc pas tous les contrôles, il construit et publie. *(Choix de conception.)*

## 7. Parcours de publication (pour Aaron)

1. `pnpm new:post "Mon titre"` (ou copier le dossier modèle).
2. Écrire `fr.md`, puis `en.md` si la traduction est prête.
3. Déposer les images dans `images/`.
4. `pnpm dev` pour prévisualiser (facultatif).
5. Commit, PR, fusion : en ligne en 3 à 5 minutes.

Mettre à jour une expérience, un projet ou une certification suit le même chemin avec un fichier YAML.

## 8. Qualité attendue

- Lighthouse ≥ 95 dans les quatre catégories, poids de la page d'accueil < 200 Ko hors images.
- Accessibilité : navigation clavier, contrastes AA, structure de titres correcte, alt obligatoires.
- Aucune donnée personnelle collectée hors mesure d'audience anonyme ; numéro de téléphone non publié.

## 9. Laissé au builder

- Choix précis de l'outil de mesure d'audience sans cookie (ex. Umami, GoatCounter, Plausible) selon coût.
- CSS natif ou Tailwind, et bibliothèque d'icônes.
- Détail des modules Terraform (écrits à la main ou modules communautaires).
- Environnement de prévisualisation par PR : hors périmètre de la première version, ajout possible plus tard.

## 10. Nom de domaine

**Décision finale : `aaron-ghemning.cloud`, acheté chez GoDaddy.** DNS hébergé sur Route 53 ; la seule étape manuelle est de coller les 4 serveurs de noms Route 53 chez GoDaddy (voir `docs/OPERATIONS.md`). La suite de cette section est l'étude préalable à l'achat, conservée pour mémoire ; son choix de registrar et d'extension n'a pas été suivi.

Comparaison des registrars (prix publics relevés en octobre-novembre 2026, en dollars US, hors noms premium ; ils bougent régulièrement, à revérifier au moment de l'achat) :

| Registrar | .com achat / renouvellement | .dev achat / renouvellement | WHOIS privé | DNS et automatisation | Verdict |
|---|---|---|---|---|---|
| **Porkbun** | 11,81 / 11,81 (prix fixe) | 8,75 / 12,87 | Gratuit | API complète, délégation DNS vers Route 53 sans contrainte | **Meilleur rapport qualité-prix** |
| Cloudflare Registrar | ≈11,17 / ≈11,17 (prix coûtant) | 8,20 / 12,20 | Gratuit | Oblige à garder le DNS chez Cloudflare : incompatible avec un DNS Route 53 géré en Terraform | Le moins cher, mais impose une deuxième plateforme |
| Amazon Route 53 | 16 / 16 | 17 / 17 | Gratuit sur la plupart des extensions | 100 % AWS, tout en Terraform, aucune étape manuelle | Le plus intégré, ≈4 à 5 $/an plus cher |
| OVHcloud | 9,99 / 16,49 | 13,19 / 17,19 | Inclus | Interface correcte, support en français | Correct, renouvellement plus cher |
| Namecheap | 12,08 / 19,98 | 11,18 / 21,18 | Gratuit | API sous conditions | Prix d'appel, renouvellement élevé |
| IONOS | 1 / 20 | 12,50 / 25 | Gratuit | Support 24/7 | Renouvellement élevé |
| Gandi | 11,71 / 38,38 | n.c. | n.c. | Bonne réputation historique | Trop cher depuis 2023 |
| GoDaddy | 0,01 (engagement 3 ans) / 22,99 | n.c. | Gratuit | Ventes additionnelles agressives | À éviter |
| Squarespace (ex-Google Domains) | n.c. | 30 / 30 | n.c. | Peu adapté à l'automatisation | Le plus cher en .dev |

Sources : [HumbleWorth, 13/11/2026](https://humbleworth.com/resources/registrar-pricing) · [CostGoat .dev, 03/11/2026](https://costgoat.com/compare/domains/dev) · [DEV Community, octobre 2026](https://dev.to/paullovelace/4-domain-registrars-ranked-by-renewal-price-october-2026-4eo0) · [Classmethod, tarifs Route 53 au 01/07/2026](https://dev.classmethod.jp/en/articles/route53-tld-pricing-change-2026/).

**Recommandation initiale : Porkbun pour l'achat, DNS hébergé sur Route 53.** Porkbun a le renouvellement le plus bas parmi les registrars qui laissent le DNS libre, sans prix d'appel trompeur, avec WHOIS privé gratuit. Le DNS reste sur Route 53 (zone hébergée ≈0,50 $/mois) pour que certificat, enregistrements et CloudFront soient entièrement gérés en Terraform. La seule étape manuelle est faite une fois : coller les 4 serveurs de noms Route 53 dans Porkbun (5 minutes, documentée dans le README). Alternative si l'on veut zéro étape manuelle : acheter directement sur Route 53, pour ≈4 à 5 $ de plus par an.

**Extension : `.dev` recommandée** (ex. `aaronghemning.dev` ou `ghemning.dev`, disponibilité à vérifier). Elle signale un profil technique, impose le HTTPS (préchargement HSTS), et coûte moins cher que le .com chez Porkbun. Le `.com` reste un bon second choix ; le `.fr` est possible (Aaron réside en France) mais moins lisible pour des offres internationales.

Budget annuel estimé : domaine ≈13 $ + zone Route 53 ≈6 $ + S3/CloudFront ≈5 à 15 $ = **environ 25 à 35 $ par an**.

## 11. Contenu de la première version *(choix de conception)*

- Le builder pré-remplit les fichiers YAML à partir du CV (expériences, formation, projets, certification), en FR et en EN ; Aaron relit et corrige avant la mise en ligne.
- Aaron fournit le CV PDF en français et en anglais, ses liens Credly et l'email public. Le numéro de téléphone n'est pas publié.
- Accroche par défaut : la proposition du 5.1, modifiable dans `profile.yaml`.
- Mise en ligne publique seulement quand ce contenu est relu (avant cela, le site peut tourner sans être annoncé).

## 12. Questions ouvertes

- Accroche définitive parmi les propositions du 5.1 (ou autre).
