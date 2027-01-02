---
title: Welcome to my portfolio
description: What you will find on this site, how a page reaches you, and how it is published on AWS with no stored access key.
pubDate: 2026-12-01
updatedDate: 2027-01-02
tags: ['CI/CD', 'AWS', 'Terraform', 'Astro']
---

Welcome! I am Aaron, a software engineer with two years of experience in development, DevOps and CI/CD. This site presents my background and my projects. It is also my training ground: every technical choice is deliberately the one I would make for a real service.

This post is a guided tour. It shows what you can read here, then what happens behind the page in front of you.

## What you will find here

- **[My journey](/en/parcours/)**: my work experience and education, on a timeline.
- **[My projects](/en/projets/)**: their context, my role and the technologies used. Start with LogoScope, a Big Data solution that reconstructs the architecture of a cloud system from its logs.
- **[My certifications](/en/certifications/)**, including AWS Solutions Architect – Associate.
- **[The blog](/en/blog/)**: technical notes, also available as an [RSS feed](/en/rss.xml).

Everything exists in French and English. The button at the top of the page switches to the same page in the other language.

## The site in one diagram

![Diagram: GitHub holds the code and the articles, GitHub Actions checks, builds and publishes them, S3 stores the files, CloudFront delivers them over HTTPS to the visitor. Terraform describes the hosting, Route 53 and ACM provide the domain name and the certificate.](./images/architecture-en.png)

This site is static. [Astro](https://astro.build/) turns the articles and the data into HTML pages once and for all, before they go live. There is no database and no application server to maintain.

Each building block has a single role:

- **GitHub** keeps the code and the content, with their full history.
- **GitHub Actions** checks the changes, builds the pages and publishes them.
- **S3** stores the resulting files.
- **CloudFront** delivers them from a network of servers spread over several countries.
- **Route 53** manages the domain name and **ACM** provides the HTTPS certificate.
- **Terraform** describes all of this hosting as code.

The storage holds nothing unique. If I had to start from scratch, the repository would be enough to rebuild every page.

## What happens when you open a page

![Five-step diagram: find the site with Route 53, secure the exchange over HTTPS, pick the language from the browser, get the page from the CDN or S3, then display it.](./images/visite-en.png)

1. Your browser asks for the site's address. Route 53 points it to CloudFront.
2. The connection is set up over HTTPS. ACM renews the certificate automatically as long as it is in use and its proof of ownership stays in the DNS.
3. If you land on the root of the site, you are redirected to French or English, depending on the first language of your browser. The default is French.
4. CloudFront checks that its copy of the page is up to date. If it is not, it reads the new version from S3.
5. The page arrives ready. All your browser has to do is display it.

The site sets no cookies, hence no consent banner. It also follows the light or dark theme of your system.

## What happens when I publish

An article is a plain Markdown file stored in the repository. To put it online, I follow the same route as for code:

1. I write the article on a branch and open a pull request.
2. Automated checks verify the format, internal links, alternative text on images, accessibility and performance.
3. When everything is green, I merge.
4. I launch the deployment. The pages are rebuilt, sent to S3, then the cache is refreshed.
5. Finally, the pipeline queries the live site to confirm that it responds correctly.

I do not need to open the AWS console. And if something goes wrong with a release, I revert the change in Git and redeploy the previous state.

## No AWS key in GitHub

To publish, GitHub Actions must be able to write to AWS. The most direct solution would be to create an access key and save it in GitHub. But such a key stays valid until someone revokes it: if it leaks, it also works for whoever finds it.

This site uses OpenID Connect (OIDC) instead:

1. On each run, GitHub issues the pipeline a signed token that describes where it comes from.
2. AWS checks this token against conditions set in advance.
3. If everything matches, AWS grants temporary access, limited to what the task needs.

So there is no AWS key to protect, rotate or forget in a corner.

## Storage that is never public

People often equate "a site hosted on S3" with "a public bucket". That is not required. Here, only CloudFront can read the files, through an Origin Access Control, and Terraform explicitly closes all public access:

```hcl
resource "aws_s3_bucket_public_access_block" "site" {
  bucket                  = aws_s3_bucket.site.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}
```

These four lines complement each other. The two `block_*` options reject new rules that would make the content public. The other two neutralise any that might already exist. A single configuration mistake is therefore not enough to expose the storage.

## Infrastructure you can review

I could have created all this with a few clicks in the AWS console. With Terraform, I gain three things:

- **A record**: every change has a date, an author and a reason.
- **A review**: Terraform announces what it will create, change or delete before doing it.
- **A memory**: in six months, the code will still say how the site is built.

It takes longer at first. For a site of a few pages, you could even call it excessive. But that is precisely what I want to practise and show here.

## What's next

I will publish notes here about my projects, my certifications and what I learn along the way. A question, a comment or a mistake to report? [Get in touch](/en/contact/).

To dig deeper into the mechanisms mentioned in this post:

- [OpenID Connect in GitHub Actions](https://docs.github.com/en/actions/concepts/security/openid-connect)
- [Restricting access to an S3 origin with CloudFront](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/private-content-restricting-access-to-s3.html)
- [S3 public access block settings](https://docs.aws.amazon.com/AmazonS3/latest/API/API_PublicAccessBlockConfiguration.html)
- [Renewal of DNS-validated ACM certificates](https://docs.aws.amazon.com/acm/latest/userguide/dns-renewal-validation.html)
