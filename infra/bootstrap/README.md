# Terraform bootstrap

Creates, once, the pieces every other stack depends on:

- the private, versioned, encrypted S3 bucket that stores the Terraform state;
- the GitHub OIDC identity provider (no AWS key is ever stored in GitHub);
- three IAM roles assumed by GitHub Actions:

| Role                        | Assumed by (OIDC `sub`)                                                                  | Can do                                                                                                 |
| --------------------------- | ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `portfolio-deploy`          | `refs/heads/master`                                                                       | `s3:ListBucket`, `s3:PutObject`, `s3:DeleteObject` on the site bucket, `cloudfront:CreateInvalidation` |
| `portfolio-terraform-plan`  | `pull_request`                                                                           | `ReadOnlyAccess`, read the state bucket (run `terraform plan -lock=false`)                             |
| `portfolio-terraform-apply` | environment `production`                                                                 | site bucket, CloudFront, ACM (us-east-1), Route 53 zone and records of the domain, Budgets (no IAM write; state access limited to the `main/` prefix) |

The apply role cannot modify the three roles above (explicit deny), so it cannot widen its own permissions.

## Why the state of this module is local

The state bucket is created by this module, so it cannot hold its own state
before it exists. The bootstrap state stays on the admin's machine
(`terraform.tfstate`, git-ignored). Back it up, or migrate it once the bucket
exists (below). Everything else (`infra/main`) uses the bucket as its backend,
with S3 native locking (`use_lockfile = true`) under the key prefix `main/`, so no DynamoDB table is needed. Plans on pull requests run with `-lock=false`.

## Run it

Prerequisites: Terraform >= 1.10, an AWS admin profile, and AWS credentials
exported for it (`AWS_PROFILE=<admin-profile>`).

Personal values are never committed. Copy the example and fill it in:

```sh
cd infra/bootstrap
cp terraform.tfvars.example terraform.tfvars   # git-ignored
```

`state_bucket_name`, `site_bucket_name` and `domain_name` have no defaults.
If the account already has a GitHub OIDC provider, add `create_oidc_provider = false`.

Then a single apply, with the admin profile:

```sh
terraform init
terraform apply
```

## Where to copy the outputs

In the GitHub repository, Settings, Secrets and variables, Actions, Variables:

| Output            | GitHub repository variable |
| ----------------- | -------------------------- |
| `deploy_role_arn` | `AWS_DEPLOY_ROLE_ARN`      |
| `plan_role_arn`   | `AWS_PLAN_ROLE_ARN`        |
| `apply_role_arn`  | `AWS_APPLY_ROLE_ARN`       |
| `state_bucket`    | `TF_STATE_BUCKET`          |

Also create the GitHub environment `production`. This step is required for
security: the OIDC `sub` of an environment job (`environment:production`) does
not carry the branch, so the branch is enforced by the environment itself.
Settings, Environments, `production`: set "Deployment branches and tags" to
"Selected branches and tags" with `master` only, and add required reviewers.
Without this rule, any branch could deploy through the apply role. The deploy
role is not tied to the environment: it trusts only the `refs/heads/master` sub,
so content deploys need no approval (only infra applies do). `deploy.yml` is
started by hand.

The plan role has `ReadOnlyAccess`, so any same-repository pull request branch
can read S3 objects, including the Terraform state. This is acceptable for a
solo repository; fork pull requests never get credentials.

## Optional: move the bootstrap state into the bucket

Add a backend block (for example in a `backend.tf` kept out of git, or passed
with `-backend-config`):

```hcl
terraform {
  backend "s3" {
    bucket       = "<state_bucket output>"
    key          = "bootstrap/terraform.tfstate"
    region       = "eu-west-3"
    use_lockfile = true
  }
}
```

then run `terraform init -migrate-state` and answer `yes`. Keep the local
`terraform.tfstate` until the migration is confirmed.

## Validation (static, no AWS access)

From the repository root:

```sh
terraform -chdir=infra/bootstrap init -backend=false
terraform -chdir=infra/bootstrap validate
terraform fmt -check -recursive infra
tflint --chdir=infra/bootstrap --config=../.tflint.hcl --init
tflint --chdir=infra/bootstrap --config=../.tflint.hcl
trivy config infra/bootstrap
```

## Rollback

`terraform destroy` removes the roles and provider. The state bucket is
versioned and not empty once other stacks use it: destroying it requires
emptying it first, which is deliberate.
