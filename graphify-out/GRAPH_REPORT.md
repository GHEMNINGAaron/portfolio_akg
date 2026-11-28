# Graph Report - portfolio_akg  (2026-11-28)

## Corpus Check
- 109 files · ~32,834 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 11 file(s) not represented in the graph (top: (none) 7, .css 3, .jsonc 1)

## Summary
- 656 nodes · 1061 edges · 56 communities (46 shown, 10 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 28 edges (avg confidence: 0.9)
- Token cost: 245,057 input · 0 output

## Graph Freshness
- Built from commit: `1dc9d655`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Contenu bilingue & blog
- Composants UI & hébergement
- Article Images via astro:assets
- package.json
- content.config.ts
- Publication & domaine
- with
- Switch de langue
- Analytics
- Bouton
- Tag / filtre
- useTranslations
- hooks
- tsconfig.json
- CONTENT-LICENSE.md
- CloudFront Distribution
- config.ts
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
- PostLayout.astro
- utils.ts
- [lang]/index.astro
- useTranslations
- Header.astro
- AWS Static Hosting Architecture
- content-checks.ts
- scripts
- Approach A: Astro + S3/CloudFront + Terraform + GitHub Actions
- Article Publishing Workflow (5 steps)
- parcours.astro
- 2026-12-bienvenue/en.md
- fr.md
- BaseLayout.astro
- DeployStrip.astro
- only-en/en.md
- devDependencies
- [lang]/index.astro
- eslint.config.js
- @playwright/test
- blog/index.astro
- dependencies
- projets.astro
- astro.config.mjs
- SectionHead.astro
- Lang

## God Nodes (most connected - your core abstractions)
1. `Lang` - 37 edges
2. `useTranslations()` - 34 edges
3. `LANGS` - 18 edges
4. `vitest` - 15 edges
5. `scripts` - 12 edges
6. `getBlogGroup()` - 11 edges
7. `slugifyTag()` - 11 edges
8. `astro` - 10 edges
9. `@playwright/test` - 10 edges
10. `Mockup pages (Accueil, Parcours, Projets, Certifications, Blog, Article, Contact, 404)` - 10 edges

## Surprising Connections (you probably didn't know these)
- `links` --calls--> `slugifyTag()`  [EXTRACTED]
  site/src/components/TagList.astro → site/src/lib/tags.ts
- `Blog Pages and PostLayout` --implements--> `Article Images via astro:assets`  [INFERRED]
  docs/superpowers/specs/2026-11-27-portfolio-plan.md → docs/superpowers/specs/2026-11-27-portfolio-design.md
- `deploy-sync.sh` --implements--> `CloudFront Distribution`  [INFERRED]
  docs/superpowers/specs/2026-11-27-portfolio-plan.md → docs/superpowers/specs/2026-11-27-portfolio-design.md
- `deploy.yml Workflow` --implements--> `Deploy on Merge to main`  [INFERRED]
  docs/superpowers/specs/2026-11-27-portfolio-plan.md → docs/superpowers/specs/2026-11-27-portfolio-design.md
- `infra/main Hosting Stack` --implements--> `AWS Static Hosting Architecture`  [INFERRED]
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

## Communities (56 total, 10 thin omitted)

### Community 0 - "Contenu bilingue & blog"
Cohesion: 0.20
Nodes (14): Article Frontmatter, Bilingual FR/EN Routing, Untranslated Article Fallback, Zod Content Collections, BaseLayout + Seo Component, Blog Logic (groupPosts, resolvePost, listPosts), Blog Pages and PostLayout, content.config.ts Zod Schemas (+6 more)

### Community 1 - "Composants UI & hébergement"
Cohesion: 0.11
Nodes (25): Portfolio Aaron UI Kit, Aristide Wafo (reference portfolio), Astro components (zero client JS), AWS static hosting (S3 private + CloudFront OAC + ACM, Terraform), CertBadge component (s-cert, Credly verification), CodeBlock component (Shiki + copy), Color palette (paper, ink, pine, signal...), Commit trail scroll animation (+17 more)

### Community 2 - "Article Images via astro:assets"
Cohesion: 0.22
Nodes (10): Article Images via astro:assets, Astro, PR CI Checks, Quality Targets (Lighthouse >= 95, WCAG 2.1 AA), check:content (findImagesWithoutAlt, findHeavyImages), design-system/tokens.css, infra-plan.yml Workflow, pr.yml Workflow (+2 more)

### Community 3 - "package.json"
Cohesion: 0.12
Nodes (15): eslint, @types/node, @types/unist, unist-util-visit, eslint@^10.16.0, @types/node@^24.19.4, @types/unist@^3.0.3, unist-util-visit@^5.2.0 (+7 more)

### Community 4 - "content.config.ts"
Cohesion: 0.10
Nodes (20): astro, blog, BLOG_DIRS, blogSchema, certifications, certificationSchema, collections, education (+12 more)

### Community 6 - "with"
Cohesion: 0.07
Nodes (27): defaults, runs-on, steps, timeout-minutes, concurrency, cancel-in-progress, group, run (+19 more)

### Community 7 - "Switch de langue"
Cohesion: 0.67
Nodes (3): Banner component (untranslated article, s-banner), Bilingual FR/EN site, LangSwitch component (s-lang)

### Community 11 - "useTranslations"
Cohesion: 0.25
Nodes (6): lines, markWord, Props, t, Props, t

### Community 12 - "hooks"
Cohesion: 0.18
Nodes (10): entry, files, id, language, name, pass_filenames, repos, hooks (+2 more)

### Community 13 - "tsconfig.json"
Cohesion: 0.40
Nodes (4): astro/tsconfigs/strict, exclude, extends, include

### Community 15 - "CloudFront Distribution"
Cohesion: 0.25
Nodes (9): ACM Certificate (us-east-1), CloudFront Distribution, CloudFront Function Language Redirect, Private Versioned S3 Bucket (OAC), DeployStrip + writeDeployInfo, deploy-sync.sh, deploy.yml Workflow, infra/main Hosting Stack (+1 more)

### Community 16 - "config.ts"
Cohesion: 0.14
Nodes (11): items, Props, t, Props, t, DEFAULT_LANG, LANGS, t (+3 more)

### Community 17 - "main"
Cohesion: 0.08
Nodes (25): File-based Content Organization, Tagline: Ship on Friday. Sleep on Friday., en, fr, en, fr, en, fr (+17 more)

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
Cohesion: 0.17
Nodes (18): BlogEntry, BlogGroup, collectTags(), getBlogGroup(), groupPosts(), isLang(), listPosts(), postsWithTag() (+10 more)

### Community 28 - "PostLayout.astro"
Cohesion: 0.09
Nodes (21): Heading, initials, Props, t, Heading, minutes, Props, t (+13 more)

### Community 29 - "utils.ts"
Cohesion: 0.40
Nodes (7): en, fr, ui, UiKey, getAlternatePath(), getLangFromUrl(), isLang()

### Community 30 - "[lang]/index.astro"
Cohesion: 0.18
Nodes (7): Props, t, dots, lang, posts, projects, t

### Community 31 - "useTranslations"
Cohesion: 0.18
Nodes (9): config, Props, status, t, Props, t, useTranslations(), GET() (+1 more)

### Community 32 - "Header.astro"
Cohesion: 0.29
Nodes (4): current, links, Props, t

### Community 34 - "AWS Static Hosting Architecture"
Cohesion: 0.33
Nodes (6): AWS Budgets Alert, AWS Static Hosting Architecture, GitHub Actions OIDC IAM Roles, Terraform State Bootstrap, infra/bootstrap Module, Renovate Config

### Community 35 - "content-checks.ts"
Cohesion: 0.07
Nodes (28): vitest, yaml, vitest@^5.1.2, BLOG_DIR, ROOT, Attrs, findFoldersWithoutArticle(), findHeavyImages() (+20 more)

### Community 36 - "scripts"
Cohesion: 0.17
Nodes (12): scripts, build, check, check:content, dev, format:check, lint, lint:md (+4 more)

### Community 37 - "Approach A: Astro + S3/CloudFront + Terraform + GitHub Actions"
Cohesion: 0.25
Nodes (7): Approach B: Astro + GitHub/Cloudflare Pages, Approach C: Hugo, Portfolio Design Document, Portfolio Implementation Plan, slugifyTag, superpowers:subagent-driven-development, Vigilance Points (edge cases)

### Community 38 - "Article Publishing Workflow (5 steps)"
Cohesion: 0.22
Nodes (6): Deploy on Merge to main, pnpm new:post Script, Article Publishing Workflow (5 steps), Route 53 Hosted Zone, new-post.ts Generator, README, PUBLISHING.md, OPERATIONS.md

### Community 39 - "parcours.astro"
Cohesion: 0.38
Nodes (5): localize(), education, experiences, lang, t

### Community 40 - "2026-12-bienvenue/en.md"
Cohesion: 0.50
Nodes (3): Architecture, No AWS key in GitHub, What's next

### Community 41 - "fr.md"
Cohesion: 0.50
Nodes (3): Architecture, La suite, Pas de clé AWS dans GitHub

### Community 42 - "BaseLayout.astro"
Cohesion: 0.17
Nodes (5): Props, t, Props, t, Props

### Community 43 - "DeployStrip.astro"
Cohesion: 0.28
Nodes (5): Props, summary, t, Props, formatDuration()

### Community 45 - "devDependencies"
Cohesion: 0.11
Nodes (19): @astrojs/check, markdownlint-cli2, prettier, prettier-plugin-astro, remark-parse, tsx, @types/mdast, typescript (+11 more)

### Community 47 - "[lang]/index.astro"
Cohesion: 0.14
Nodes (9): Props, Props, rows, t, Props, t, titleLines, en (+1 more)

### Community 48 - "eslint.config.js"
Cohesion: 0.22
Nodes (8): @eslint/js, eslint-plugin-astro, globals, typescript-eslint, @eslint/js@^10.0.1, eslint-plugin-astro@^3.2.2, globals@^17.14.0, typescript-eslint@^8.74.0

### Community 49 - "@playwright/test"
Cohesion: 0.13
Nodes (7): @axe-core/playwright, @playwright/test, @axe-core/playwright@^4.14.1, @playwright/test@^1.65.1, PAGES, PAGES, VIEWPORTS

### Community 50 - "blog/index.astro"
Cohesion: 0.18
Nodes (6): Props, lang, posts, t, lang, t

### Community 51 - "dependencies"
Cohesion: 0.15
Nodes (13): @astrojs/rss, @fontsource/instrument-serif, @fontsource/martian-mono, @fontsource-variable/anybody, @fontsource-variable/instrument-sans, dependencies, astro@^7.4.13, @astrojs/rss@^4.0.19 (+5 more)

### Community 53 - "projets.astro"
Cohesion: 0.22
Nodes (6): Heading, Props, t, lang, projects, t

### Community 54 - "astro.config.mjs"
Cohesion: 0.19
Nodes (9): @astrojs/sitemap, blogDirs, fallbacks, @astrojs/sitemap@^3.7.6, codeBlockTitle(), codeBlockTransformer, HastNode, TransformerContext (+1 more)

### Community 56 - "Lang"
Cohesion: 0.15
Nodes (10): Props, t, Props, Props, Props, t, links, Props (+2 more)

## Knowledge Gaps
- **24 isolated node(s):** `astro/tsconfigs/strict`, `readingTime`, `Per-language RSS and i18n Sitemap`, `copy() clipboard helper`, `Post row component (s-post)` (+19 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 333 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **10 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `astro` connect `content.config.ts` to `package.json`, `dependencies`, `astro.config.mjs`, `PostLayout.astro`, `useTranslations`?**
  _High betweenness centrality (0.049) - this node is a cross-community bridge._
- **What connects `astro/tsconfigs/strict`, `readingTime`, `Per-language RSS and i18n Sitemap` to the rest of the system?**
  _24 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Composants UI & hébergement` be split into smaller, more focused modules?**
  _Cohesion score 0.11375661375661375 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `content-checks.ts` to `package.json`, `content.config.ts`, `DeployStrip.astro`, `astro.config.mjs`, `blog.ts`, `PostLayout.astro`, `utils.ts`?**
  _High betweenness centrality (0.046) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.125 - nodes in this community are weakly interconnected._
- **Why does `Lang` connect `Lang` to `Header.astro`, `content-checks.ts`, `parcours.astro`, `BaseLayout.astro`, `DeployStrip.astro`, `useTranslations`, `[lang]/index.astro`, `config.ts`, `blog/index.astro`, `projets.astro`, `blog.ts`, `PostLayout.astro`, `utils.ts`, `[lang]/index.astro`, `useTranslations`?**
  _High betweenness centrality (0.033) - this node is a cross-community bridge._
- **Should `content.config.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09971509971509972 - nodes in this community are weakly interconnected._