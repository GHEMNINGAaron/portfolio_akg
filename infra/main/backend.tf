# Bucket and region are not hardcoded (the bucket name is personal): pass them at init time,
#   terraform init -backend-config="bucket=<state bucket>" -backend-config="region=<aws_region>"
# The key stays under main/, the only prefix the portfolio-terraform-apply role can write.
terraform {
  backend "s3" {
    key          = "main/terraform.tfstate"
    use_lockfile = true
    encrypt      = true
  }
}
