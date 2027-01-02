---
title: Concevoir un portfolio comme un vrai service
description: Pourquoi ce site n'a ni serveur ni base de données, et où est passée la rigueur, du contenu typé jusqu'à la mise en ligne.
pubDate: 2027-01-02
tags: ['Architecture', 'Astro', 'CI/CD', 'AWS']
---

Un portfolio, c'est une poignée de pages et quelques articles. On peut le mettre en ligne en une soirée. La vraie question vient après : dans deux ans, publier un article sera-t-il toujours aussi simple ?

C'est elle qui a guidé la conception de ce site. J'ai déjà présenté son hébergement dans [l'article de bienvenue](/fr/blog/bienvenue/). Ici, je parle des choix : ce que j'ai retiré, ce que j'ai gardé, et ce que cela coûte.

## Commencer par ce qui ferait échouer le projet

Le document de conception de ce site contient une liste d'anti-objectifs, c'est-à-dire ce qui ferait échouer le projet même si le site fonctionnait :

- une publication qui oblige à toucher au code ou à lancer une commande à la main sur AWS ;
- une infrastructure surdimensionnée, avec des serveurs ou une base de données à maintenir ;
- un pipeline fragile, qui casse régulièrement à cause de dépendances mal suivies.

Ces trois lignes orientent déjà le choix. Dans _Code Simplicity_, Max Kanat-Alexander défend l'idée que l'effort de maintenance pèse plus lourd que l'effort de réalisation. Pour un site tenu par une seule personne, c'est le critère qui tranche. Quatre options restaient à comparer :

- **Astro sur S3 et CloudFront, décrit avec Terraform.** Contenu typé, site rapide et une infrastructure à montrer, au prix d'une mise en place plus longue.
- **Astro sur GitHub Pages ou Cloudflare Pages.** Gratuit et en ligne en une soirée, mais peu de matière DevOps.
- **Hugo.** Un seul binaire, stable et rapide. Ses gabarits Go sont moins naturels quand on vient de JavaScript.
- **Un CMS ou une application conteneurisée.** Une interface d'édition et des pages dynamiques, donc de la maintenance pour un besoin que je n'ai pas.

J'ai retenu la première parce que ce site sert aussi de démonstration. Si votre seul but est d'écrire, prenez la deuxième. Les articles sont de simples fichiers Markdown, ils ne dépendent pas de l'hébergeur et pourront déménager.

## Deux chemins qui ne se croisent qu'au stockage

![Schéma : la publication va de l'article Markdown au build en passant par une pull request et des contrôles, puis dépose les fichiers dans un stockage S3 privé. La visite va du navigateur au CDN CloudFront, qui lit ces fichiers.](./images/architecture-fr.png)

Le site a deux vies. La publication est rare et complexe : elle valide, compile, optimise les images. La visite est fréquente et simple : le CDN renvoie un fichier déjà prêt.

Aucune application ne tourne donc pour répondre à un visiteur. La seule logique exécutée à la demande est une petite fonction au niveau du CDN, qui choisit la langue et normalise les adresses. Tout le reste est décidé au build. Une erreur de gabarit ou de contenu apparaît ainsi pendant la publication, devant moi, et pas pendant une visite.

## Le contenu est une donnée typée

Un article est un fichier Markdown, une expérience ou un projet un fichier YAML. Chaque type de contenu possède un schéma [Zod](https://zod.dev/), vérifié par Astro. Voici celui des articles, un peu raccourci :

```ts title="src/content.config.ts"
const blogSchema = z
  .object({
    title: z.string().min(1),
    description: z.string().min(1),
    pubDate: z.coerce.date(),
    tags: z.array(z.string().min(1)).min(1),
    cover: z.string().optional(),
    coverAlt: z.string().optional(),
    draft: z.boolean().default(false),
  })
  .refine((post) => !post.cover || (post.coverAlt ?? '').trim().length > 0, {
    message: 'coverAlt is required and must be non-empty when cover is set',
    path: ['coverAlt'],
  });
```

Le `refine` est la partie intéressante. Il n'exprime pas un type mais une règle éditoriale : pas d'image de couverture sans texte alternatif. Une consigne d'accessibilité écrite dans une documentation s'oublie. Écrite dans un schéma, elle bloque la publication.

Le schéma ne voit toutefois que l'en-tête du fichier. Pour les images placées dans le corps de l'article, un script parcourt l'arbre syntaxique du Markdown et échoue dès qu'une image n'a pas de description.

## Bilingue, même quand la traduction manque

Tout existe en français et en anglais, mais les deux langues ne sont pas rangées de la même façon partout :

- **Textes courts** (expériences, projets) : les deux versions se suivent dans le même fichier et sont toutes deux obligatoires. On ne met pas à jour l'une en oubliant l'autre.
- **Articles** : un fichier par langue, dans le même dossier, et une seule langue suffit pour publier.

Si une traduction manque, la page affiche la version disponible. La règle tient en quelques lignes :

```ts title="src/lib/blog.ts (simplifié)"
type Lang = 'fr' | 'en';
const LANGS: Lang[] = ['fr', 'en'];

function resolvePost<T>(versions: Partial<Record<Lang, T>>, lang: Lang) {
  const shownLang = versions[lang] ? lang : LANGS.find((l) => versions[l]);
  if (!shownLang) return undefined;
  return { entry: versions[shownLang], shownLang, isFallback: shownLang !== lang };
}
```

Le champ `isFallback` a des effets à plusieurs endroits. Un bandeau prévient le lecteur, l'URL canonique désigne la version originale et la page de repli ne figure pas dans le sitemap. Sans cela, un moteur de recherche verrait deux adresses pour le même texte.

Le sitemap cachait d'ailleurs un piège : son intégration est configurée avant que les collections de contenu soient disponibles. Il faut donc relire les dossiers depuis le disque. Les deux lectures partagent la même fonction pour calculer l'adresse d'un article, ce qui leur évite de diverger.

## Presque pas de JavaScript

Hors mesure d'audience, le site envoie deux scripts : le bouton « copier » des blocs de code et le filtre par tag. Ensemble, ils pèsent moins de 2 Ko avant compression. Sans JavaScript, les tags restent des liens vers des pages statiques, et le changement de langue est un lien ordinaire.

Même le bandeau de déploiement de la page d'accueil est statique. Les durées sont relevées pendant la publication, écrites dans un fichier JSON, puis figées dans le HTML.

Cette sobriété facilite une politique de sécurité du contenu (CSP) qui refuse les scripts intégrés aux pages. Encore faut-il que le build suive, car Astro intègre par défaut les petits scripts et les petites feuilles de style dans le HTML :

```js title="astro.config.mjs (extrait)"
export default defineConfig({
  build: { inlineStylesheets: 'never' },
  vite: { build: { assetsInlineLimit: 0 } },
});
```

Ajouter l'en-tête prend une ligne. Produire des pages qui le respectent est une contrainte de build, et il vaut mieux la poser dès le début.

## Mettre à jour sans servir une page cassée

Un site statique se met à jour fichier par fichier. Pendant quelques secondes, l'ancienne et la nouvelle version cohabitent, et l'ordre des opérations compte.

![Schéma en trois étapes : ajouter les nouveaux fichiers, remplacer les pages HTML, puis invalider les pages sur le CDN. À chaque étape, l'ancienne et la nouvelle page trouvent leurs fichiers.](./images/mise-en-ligne-fr.png)

Les styles, les scripts, les polices et les images optimisées portent une empreinte de leur contenu dans leur nom. Un fichier modifié change donc de nom, et le navigateur peut garder l'ancien très longtemps sans risque. Les pages HTML gardent la même adresse : elles sont revalidées à chaque visite.

On envoie d'abord les fichiers à empreinte, ensuite les pages qui les utilisent. Dans l'ordre inverse, un visiteur pourrait recevoir une page dont la feuille de style n'existe pas encore. Les anciens fichiers ne sont pas supprimés, car une page déjà ouverte peut encore les demander. En contrepartie, ils s'accumulent dans le stockage et il faudra un jour faire le ménage.

## La rigueur est dans la chaîne

![Schéma : une pull request passe quatre familles de contrôles automatiques (forme, contenu, comportement, budgets), puis une relecture et une fusion. La mise en ligne est lancée volontairement et se termine par un test de fumée sur le site réel.](./images/pipeline-fr.png)

Sans serveur à surveiller, l'effort se concentre sur ce qui précède la mise en ligne. Un article suit le même parcours qu'une modification de code : une pull request, des contrôles, une fusion.

Trois réglages me paraissent plus utiles que la liste des outils :

- **Les qualités du site sont des seuils, pas des intentions.** Un score Lighthouse sous 95 dans l'une des quatre catégories, ou une page testée de plus de 200 Ko, fait échouer la pull request.
- **Un lien externe mort avertit sans bloquer.** La panne d'un autre site ne doit pas m'empêcher de publier. Un lien interne cassé, lui, bloque.
- **Le test final vérifie aussi un échec.** Après la mise en ligne, le pipeline demande quelques pages réelles et une page qui n'existe pas. Celle-ci doit répondre 404.

## La sécurité par soustraction

La plupart des protections de ce site sont des absences. Il n'a ni serveur applicatif, ni base de données, ni formulaire, ni compte utilisateur, ni cookie : autant de choses que je n'ai pas à défendre.

Pour ce qui reste, je m'en tiens à trois principes, valables pour n'importe quel site de ce type :

1. Le stockage n'est jamais public, seul le CDN peut le lire.
2. Aucune clé permanente ne traîne dans la chaîne de publication. [OpenID Connect](https://docs.github.com/en/actions/concepts/security/openid-connect) permet d'obtenir un accès temporaire à chaque exécution.
3. Les droits sont séparés : publier un article ne donne pas le droit de modifier l'infrastructure.

Un site statique n'est pas invulnérable pour autant. Le risque se déplace vers les dépendances, les comptes et la chaîne de publication, et c'est là qu'il faut porter son attention.

Je m'arrête volontairement aux principes. La sécurité d'un site ne doit pas reposer sur le secret de son architecture, mais ses identifiants et ses réglages exacts n'apprendraient rien au lecteur.

## Ce que cette architecture ne sait pas faire

- **Rien de dynamique.** Des commentaires ou un formulaire demanderaient un service supplémentaire.
- **Pas d'environnement de prévisualisation.** Une pull request se relit en local, pas sur une adresse temporaire. C'est un choix de périmètre pour la première version.
- **Un coût d'entrée réel.** Terraform, les droits et le pipeline représentent bien plus de travail qu'un hébergement clé en main.

Ce dernier point est le plus important. Cette architecture se justifie si l'infrastructure fait partie de ce que vous voulez montrer ou apprendre. Sinon, gardez le contenu typé et les contrôles, et confiez l'hébergement à quelqu'un d'autre : l'essentiel de cet article reste valable.

## Pour aller plus loin

- [Les collections de contenu d'Astro](https://docs.astro.build/en/guides/content-collections/)
- [Restreindre l'accès à une origine S3 avec CloudFront](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/private-content-restricting-access-to-s3.html)
- [Le cache HTTP expliqué par MDN](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Caching)
- Max Kanat-Alexander, _Code Simplicity: The Science of Software Development_, O'Reilly, 2012
