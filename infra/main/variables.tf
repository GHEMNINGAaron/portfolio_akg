variable "aws_region" {
  description = "Region of the site bucket."
  type        = string
  default     = "eu-west-3"
}

variable "domain_name" {
  description = "Bare domain of the site (for example example.com). No default: set it in terraform.tfvars."
  type        = string

  validation {
    condition     = can(regex("^([a-z0-9-]+\\.)+[a-z]{2,}$", var.domain_name))
    error_message = "domain_name must be a lowercase bare domain such as example.com (no scheme, no www, no trailing dot)."
  }
}

variable "site_bucket_name" {
  description = "Globally unique name of the private site bucket. Must match site_bucket_name of infra/bootstrap, which scopes the IAM policies with it. No default."
  type        = string
}

variable "budget_email" {
  description = "Address notified at 80% and 100% of the monthly budget. No default: provided as a secret."
  type        = string
  sensitive   = true
}

variable "budget_limit_usd" {
  description = "Monthly cost budget, in USD."
  type        = number
  default     = 5
}

variable "analytics_origins" {
  description = "Origins of the audience tool (for example https://cdn.example.com), added to the CSP script-src and connect-src. Empty until a tool is chosen."
  type        = list(string)
  default     = []

  validation {
    condition     = alltrue([for o in var.analytics_origins : can(regex("^https://(\\*\\.)?[a-zA-Z0-9-]+(\\.[a-zA-Z0-9-]+)+(:[0-9]+)?$", o))])
    error_message = "Each analytics origin must be an https origin without path, for example https://stats.example.com or https://*.example.com (wildcard only as the leading label, never a bare https://*)."
  }
}
