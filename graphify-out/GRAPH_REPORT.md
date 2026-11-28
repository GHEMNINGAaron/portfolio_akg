# Graph Report - portfolio_akg  (2026-11-28)

## Corpus Check
- 39 files · ~17,924 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: (none) 8, .jsonc 1)

## Summary
- 371 nodes · 443 edges · 28 communities (22 shown, 6 thin omitted)
- Extraction: 94% EXTRACTED · 6% INFERRED · 0% AMBIGUOUS · INFERRED: 28 edges (avg confidence: 0.9)
- Token cost: 245,057 input · 0 output

## Graph Freshness
- Built from commit: `76a71f68`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Contenu bilingue & blog
- Composants UI & hébergement
- Infra AWS & Terraform
- package.json
- content.config.ts
- Publication & domaine
- with
- Switch de langue
- Analytics
- Bouton
- Tag / filtre
- scripts
- hooks
- tsconfig.json
- CONTENT-LICENSE.md
- utils.ts
- main
- portfolio.yaml
- event-manager.yaml
- logoscope.yaml
- bwa-solutions.yaml
- nzhinusoft.yaml
- degree
- degree
- aws-saa-c03.yaml
- blog.ts
- vitest

## God Nodes (most connected - your core abstractions)
1. `scripts` - 10 edges
2. `Mockup pages (Accueil, Parcours, Projets, Certifications, Blog, Article, Contact, 404)` - 10 edges
3. `main` - 8 edges
4. `vitest` - 8 edges
5. `hooks` - 7 edges
6. `AWS Static Hosting Architecture` - 7 edges
7. `astro` - 6 edges
8. `House of Giants (reference site)` - 6 edges
9. `Approach A: Astro + S3/CloudFront + Terraform + GitHub Actions` - 6 edges
10. `with` - 5 edges

## Surprising Connections (you probably didn't know these)
- `Blog Pages and PostLayout` --implements--> `Article Images via astro:assets`  [INFERRED]
  docs/superpowers/specs/2026-11-27-portfolio-plan.md → docs/superpowers/specs/2026-11-27-portfolio-design.md
- `deploy-sync.sh` --implements--> `CloudFront Distribution`  [INFERRED]
  docs/superpowers/specs/2026-11-27-portfolio-plan.md → docs/superpowers/specs/2026-11-27-portfolio-design.md
- `content.config.ts Zod Schemas` --implements--> `Article Frontmatter`  [INFERRED]
  docs/superpowers/specs/2026-11-27-portfolio-plan.md → docs/superpowers/specs/2026-11-27-portfolio-design.md
- `i18n Core (config.ts, ui.ts, utils.ts)` --implements--> `Bilingual FR/EN Routing`  [INFERRED]
  docs/superpowers/specs/2026-11-27-portfolio-plan.md → docs/superpowers/specs/2026-11-27-portfolio-design.md
- `LanguageSwitch Component` --implements--> `Bilingual FR/EN Routing`  [INFERRED]
  docs/superpowers/specs/2026-11-27-portfolio-plan.md → docs/superpowers/specs/2026-11-27-portfolio-design.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **AWS static hosting components** — docs_superpowers_specs_2026_11_27_portfolio_design_cloudfront, docs_superpowers_specs_2026_11_27_portfolio_design_s3_private_bucket, docs_superpowers_specs_2026_11_27_portfolio_design_route_53, docs_superpowers_specs_2026_11_27_portfolio_design_acm_certificate, docs_superpowers_specs_2026_11_27_portfolio_design_aws_budgets_alert [EXTRACTED 1.00]
- **UI kit component library (future .astro files)** — docs_design_portfolio_ui_kit_button, docs_design_portfolio_ui_kit_status, docs_design_portfolio_ui_kit_tag, docs_design_portfolio_ui_kit_langswitch, docs_design_portfolio_ui_kit_deploycard, docs_design_portfolio_ui_kit_banner, docs_design_portfolio_ui_kit_projectcard, docs_design_portfolio_ui_kit_certbadge, docs_design_portfolio_ui_kit_codeblock [EXTRACTED 1.00]
- **Design system foundations** — docs_design_portfolio_ui_kit_design_tokens, docs_design_portfolio_ui_kit_color_palette, docs_design_portfolio_ui_kit_light_dark_theme, docs_design_portfolio_ui_kit_typography, docs_design_portfolio_ui_kit_spacing_radii_grid [EXTRACTED 1.00]
- **Ship on Friday signature identity** — docs_design_portfolio_ui_kit_direction_vendredi_soir, docs_design_portfolio_ui_kit_sleeping_moon_mascot, docs_design_portfolio_ui_kit_deploycard, docs_design_portfolio_ui_kit_commit_trail [INFERRED 0.85]
- **GitHub Actions delivery pipeline via OIDC** — docs_superpowers_specs_2026_11_27_portfolio_plan_pr_workflow, docs_superpowers_specs_2026_11_27_portfolio_plan_infra_plan_workflow, docs_superpowers_specs_2026_11_27_portfolio_plan_deploy_workflow, docs_superpowers_specs_2026_11_27_portfolio_plan_deploy_sync_script, docs_superpowers_specs_2026_11_27_portfolio_plan_bootstrap_module [INFERRED 0.85]
- **Single-language article fallback flow** — docs_superpowers_specs_2026_11_27_portfolio_design_untranslated_article_fallback, docs_superpowers_specs_2026_11_27_portfolio_plan_blog_logic, docs_superpowers_specs_2026_11_27_portfolio_plan_fallback_banner, docs_superpowers_specs_2026_11_27_portfolio_plan_blog_pages, docs_superpowers_specs_2026_11_27_portfolio_plan_rss_sitemap [INFERRED 0.85]

## Communities (28 total, 6 thin omitted)

### Community 0 - "Contenu bilingue & blog"
Cohesion: 0.15
Nodes (16): Article Frontmatter, Bilingual FR/EN Routing, File-based Content Organization, Tagline: Ship on Friday. Sleep on Friday., Untranslated Article Fallback, Zod Content Collections, BaseLayout + Seo Component, Blog Logic (groupPosts, resolvePost, listPosts) (+8 more)

### Community 1 - "Composants UI & hébergement"
Cohesion: 0.11
Nodes (25): Portfolio Aaron UI Kit, Aristide Wafo (reference portfolio), Astro components (zero client JS), AWS static hosting (S3 private + CloudFront OAC + ACM, Terraform), CertBadge component (s-cert, Credly verification), CodeBlock component (Shiki + copy), Color palette (paper, ink, pine, signal...), Commit trail scroll animation (+17 more)

### Community 2 - "Infra AWS & Terraform"
Cohesion: 0.06
Nodes (38): ACM Certificate (us-east-1), Approach B: Astro + GitHub/Cloudflare Pages, Approach C: Hugo, Article Images via astro:assets, Astro, AWS Budgets Alert, AWS Static Hosting Architecture, PR CI Checks (+30 more)

### Community 3 - "package.json"
Cohesion: 0.08
Nodes (32): @astrojs/check, eslint, @eslint/js, eslint-plugin-astro, globals, markdownlint-cli2, @playwright/test, prettier (+24 more)

### Community 4 - "content.config.ts"
Cohesion: 0.10
Nodes (21): astro, dependencies, astro@^7.4.13, blog, blogSchema, certifications, certificationSchema, collections (+13 more)

### Community 6 - "with"
Cohesion: 0.10
Nodes (20): defaults, runs-on, steps, run, jobs, checks, name, on (+12 more)

### Community 7 - "Switch de langue"
Cohesion: 0.67
Nodes (3): Banner component (untranslated article, s-banner), Bilingual FR/EN site, LangSwitch component (s-lang)

### Community 11 - "scripts"
Cohesion: 0.20
Nodes (10): scripts, build, check, dev, format:check, lint, lint:md, preview (+2 more)

### Community 12 - "hooks"
Cohesion: 0.18
Nodes (10): entry, files, id, language, name, pass_filenames, repos, hooks (+2 more)

### Community 13 - "tsconfig.json"
Cohesion: 0.40
Nodes (4): astro/tsconfigs/strict, exclude, extends, include

### Community 16 - "utils.ts"
Cohesion: 0.27
Nodes (12): DEFAULT_LANG, Lang, LANGS, en, fr, ui, UiKey, getAlternatePath() (+4 more)

### Community 17 - "main"
Cohesion: 0.09
Nodes (23): en, fr, en, fr, en, fr, email, github (+15 more)

### Community 18 - "portfolio.yaml"
Cohesion: 0.11
Nodes (18): featured, highlights, en, fr, links, github, name, order (+10 more)

### Community 19 - "event-manager.yaml"
Cohesion: 0.11
Nodes (17): featured, highlights, en, fr, links, name, order, period (+9 more)

### Community 20 - "logoscope.yaml"
Cohesion: 0.11
Nodes (17): featured, highlights, en, fr, links, name, order, period (+9 more)

### Community 21 - "bwa-solutions.yaml"
Cohesion: 0.13
Nodes (14): company, end, highlights, en, fr, order, role, en (+6 more)

### Community 22 - "nzhinusoft.yaml"
Cohesion: 0.13
Nodes (14): company, end, highlights, en, fr, order, role, en (+6 more)

### Community 23 - "degree"
Cohesion: 0.40
Nodes (4): degree, en, fr, school

### Community 24 - "degree"
Cohesion: 0.40
Nodes (4): degree, en, fr, school

### Community 25 - "aws-saa-c03.yaml"
Cohesion: 0.50
Nodes (3): date, issuer, name

### Community 26 - "blog.ts"
Cohesion: 0.24
Nodes (9): BlogEntry, BlogGroup, getBlogGroup(), groupPosts(), listPosts(), PostRef, resolvePost(), slugFromId() (+1 more)

### Community 27 - "vitest"
Cohesion: 0.28
Nodes (4): vitest, vitest@^5.1.2, readingTime(), slugifyTag()

## Knowledge Gaps
- **24 isolated node(s):** `astro/tsconfigs/strict`, `Tagline: Ship on Friday. Sleep on Friday.`, `readingTime`, `Per-language RSS and i18n Sitemap`, `copy() clipboard helper` (+19 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 178 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **6 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `utils.ts`, `blog.ts`, `package.json`, `content.config.ts`?**
  _High betweenness centrality (0.042) - this node is a cross-community bridge._
- **What connects `astro/tsconfigs/strict`, `Tagline: Ship on Friday. Sleep on Friday.`, `readingTime` to the rest of the system?**
  _24 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Composants UI & hébergement` be split into smaller, more focused modules?**
  _Cohesion score 0.11375661375661375 - nodes in this community are weakly interconnected._
- **Why does `main` connect `main` to `Contenu bilingue & blog`?**
  _High betweenness centrality (0.022) - this node is a cross-community bridge._
- **Should `Infra AWS & Terraform` be split into smaller, more focused modules?**
  _Cohesion score 0.058693244739756366 - nodes in this community are weakly interconnected._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.07936507936507936 - nodes in this community are weakly interconnected._
- **Should `content.config.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09971509971509972 - nodes in this community are weakly interconnected._