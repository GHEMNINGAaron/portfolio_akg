---
title: Bienvenue sur mon portfolio
description: Ce que vous trouverez sur ce site, comment une page arrive jusqu'à vous et comment il est publié sur AWS sans clé d'accès stockée.
pubDate: 2026-12-01
updatedDate: 2027-01-02
tags: ['CI/CD', 'AWS', 'Terraform', 'Astro']
---

Bienvenue ! Je suis Aaron, ingénieur logiciel, avec deux ans d'expérience en développement, DevOps et CI/CD. Ce site présente mon parcours et mes projets. Il est aussi mon terrain d'entraînement : chaque choix technique y est volontairement celui que je ferais pour un vrai service.

Cet article sert de visite guidée. Il montre ce que vous pouvez lire ici, puis ce qui se passe derrière la page que vous avez sous les yeux.

## Ce que vous trouverez ici

- **[Mon parcours](/fr/parcours/)** : mes expériences et ma formation, sur une frise.
- **[Mes projets](/fr/projets/)** : leur contexte, mon rôle et les technologies utilisées. À voir en premier : LogoScope, une solution Big Data qui reconstruit l'architecture d'un système cloud à partir de ses logs.
- **[Mes certifications](/fr/certifications/)**, dont AWS Solutions Architect – Associate.
- **[Le blog](/fr/blog/)** : des notes techniques, à suivre aussi par [flux RSS](/fr/rss.xml).

Tout existe en français et en anglais. Le bouton en haut de page bascule vers la même page dans l'autre langue.

## Le site en un schéma

![Schéma : GitHub contient le code et les articles, GitHub Actions les contrôle, construit et publie, S3 garde les fichiers, CloudFront les distribue en HTTPS au visiteur. Terraform décrit l'hébergement, Route 53 et ACM fournissent le nom de domaine et le certificat.](./images/architecture-fr.png)

Ce site est statique. [Astro](https://astro.build/) transforme les articles et les données en pages HTML une fois pour toutes, avant la mise en ligne. Il n'y a ni base de données, ni serveur applicatif à maintenir.

Chaque brique a un seul rôle :

- **GitHub** conserve le code et le contenu, avec tout leur historique.
- **GitHub Actions** contrôle les changements, construit les pages et les publie.
- **S3** stocke les fichiers produits.
- **CloudFront** les distribue depuis un réseau de serveurs répartis dans plusieurs pays.
- **Route 53** gère le nom de domaine et **ACM** fournit le certificat HTTPS.
- **Terraform** décrit l'ensemble de cet hébergement sous forme de code.

Le stockage ne contient rien d'unique. S'il fallait repartir de zéro, le dépôt suffirait à reconstruire toutes les pages.

## Ce qui se passe quand vous ouvrez une page

![Schéma en cinq étapes : trouver le site avec Route 53, sécuriser l'échange en HTTPS, choisir la langue selon le navigateur, récupérer la page depuis le CDN ou S3, puis l'afficher.](./images/visite-fr.png)

1. Votre navigateur demande l'adresse du site. Route 53 l'oriente vers CloudFront.
2. La connexion s'établit en HTTPS. ACM renouvelle le certificat automatiquement tant qu'il est utilisé et que sa preuve de propriété reste dans le DNS.
3. Si vous arrivez sur la racine du site, vous êtes redirigé vers le français ou l'anglais, selon la première langue de votre navigateur. Par défaut, c'est le français.
4. CloudFront vérifie que sa copie de la page est à jour. Si elle ne l'est pas, il lit la nouvelle version dans S3.
5. La page arrive déjà prête. Votre navigateur n'a plus qu'à l'afficher.

Le site ne dépose aucun cookie, d'où l'absence de bandeau de consentement. Il suit aussi le thème clair ou sombre de votre système.

## Ce qui se passe quand je publie

Un article est un simple fichier Markdown rangé dans le dépôt. Pour le mettre en ligne, je suis le même chemin que pour du code :

1. J'écris l'article sur une branche et j'ouvre une pull request.
2. Des contrôles automatiques vérifient le format, les liens internes, les textes alternatifs des images, l'accessibilité et les performances.
3. Quand tout est vert, je fusionne.
4. Je lance le déploiement. Les pages sont reconstruites, envoyées vers S3, puis le cache est rafraîchi.
5. Le pipeline interroge enfin le site réel pour confirmer qu'il répond correctement.

Je n'ai pas besoin d'ouvrir la console AWS. Et si une publication pose problème, j'annule le changement dans Git et je redéploie l'état précédent.

## Pas de clé AWS dans GitHub

Pour publier, GitHub Actions doit pouvoir écrire sur AWS. La solution la plus directe serait de créer une clé d'accès et de l'enregistrer dans GitHub. Mais une telle clé reste valable jusqu'à ce qu'on la révoque : si elle fuit, elle fonctionne aussi pour celui qui la trouve.

Ce site utilise plutôt OpenID Connect (OIDC) :

1. À chaque exécution, GitHub délivre au pipeline un jeton signé qui décrit son origine.
2. AWS vérifie ce jeton et les conditions fixées à l'avance.
3. Si tout correspond, AWS accorde un accès temporaire, limité à ce que la tâche demande.

Il n'y a donc aucune clé AWS à protéger, à renouveler ou à oublier dans un coin.

## Un stockage qui n'est jamais public

On associe souvent « site hébergé sur S3 » à « bucket public ». Ce n'est pas nécessaire. Ici, seul CloudFront peut lire les fichiers, grâce à un Origin Access Control, et Terraform ferme explicitement tout accès public :

```hcl
resource "aws_s3_bucket_public_access_block" "site" {
  bucket                  = aws_s3_bucket.site.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}
```

Ces quatre lignes se complètent. Les deux options `block_*` refusent les nouvelles règles qui rendraient le contenu public. Les deux autres neutralisent celles qui existeraient déjà. Une erreur de configuration isolée ne suffit donc pas à exposer le stockage.

## Une infrastructure qui se relit

J'aurais pu créer tout cela en quelques clics dans la console AWS. Avec Terraform, j'y gagne trois choses :

- **Une trace** : chaque modification a une date, un auteur et une raison.
- **Une relecture** : Terraform annonce ce qu'il va créer, modifier ou supprimer avant de le faire.
- **Une mémoire** : dans six mois, le code dira encore comment le site est construit.

C'est plus long au départ. Pour un site de quelques pages, on peut même trouver cela excessif. Mais c'est justement ce que je veux pratiquer et montrer ici.

## La suite

Je publierai ici des notes sur mes projets, mes certifications et ce que j'apprends en route. Une question, une remarque ou une erreur à signaler ? [Écrivez-moi](/fr/contact/).

Pour approfondir les mécanismes évoqués dans cet article :

- [OpenID Connect dans GitHub Actions](https://docs.github.com/en/actions/concepts/security/openid-connect)
- [Restreindre l'accès à une origine S3 avec CloudFront](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/private-content-restricting-access-to-s3.html)
- [Les options de blocage de l'accès public à S3](https://docs.aws.amazon.com/AmazonS3/latest/API/API_PublicAccessBlockConfiguration.html)
- [Le renouvellement des certificats ACM validés par DNS](https://docs.aws.amazon.com/acm/latest/userguide/dns-renewal-validation.html)
