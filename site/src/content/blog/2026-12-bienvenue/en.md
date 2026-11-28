---
title: Welcome to my portfolio
description: How this static site is built and deployed on AWS, with no stored access key.
pubDate: 2026-12-01
tags: ['CI/CD', 'AWS']
---

This portfolio is a static site generated with Astro. It is also my training ground: every technical choice is deliberately the one I would make for a real service.

## Architecture

![Diagram: GitHub, GitHub Actions with OIDC, private S3 bucket, CloudFront, visitor](./images/architecture.png)

Pages are built by GitHub Actions, uploaded to a private S3 bucket and served by CloudFront. Route 53 handles DNS and ACM provides the HTTPS certificate. All the infrastructure is described with Terraform.

## No AWS key in GitHub

The deployment workflow authenticates with OIDC: GitHub Actions exchanges its short-lived token for an IAM role limited to the site bucket and CloudFront invalidation. No AWS secret is stored in the repository.

The bucket is never public. CloudFront reaches it through an Origin Access Control, and a public access block is declared in Terraform:

```hcl
resource "aws_s3_bucket_public_access_block" "site" {
  bucket                  = aws_s3_bucket.site.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}
```

## What's next

I will publish notes here about my projects, my certifications and what I learn along the way.
