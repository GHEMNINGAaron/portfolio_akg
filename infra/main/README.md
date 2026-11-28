# Terraform hosting stack

Route 53 zone, ACM certificate (us-east-1, DNS validation), private versioned S3 bucket,
CloudFront (OAC, viewer-request function, security headers, `/404.html` for 403 and 404)
and a monthly budget. It creates no IAM role or policy: it is applied by
`portfolio-terraform-apply` (see `infra/bootstrap`).

## Configure and init

```sh
cd infra/main
cp terraform.tfvars.example terraform.tfvars   # git-ignored, personal values
terraform init -backend-config="bucket=<state bucket>" -backend-config="region=<aws_region>"
```

`site_bucket_name` must equal the value used in `infra/bootstrap`. `budget_email` is
sensitive. `analytics_origins` stays empty until an audience tool is chosen; its origins
are appended to the CSP `script-src` and `connect-src`.

## First apply order

Certificate validation needs the zone to be delegated. Apply the zone first, copy the
`name_servers` output to the registrar, then apply everything:

```sh
terraform apply -target=aws_route53_zone.site
terraform apply
```

## Validation (static, no AWS access)

```sh
node --test "infra/tests/*.test.mjs"
terraform -chdir=infra/main init -backend=false
terraform -chdir=infra/main validate
terraform fmt -check -recursive infra
tflint --chdir=infra/main --config=../.tflint.hcl --init
tflint --chdir=infra/main --config=../.tflint.hcl
trivy config infra/main
```

## Rollback

`terraform destroy` removes the stack (the bucket must be emptied first). The site build
is reproducible from git, so the bucket content is disposable. Reverting the registrar
name servers restores the previous DNS.
