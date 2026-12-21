variable "aws_region" {
  description = "Region hosting the state bucket and the site bucket."
  type        = string
  default     = "eu-west-3"
}

variable "github_repository" {
  description = "Repository as it appears in the OIDC sub claim: owner@owner_id/name@repo_id when GitHub uses immutable subjects (gh api repos/OWNER/NAME/actions/oidc/customization/sub), owner/name otherwise."
  type        = string
  default     = "GHEMNINGAaron@87302797/portfolio_akg@1474695008"

  validation {
    condition     = can(regex("^[A-Za-z0-9-]+(@[0-9]+)?/[A-Za-z0-9._-]+(@[0-9]+)?$", var.github_repository))
    error_message = "github_repository must look like owner/name or owner@id/name@id."
  }
}

variable "create_oidc_provider" {
  description = "Create the GitHub OIDC provider. Set to false if the account already has one (only one per URL is allowed)."
  type        = bool
  default     = true
}

variable "state_bucket_name" {
  description = "Globally unique name of the Terraform state bucket. No default: set it in terraform.tfvars."
  type        = string
}

variable "site_bucket_name" {
  description = "Name of the site bucket created later by infra/main. Used to scope the IAM policies. No default."
  type        = string
}

variable "domain_name" {
  description = "Bare domain of the site (for example example.com). Used to scope Route 53 permissions in later stacks. No default."
  type        = string
}
