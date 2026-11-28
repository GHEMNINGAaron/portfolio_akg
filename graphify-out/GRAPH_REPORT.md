# Graph Report - portfolio_akg  (2026-11-28)

## Corpus Check
- 4 files · ~14,276 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 97 nodes · 124 edges · 11 communities (7 shown, 4 thin omitted)
- Extraction: 77% EXTRACTED · 23% INFERRED · 0% AMBIGUOUS · INFERRED: 28 edges (avg confidence: 0.9)
- Token cost: 245,057 input · 0 output

## Graph Freshness
- Built from commit: `4999eeee`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Contenu bilingue & blog
- Composants UI & hébergement
- Infra AWS & Terraform
- Design system Vendredi soir
- CI qualité & tokens
- Publication & domaine
- Approches & plan
- Switch de langue
- Analytics
- Bouton
- Tag / filtre

## God Nodes (most connected - your core abstractions)
1. `Mockup pages (Accueil, Parcours, Projets, Certifications, Blog, Article, Contact, 404)` - 10 edges
2. `AWS Static Hosting Architecture` - 7 edges
3. `House of Giants (reference site)` - 6 edges
4. `Approach A: Astro + S3/CloudFront + Terraform + GitHub Actions` - 6 edges
5. `Blog Logic (groupPosts, resolvePost, listPosts)` - 5 edges
6. `Blog Pages and PostLayout` - 5 edges
7. `DeployCard pipeline component (s-pipe)` - 5 edges
8. `CloudFront Distribution` - 5 edges
9. `Design tokens (tokens.css CSS variables)` - 5 edges
10. `Direction Vendredi soir (70/30)` - 5 edges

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

## Communities (11 total, 4 thin omitted)

### Community 0 - "Contenu bilingue & blog"
Cohesion: 0.15
Nodes (17): Article Frontmatter, Bilingual FR/EN Routing, File-based Content Organization, profile.yaml, Tagline: Ship on Friday. Sleep on Friday., Untranslated Article Fallback, Zod Content Collections, BaseLayout + Seo Component (+9 more)

### Community 1 - "Composants UI & hébergement"
Cohesion: 0.18
Nodes (15): Astro components (zero client JS), AWS static hosting (S3 private + CloudFront OAC + ACM, Terraform), CertBadge component (s-cert, Credly verification), CodeBlock component (Shiki + copy), copy() clipboard helper, DeployCard pipeline component (s-pipe), GitHub Actions CI/CD with OIDC (no stored AWS keys), Mockup pages (Accueil, Parcours, Projets, Certifications, Blog, Article, Contact, 404) (+7 more)

### Community 2 - "Infra AWS & Terraform"
Cohesion: 0.11
Nodes (20): ACM Certificate (us-east-1), AWS Budgets Alert, AWS Static Hosting Architecture, CloudFront Distribution, CloudFront Function Language Redirect, Deploy on Merge to main, GitHub Actions OIDC IAM Roles, pnpm new:post Script (+12 more)

### Community 3 - "Design system Vendredi soir"
Cohesion: 0.24
Nodes (10): Portfolio Aaron UI Kit, Aristide Wafo (reference portfolio), Color palette (paper, ink, pine, signal...), Commit trail scroll animation, Design tokens (tokens.css CSS variables), House of Giants (reference site), Light/dark theme (vendredi apres-midi / vendredi soir), Sleeping moon mascot (+2 more)

### Community 4 - "CI qualité & tokens"
Cohesion: 0.20
Nodes (11): Article Images via astro:assets, Astro, PR CI Checks, Quality Targets (Lighthouse >= 95, WCAG 2.1 AA), check:content (findImagesWithoutAlt, findHeavyImages), DeployStrip + writeDeployInfo, design-system/tokens.css, infra-plan.yml Workflow (+3 more)

### Community 6 - "Approches & plan"
Cohesion: 0.25
Nodes (7): Approach B: Astro + GitHub/Cloudflare Pages, Approach C: Hugo, Portfolio Design Document, Portfolio Implementation Plan, slugifyTag, superpowers:subagent-driven-development, Vigilance Points (edge cases)

### Community 7 - "Switch de langue"
Cohesion: 0.67
Nodes (3): Banner component (untranslated article, s-banner), Bilingual FR/EN site, LangSwitch component (s-lang)

## Knowledge Gaps
- **23 isolated node(s):** `Tagline: Ship on Friday. Sleep on Friday.`, `readingTime`, `Per-language RSS and i18n Sitemap`, `copy() clipboard helper`, `Post row component (s-post)` (+18 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 27 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `AWS Static Hosting Architecture` connect `Infra AWS & Terraform` to `Approches & plan`?**
  _High betweenness centrality (0.107) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `AWS Static Hosting Architecture` (e.g. with `Anti-objectives` and `infra/main Hosting Stack`) actually correct?**
  _`AWS Static Hosting Architecture` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `Tagline: Ship on Friday. Sleep on Friday.`, `readingTime`, `Per-language RSS and i18n Sitemap` to the rest of the system?**
  _23 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Infra AWS & Terraform` be split into smaller, more focused modules?**
  _Cohesion score 0.10507246376811594 - nodes in this community are weakly interconnected._
- **Why does `Blog Pages and PostLayout` connect `Contenu bilingue & blog` to `CI qualité & tokens`, `Approches & plan`?**
  _High betweenness centrality (0.091) - this node is a cross-community bridge._
- **Why does `Approach A: Astro + S3/CloudFront + Terraform + GitHub Actions` connect `Approches & plan` to `Infra AWS & Terraform`, `CI qualité & tokens`?**
  _High betweenness centrality (0.090) - this node is a cross-community bridge._