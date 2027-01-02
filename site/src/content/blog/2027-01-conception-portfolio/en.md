---
title: Designing a portfolio like a real service
description: Why this site has no server and no database, and where the rigour went instead, from typed content to going live.
pubDate: 2027-01-02
tags: ['Architecture', 'Astro', 'CI/CD', 'AWS']
---

A portfolio is a handful of pages and a few articles. You can put one online in an evening. The real question comes later: in two years, will publishing an article still be this easy?

That question drove the design of this site. I already introduced its hosting in [the welcome post](/en/blog/bienvenue/). Here I talk about the choices: what I removed, what I kept, and what it costs.

## Start with what would make the project fail

The design document of this site contains a list of anti-goals, meaning what would make the project fail even if the site worked:

- publishing that requires touching the code or running a command by hand on AWS;
- oversized infrastructure, with servers or a database to maintain;
- a fragile pipeline that breaks regularly because of poorly maintained dependencies.

Those three lines already point to an answer. In _Code Simplicity_, Max Kanat-Alexander argues that the effort of maintenance weighs more than the effort of implementation. For a site run by one person, that is the deciding criterion. That left four options to compare:

- **Astro on S3 and CloudFront, described with Terraform.** Typed content, a fast site and infrastructure to show, at the price of a longer setup.
- **Astro on GitHub Pages or Cloudflare Pages.** Free and online in an evening, but little DevOps material.
- **Hugo.** A single binary, stable and fast. Its Go templates feel less natural when you come from JavaScript.
- **A CMS or a containerised application.** An editing interface and dynamic pages, hence maintenance for a need I do not have.

I picked the first one because this site is also a demonstration. If your only goal is to write, take the second. The articles are plain Markdown files: they do not depend on the host and can move.

## Two paths that only meet at the storage

![Diagram: publishing goes from the Markdown article to the build through a pull request and checks, then uploads the files to private S3 storage. Visiting goes from the browser to the CloudFront CDN, which reads those files.](./images/architecture-en.png)

The site has two lives. Publishing is rare and complex: it validates, compiles and optimises images. Visiting is frequent and simple: the CDN returns a file that is already there.

So no application runs to answer a visitor. The only logic executed on demand is a small function at the CDN level, which picks the language and normalises addresses. Everything else is decided at build time. A template or content error therefore shows up while publishing, in front of me, and not during a visit.

## Content is typed data

An article is a Markdown file; a job or a project is a YAML file. Each type of content has a [Zod](https://zod.dev/) schema, checked by Astro. Here is the one for articles, slightly shortened:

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

The `refine` is the interesting part. It does not express a type but an editorial rule: no cover image without alternative text. An accessibility guideline written in documentation gets forgotten. Written in a schema, it blocks publishing.

The schema only sees the file header, though. For images placed in the body of the article, a script walks the Markdown syntax tree and fails as soon as an image has no description.

## Bilingual, even when a translation is missing

Everything exists in French and English, but the two languages are not stored the same way everywhere:

- **Short texts** (jobs, projects): both versions sit next to each other in the same file, and both are required. That way, one is not updated while the other is forgotten.
- **Articles**: one file per language, in the same folder, and a single language is enough to publish.

If a translation is missing, the page shows the available version. The rule fits in a few lines:

```ts title="src/lib/blog.ts (simplified)"
type Lang = 'fr' | 'en';
const LANGS: Lang[] = ['fr', 'en'];

function resolvePost<T>(versions: Partial<Record<Lang, T>>, lang: Lang) {
  const shownLang = versions[lang] ? lang : LANGS.find((l) => versions[l]);
  if (!shownLang) return undefined;
  return { entry: versions[shownLang], shownLang, isFallback: shownLang !== lang };
}
```

The `isFallback` field has effects in several places. A banner tells the reader, the canonical URL points to the original version, and the fallback page stays out of the sitemap. Without that, a search engine would see two addresses for the same text.

The sitemap also hid a trap: its integration is configured before the content collections are available. The folders therefore have to be read again from disk. Both reads share the same function to compute an article's address, which keeps them from drifting apart.

## Almost no JavaScript

Apart from audience measurement, the site ships two scripts: the copy button on code blocks and the tag filter. Together they weigh less than 2 KB before compression. Without JavaScript, tags remain links to static pages, and switching language is an ordinary link.

Even the deployment strip on the home page is static. Durations are collected during publishing, written to a JSON file, then baked into the HTML.

This restraint makes it easier to adopt a content security policy (CSP) that refuses inline scripts. The build still has to follow, because Astro inlines small scripts and small stylesheets into the HTML by default:

```js title="astro.config.mjs (excerpt)"
export default defineConfig({
  build: { inlineStylesheets: 'never' },
  vite: { build: { assetsInlineLimit: 0 } },
});
```

Adding the header takes one line. Producing pages that comply with it is a build constraint, and it is better to set it from the start.

## Updating without serving a broken page

A static site is updated file by file. For a few seconds the old and new versions coexist, and the order of operations matters.

![Three-step diagram: add the new files, replace the HTML pages, then invalidate the pages on the CDN. At each step, both the old and the new page find their files.](./images/mise-en-ligne-en.png)

Styles, scripts, fonts and optimised images carry a fingerprint of their content in their name. A changed file therefore gets a new name, and the browser can keep the old one for a very long time without risk. HTML pages keep the same address, so they are revalidated on each visit.

Fingerprinted files go first, then the pages that use them. In the reverse order, a visitor could receive a page whose stylesheet does not exist yet. Old files are not deleted, because a page that is already open may still request them. The trade-off is that they pile up in the storage and will need a clean-up one day.

## The rigour lives in the pipeline

![Diagram: a pull request goes through four families of checks (form, content, behaviour, budgets), then a review and a merge. Going live is triggered on purpose and ends with a smoke test on the live site.](./images/pipeline-en.png)

With no server to watch, the effort goes into what happens before going live. An article follows the same route as a code change: a pull request, checks, a merge.

Three settings strike me as more useful than the list of tools:

- **The qualities of the site are thresholds, not intentions.** A Lighthouse score below 95 in any of the four categories, or a tested page over 200 KB, fails the pull request.
- **A dead external link warns without blocking.** Another site's outage should not stop me from publishing. A broken internal link does block.
- **The final test also checks a failure.** After going live, the pipeline requests a few real pages and one that does not exist. That one must answer 404.

## Security by subtraction

Most of this site's protections are absences. It has no application server, no database, no form, no user account and no cookie: all things I do not have to defend.

For what remains, I stick to three principles that hold for any site of this kind:

1. The storage is never public; only the CDN can read it.
2. No permanent key lies around in the publishing pipeline. [OpenID Connect](https://docs.github.com/en/actions/concepts/security/openid-connect) provides temporary access for each run.
3. Permissions are separate: publishing an article does not grant the right to change the infrastructure.

That does not make a static site invulnerable. The risk moves to the dependencies, the accounts and the publishing pipeline, and that is where the attention should go.

I deliberately stop at the principles. A site's security must not rest on keeping its architecture secret, but its exact identifiers and settings would teach the reader nothing.

## What this architecture cannot do

- **Nothing dynamic.** Comments or a form would need an extra service.
- **No preview environment.** A pull request is reviewed locally, not at a temporary address. This is a scope decision for the first version.
- **A real entry cost.** Terraform, permissions and the pipeline are far more work than turnkey hosting.

The last point matters most. This architecture makes sense if infrastructure is part of what you want to show or learn. Otherwise, keep the typed content and the checks, and leave the hosting to someone else: most of this article still applies.

## Further reading

- [Astro content collections](https://docs.astro.build/en/guides/content-collections/)
- [Restricting access to an S3 origin with CloudFront](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/private-content-restricting-access-to-s3.html)
- [HTTP caching explained by MDN](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Caching)
- Max Kanat-Alexander, _Code Simplicity: The Science of Software Development_, O'Reilly, 2012
