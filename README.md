# Portfolio d'Aaron Ghemning

Portfolio bilingue (français par défaut, anglais), statique, construit avec Astro et hébergé sur AWS. L'infrastructure est décrite à 100 % avec Terraform et le déploiement est assuré par GitHub Actions. Le site est aussi une vitrine : chaque choix d'architecture est celui que je ferais pour un vrai service.

## Architecture

```text
Navigateur ──HTTPS──> CloudFront (+ certificat ACM, en-têtes de sécurité,
                       fonction : index.html + redirection de langue)
                          │ Origin Access Control
                          ▼
                       S3 (bucket privé, versionné)
Route 53 (DNS du domaine)
```

- S3 privé, accessible uniquement par CloudFront (OAC), versionnement activé.
- CloudFront : HTTP/2 et HTTP/3, compression, en-têtes de sécurité (HSTS, CSP stricte, `X-Content-Type-Options`, `Referrer-Policy`), page 404 personnalisée.
- Certificat ACM en us-east-1 (exigence CloudFront), validation DNS automatique. DNS sur Route 53, domaine `aaron-ghemning.cloud` acheté chez GoDaddy.
- Aucune clé AWS dans GitHub : les workflows s'authentifient en OIDC.
- Aucun cookie, aucun formulaire, aucun backend. L'audience est mesurée avec Umami Cloud, sans cookie.

## Démarrage local

Prérequis : Node 24 (`.nvmrc`) et pnpm (version fixée par `packageManager`).

```sh
cd site
pnpm install
pnpm dev          # http://localhost:4321
```

Commandes utiles, toutes depuis `site/` :

| Commande             | Rôle                                                                              |
| -------------------- | --------------------------------------------------------------------------------- |
| `pnpm dev`           | serveur de développement (affiche aussi les brouillons)                           |
| `pnpm build`         | build de production dans `site/dist`                                              |
| `pnpm preview`       | sert le build                                                                     |
| `pnpm lint`          | ESLint                                                                            |
| `pnpm format:check`  | Prettier                                                                          |
| `pnpm lint:md`       | markdownlint des articles                                                         |
| `pnpm check`         | `astro check` (types et schémas de contenu)                                       |
| `pnpm check:content` | image sans alt (erreur), image de plus de 2 Mo (avertissement), dossier sans article (erreur) |
| `pnpm test`          | tests unitaires (Vitest)                                                          |
| `pnpm test:e2e`      | tests Playwright (reconstruit le site avec les fixtures de test)                  |
| `pnpm new:post`      | crée un brouillon d'article                                                       |

## Structure du dépôt

```text
site/                    projet Astro
  src/content/           contenu : profile.yaml, experiences, education, projects,
                         certifications (YAML) et blog/<slug>/{fr,en}.md
  src/i18n/ui.ts         tous les textes d'interface
  src/data/              last-deploy.json (bandeau du pipeline, régénéré à chaque déploiement)
  public/cv/             PDF des CV (sans numéro de téléphone, voir docs/PUBLISHING.md)
  tests/                 unitaires, e2e, fixtures de test
infra/
  bootstrap/             état Terraform, fournisseur OIDC GitHub, rôles IAM (appliqué une fois, en local)
  main/                  zone Route 53, certificat, S3, CloudFront, budget
  tests/                 tests statiques de l'infrastructure
.github/workflows/       pr.yml, infra-plan.yml, deploy.yml
docs/                    PUBLISHING.md, OPERATIONS.md, design/ (tokens et maquette validés)
```

## Documentation

- [docs/PUBLISHING.md](docs/PUBLISHING.md) : publier un article, traduire, modifier le contenu, remplacer les CV.
- [docs/OPERATIONS.md](docs/OPERATIONS.md) : amorçage AWS, DNS, mesure d'audience, retour arrière, renouvellement, budget, liste de mise en ligne.
- [infra/bootstrap/README.md](infra/bootstrap/README.md) et [infra/main/README.md](infra/main/README.md) : détail Terraform.

## Branch protection and delivery settings

Applied by hand in the GitHub repository settings (or with `gh api`), never from CI.

Branch `master` (Settings, Branches, rule for `master`):

- require a pull request before merging, no direct push;
- require status checks to pass before merging: the `infra-tests` and `checks` jobs of the `PR checks` workflow (the `pr` checks);
- block force pushes and branch deletion.

Environment `production` (Settings, Environments):

- Deployment branches and tags: "Selected branches and tags", `master` only;
- Required reviewers: at least Aaron.

This is a security requirement: the OIDC `sub` of an environment job does not carry the branch, so the branch restriction is enforced by the environment. Only the `infra` (apply) job of `deploy.yml` runs in `production`, so only infra applies wait for approval. The `site` (deploy) job has no environment: its OIDC `sub` is `refs/heads/master`, and content deploys need no approval. Nothing deploys on merge: run `deploy.yml` by hand (Actions, Deploy, "Run workflow" on `master`, or `gh workflow run deploy.yml`). Uncheck `apply_infra` to publish content only.

Repository variables: `AWS_DEPLOY_ROLE_ARN`, `AWS_PLAN_ROLE_ARN`, `AWS_APPLY_ROLE_ARN`, `TF_STATE_BUCKET` (outputs of `infra/bootstrap`), `SITE_BUCKET` (same value as the Terraform variable `site_bucket_name` and the `site_bucket` output), `DISTRIBUTION_ID` (output of `infra/main`), `SITE_URL` (`https://aaron-ghemning.cloud`), `DOMAIN_NAME` (`aaron-ghemning.cloud`), and optionally `ANALYTICS_ORIGINS` (JSON list, default `[]`) and `PUBLIC_ANALYTICS_ID` (Umami website id). Repository secret: `BUDGET_EMAIL`. No AWS access key is stored anywhere: workflows use OIDC.

Rollback: revert the faulty pull request on `master`; then run `deploy.yml` to redeploy the previous state (the site is rebuilt from git, the bucket content is disposable).

## Licences

Code sous licence MIT ([LICENSE](LICENSE)), contenu éditorial sous les conditions de [CONTENT-LICENSE.md](CONTENT-LICENSE.md).
