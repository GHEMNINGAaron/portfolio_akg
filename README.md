# Portfolio

Static bilingual (fr/en) portfolio built with Astro (`site/`) and hosted on AWS with Terraform (`infra/`). The full documentation is written in a later task; this file only holds the delivery notes below.

## Branch protection and delivery settings

Applied by hand in the GitHub repository settings (or with `gh api`), never from CI.

Branch `master` (Settings, Branches, rule for `master`):

- require a pull request before merging, no direct push;
- require status checks to pass before merging: the `infra-tests` and `checks` jobs of the `PR checks` workflow (the `pr` checks);
- block force pushes and branch deletion.

Environment `production` (Settings, Environments):

- Deployment branches and tags: "Selected branches and tags", `master` only;
- Required reviewers: at least Aaron.

This is a security requirement: the OIDC `sub` of an environment job does not carry the branch, so the branch restriction is enforced by the environment. The `infra` (apply) and `site` (deploy) jobs of `deploy.yml` both run in `production`.

Repository variables: `AWS_DEPLOY_ROLE_ARN`, `AWS_PLAN_ROLE_ARN`, `AWS_APPLY_ROLE_ARN`, `TF_STATE_BUCKET` (outputs of `infra/bootstrap`), `SITE_BUCKET` (same value as `site_bucket_name`), `DISTRIBUTION_ID` (output of `infra/main`), `SITE_URL`, `DOMAIN_NAME`, and optionally `ANALYTICS_ORIGINS` (JSON list, default `[]`). Repository secret: `BUDGET_EMAIL`. No AWS access key is stored anywhere: workflows use OIDC.

Rollback: revert the faulty pull request on `master`; `deploy.yml` redeploys the previous state (the site is rebuilt from git, the bucket content is disposable).
