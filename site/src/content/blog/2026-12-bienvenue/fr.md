---
title: Bienvenue sur mon portfolio
description: Comment ce site statique est construit et déployé sur AWS, sans clé d'accès stockée.
pubDate: 2026-12-01
tags: ['CI/CD', 'AWS']
---

Ce portfolio est un site statique généré avec Astro. Il est aussi mon terrain d'entraînement : chaque choix technique y est volontairement celui que je ferais pour un vrai service.

## Architecture

![Schéma : GitHub, GitHub Actions avec OIDC, bucket S3 privé, CloudFront, visiteur](./images/architecture.png)

Les pages sont construites par GitHub Actions, déposées dans un bucket S3 privé, puis servies par CloudFront. Route 53 gère le DNS et ACM fournit le certificat HTTPS. Toute l'infrastructure est décrite avec Terraform.

## Pas de clé AWS dans GitHub

Le workflow de déploiement s'authentifie par OIDC : GitHub Actions échange son jeton court contre un rôle IAM limité au bucket du site et à l'invalidation CloudFront. Aucun secret AWS n'est stocké dans le dépôt.

Le bucket n'est jamais public. CloudFront y accède grâce à un Origin Access Control, et un blocage d'accès public est déclaré dans Terraform :

```hcl
resource "aws_s3_bucket_public_access_block" "site" {
  bucket                  = aws_s3_bucket.site.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}
```

## La suite

Je publierai ici des notes sur mes projets, mes certifications et ce que j'apprends en route.
