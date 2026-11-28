#!/usr/bin/env bash
# Publishes a built site to S3 and invalidates the CloudFront HTML paths.
# Usage: deploy-sync.sh <dist> <bucket> <distribution_id>
# Needs AWS credentials in the environment (OIDC role of the deploy workflow).
set -euo pipefail

if [ "$#" -ne 3 ]; then
  echo "usage: $0 <dist> <bucket> <distribution_id>" >&2
  exit 2
fi

dist="${1%/}"
bucket="$2"
distribution_id="$3"

if [ ! -d "$dist/_astro" ] || [ ! -f "$dist/404.html" ]; then
  echo "error: $dist does not look like a built site (missing _astro/ or 404.html)" >&2
  exit 1
fi
if [ -z "$bucket" ] || [ -z "$distribution_id" ]; then
  echo "error: bucket and distribution_id must not be empty" >&2
  exit 1
fi

# 1) Fingerprinted assets first: immutable, so a long cache is safe, and they must exist
#    before any HTML that references them goes live. No --delete: pages still cached by
#    browsers or CloudFront may reference the previous assets.
aws s3 sync "$dist/_astro" "s3://$bucket/_astro" \
  --cache-control "public,max-age=31536000,immutable"

# 2) Everything else, revalidated on every request. --delete removes pages that no longer exist.
aws s3 sync "$dist" "s3://$bucket" \
  --delete \
  --exclude "_astro/*" \
  --cache-control "public,max-age=0,must-revalidate"

# 3) Invalidate the HTML paths only (/_astro/* is immutable and never invalidated). CloudFront treats
#    * as a wildcard only in the last position; the RSS files live under /fr/ and /en/.
aws cloudfront create-invalidation \
  --distribution-id "$distribution_id" \
  --paths "/" "/fr/*" "/en/*" "/404.html" "/sitemap*" "/robots.txt"
