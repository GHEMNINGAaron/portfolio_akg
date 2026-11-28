data "aws_caller_identity" "current" {}

locals {
  account_id = data.aws_caller_identity.current.account_id

  github_oidc_url = "token.actions.githubusercontent.com"

  # OIDC `sub` claims accepted by each role. Pushes to master and jobs bound to
  # the `production` environment may deploy; pull requests may only plan.
  sub_master     = "repo:${var.github_repository}:ref:refs/heads/master"
  sub_production = "repo:${var.github_repository}:environment:production"
  sub_pull_req   = "repo:${var.github_repository}:pull_request"

  site_bucket_arn  = "arn:aws:s3:::${var.site_bucket_name}"
  state_bucket_arn = "arn:aws:s3:::${var.state_bucket_name}"

  # The distribution does not exist yet (infra/main creates it): scope by account pattern.
  cloudfront_distribution_arn = "arn:aws:cloudfront::${local.account_id}:distribution/*"
}

# ---------------------------------------------------------------------------
# Terraform state bucket
# ---------------------------------------------------------------------------

resource "aws_s3_bucket" "state" {
  bucket = var.state_bucket_name

  lifecycle {
    prevent_destroy = true
  }
}

resource "aws_s3_bucket_versioning" "state" {
  bucket = aws_s3_bucket.state.id

  versioning_configuration {
    status = "Enabled"
  }
}

#trivy:ignore:AVD-AWS-0132 SSE-S3 (AES256) is chosen on purpose: no KMS key to run and pay for on a personal state bucket; the bucket is private and TLS-only.
resource "aws_s3_bucket_server_side_encryption_configuration" "state" {
  bucket = aws_s3_bucket.state.id

  rule {
    apply_server_side_encryption_by_default {
      sse_algorithm = "AES256"
    }
  }
}

resource "aws_s3_bucket_public_access_block" "state" {
  bucket = aws_s3_bucket.state.id

  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

resource "aws_s3_bucket_ownership_controls" "state" {
  bucket = aws_s3_bucket.state.id

  rule {
    object_ownership = "BucketOwnerEnforced"
  }
}

resource "aws_s3_bucket_lifecycle_configuration" "state" {
  bucket = aws_s3_bucket.state.id

  rule {
    id     = "expire-old-state-versions"
    status = "Enabled"

    filter {}

    noncurrent_version_expiration {
      noncurrent_days = 90
    }

    abort_incomplete_multipart_upload {
      days_after_initiation = 7
    }
  }

  depends_on = [aws_s3_bucket_versioning.state]
}

data "aws_iam_policy_document" "state_bucket" {
  statement {
    sid     = "DenyInsecureTransport"
    effect  = "Deny"
    actions = ["s3:*"]
    resources = [
      aws_s3_bucket.state.arn,
      "${aws_s3_bucket.state.arn}/*",
    ]

    principals {
      type        = "*"
      identifiers = ["*"]
    }

    condition {
      test     = "Bool"
      variable = "aws:SecureTransport"
      values   = ["false"]
    }
  }
}

resource "aws_s3_bucket_policy" "state" {
  bucket = aws_s3_bucket.state.id
  policy = data.aws_iam_policy_document.state_bucket.json

  depends_on = [aws_s3_bucket_public_access_block.state]
}

# ---------------------------------------------------------------------------
# GitHub OIDC provider
# ---------------------------------------------------------------------------

resource "aws_iam_openid_connect_provider" "github" {
  count = var.create_oidc_provider ? 1 : 0

  url            = "https://${local.github_oidc_url}"
  client_id_list = ["sts.amazonaws.com"]
}

data "aws_iam_openid_connect_provider" "github" {
  count = var.create_oidc_provider ? 0 : 1

  url = "https://${local.github_oidc_url}"
}

locals {
  oidc_provider_arn = var.create_oidc_provider ? aws_iam_openid_connect_provider.github[0].arn : data.aws_iam_openid_connect_provider.github[0].arn
}

data "aws_iam_policy_document" "trust_deploy" {
  statement {
    actions = ["sts:AssumeRoleWithWebIdentity"]

    principals {
      type        = "Federated"
      identifiers = [local.oidc_provider_arn]
    }

    condition {
      test     = "StringEquals"
      variable = "${local.github_oidc_url}:aud"
      values   = ["sts.amazonaws.com"]
    }

    condition {
      test     = "StringEquals"
      variable = "${local.github_oidc_url}:sub"
      values   = [local.sub_master, local.sub_production]
    }
  }
}

data "aws_iam_policy_document" "trust_plan" {
  statement {
    actions = ["sts:AssumeRoleWithWebIdentity"]

    principals {
      type        = "Federated"
      identifiers = [local.oidc_provider_arn]
    }

    condition {
      test     = "StringEquals"
      variable = "${local.github_oidc_url}:aud"
      values   = ["sts.amazonaws.com"]
    }

    condition {
      test     = "StringEquals"
      variable = "${local.github_oidc_url}:sub"
      values   = [local.sub_pull_req]
    }
  }
}

data "aws_iam_policy_document" "trust_apply" {
  statement {
    actions = ["sts:AssumeRoleWithWebIdentity"]

    principals {
      type        = "Federated"
      identifiers = [local.oidc_provider_arn]
    }

    condition {
      test     = "StringEquals"
      variable = "${local.github_oidc_url}:aud"
      values   = ["sts.amazonaws.com"]
    }

    condition {
      test     = "StringEquals"
      variable = "${local.github_oidc_url}:sub"
      values   = [local.sub_production]
    }
  }
}

# ---------------------------------------------------------------------------
# Role: site deploy
# ---------------------------------------------------------------------------

resource "aws_iam_role" "deploy" {
  name               = "portfolio-deploy"
  description        = "Site deploy from GitHub Actions: sync to the site bucket and invalidate CloudFront."
  assume_role_policy = data.aws_iam_policy_document.trust_deploy.json
}

data "aws_iam_policy_document" "deploy" {
  statement {
    sid       = "ListSiteBucket"
    actions   = ["s3:ListBucket"]
    resources = [local.site_bucket_arn]
  }

  statement {
    sid       = "WriteSiteObjects"
    actions   = ["s3:PutObject", "s3:DeleteObject"]
    resources = ["${local.site_bucket_arn}/*"]
  }

  statement {
    sid       = "InvalidateCloudFront"
    actions   = ["cloudfront:CreateInvalidation"]
    resources = [local.cloudfront_distribution_arn]
  }
}

resource "aws_iam_role_policy" "deploy" {
  name   = "deploy"
  role   = aws_iam_role.deploy.id
  policy = data.aws_iam_policy_document.deploy.json
}

# ---------------------------------------------------------------------------
# Role: terraform plan (read-only)
# ---------------------------------------------------------------------------

resource "aws_iam_role" "plan" {
  name               = "portfolio-terraform-plan"
  description        = "Read-only terraform plan on pull requests."
  assume_role_policy = data.aws_iam_policy_document.trust_plan.json
}

resource "aws_iam_role_policy_attachment" "plan_read_only" {
  role       = aws_iam_role.plan.name
  policy_arn = "arn:aws:iam::aws:policy/ReadOnlyAccess"
}

data "aws_iam_policy_document" "plan_state" {
  statement {
    sid       = "ListStateBucket"
    actions   = ["s3:ListBucket", "s3:GetBucketVersioning"]
    resources = [local.state_bucket_arn]
  }

  statement {
    sid       = "ReadState"
    actions   = ["s3:GetObject"]
    resources = ["${local.state_bucket_arn}/*"]
  }

}

resource "aws_iam_role_policy" "plan_state" {
  name   = "state-read-and-lock"
  role   = aws_iam_role.plan.id
  policy = data.aws_iam_policy_document.plan_state.json
}

# ---------------------------------------------------------------------------
# Role: terraform apply (infra/main)
# ---------------------------------------------------------------------------

resource "aws_iam_role" "apply" {
  name               = "portfolio-terraform-apply"
  description        = "terraform apply for infra/main, bound to the production environment."
  assume_role_policy = data.aws_iam_policy_document.trust_apply.json
}

data "aws_iam_policy_document" "apply" {
  statement {
    sid       = "StateBucket"
    actions   = ["s3:ListBucket", "s3:GetBucketVersioning"]
    resources = [local.state_bucket_arn]
  }

  statement {
    sid       = "StateObjects"
    actions   = ["s3:GetObject", "s3:PutObject", "s3:DeleteObject"]
    resources = ["${local.state_bucket_arn}/main/*"]
  }

  statement {
    sid = "SiteBucketConfig"
    actions = [
      "s3:CreateBucket",
      "s3:DeleteBucket*",
      "s3:ListBucket",
      "s3:ListBucketVersions",
      "s3:GetBucket*",
      "s3:PutBucket*",
      "s3:GetEncryptionConfiguration",
      "s3:PutEncryptionConfiguration",
      "s3:GetLifecycleConfiguration",
      "s3:PutLifecycleConfiguration",
      "s3:GetAccelerateConfiguration",
      "s3:GetReplicationConfiguration",
    ]
    resources = [local.site_bucket_arn]
  }

  statement {
    sid = "SiteBucketObjects"
    actions = [
      "s3:GetObject",
      "s3:GetObjectVersion",
      "s3:PutObject",
      "s3:DeleteObject",
      "s3:DeleteObjectVersion",
    ]
    resources = ["${local.site_bucket_arn}/*"]
  }

  #trivy:ignore:AVD-AWS-0057 cloudfront:* is limited to this account's CloudFront resources (distribution, OAC, functions, policies); ARNs do not exist before infra/main runs.
  statement {
    sid       = "CloudFront"
    actions   = ["cloudfront:*"]
    resources = ["arn:aws:cloudfront::${local.account_id}:*"]
  }

  # Per the Service Authorization Reference (CloudFront), these actions list no resource
  # type, so an ARN-scoped statement can never allow them: Create* of distributions, cache
  # policies, origin access controls, response headers policies and functions, and the
  # List* calls the AWS provider makes. Everything else stays scoped above.
  statement {
    sid = "CloudFrontNoResourceLevel"
    actions = [
      "cloudfront:CreateDistribution",
      "cloudfront:CreateDistributionWithTags",
      "cloudfront:CreateCachePolicy",
      "cloudfront:CreateOriginAccessControl",
      "cloudfront:CreateResponseHeadersPolicy",
      "cloudfront:CreateFunction",
      "cloudfront:ListDistributions",
      "cloudfront:ListCachePolicies",
      "cloudfront:ListOriginAccessControls",
      "cloudfront:ListResponseHeadersPolicies",
      "cloudfront:ListFunctions",
    ]
    resources = ["*"]
  }

  # CloudFront only accepts certificates from us-east-1.
  statement {
    sid = "Certificates"
    actions = [
      "acm:DescribeCertificate",
      "acm:DeleteCertificate",
      "acm:AddTagsToCertificate",
      "acm:RemoveTagsFromCertificate",
      "acm:ListTagsForCertificate",
    ]
    resources = ["arn:aws:acm:us-east-1:${local.account_id}:certificate/*"]
  }

  # acm:RequestCertificate lists no resource type (Service Authorization Reference, ACM),
  # so it needs "*"; the region condition keeps it to the CloudFront region.
  statement {
    sid       = "CertificatesRequest"
    actions   = ["acm:RequestCertificate"]
    resources = ["*"]

    condition {
      test     = "StringEquals"
      variable = "aws:RequestedRegion"
      values   = ["us-east-1"]
    }
  }

  statement {
    sid = "DnsReadRecords"
    actions = [
      "route53:ListResourceRecordSets",
      "route53:GetHostedZone",
      "route53:ListTagsForResource",
      "route53:GetDNSSEC",
      "route53:DeleteHostedZone",
      "route53:ChangeTagsForResource",
      "route53:UpdateHostedZoneComment",
    ]
    resources = ["arn:aws:route53:::hostedzone/*"]
  }

  # Record changes are limited to the site domain and its subdomains.
  statement {
    sid       = "DnsChangeSiteRecords"
    actions   = ["route53:ChangeResourceRecordSets"]
    resources = ["arn:aws:route53:::hostedzone/*"]

    condition {
      test     = "ForAllValues:StringLike"
      variable = "route53:ChangeResourceRecordSetsNormalizedRecordNames"
      values   = [var.domain_name, "*.${var.domain_name}"]
    }
  }

  statement {
    sid       = "DnsChangeStatus"
    actions   = ["route53:GetChange"]
    resources = ["arn:aws:route53:::change/*"]
  }

  # These calls do not support resource-level permissions.
  statement {
    sid       = "DnsLookup"
    actions   = ["route53:CreateHostedZone", "route53:ListHostedZones", "route53:ListHostedZonesByName"]
    resources = ["*"]
  }

  #trivy:ignore:AVD-AWS-0057 budgets:* is limited to budgets of this account.
  statement {
    sid       = "Budgets"
    actions   = ["budgets:*"]
    resources = ["arn:aws:budgets::${local.account_id}:budget/*"]
  }

  # Defense in depth: infra/main creates no IAM resources; even if IAM read or
  # write grants are added later, the three roles created here stay untouchable.
  statement {
    sid    = "DenyBootstrapRoleChanges"
    effect = "Deny"
    actions = [
      "iam:DeleteRole",
      "iam:UpdateRole",
      "iam:UpdateAssumeRolePolicy",
      "iam:PutRolePolicy",
      "iam:DeleteRolePolicy",
      "iam:AttachRolePolicy",
      "iam:DetachRolePolicy",
    ]
    resources = [
      aws_iam_role.deploy.arn,
      aws_iam_role.plan.arn,
      aws_iam_role.apply.arn,
    ]
  }
}

resource "aws_iam_role_policy" "apply" {
  name   = "apply-infra-main"
  role   = aws_iam_role.apply.id
  policy = data.aws_iam_policy_document.apply.json
}
