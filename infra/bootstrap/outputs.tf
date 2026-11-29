output "state_bucket" {
  description = "Name of the Terraform state bucket (backend bucket for infra/main)."
  value       = aws_s3_bucket.state.id
}

output "deploy_role_arn" {
  description = "Role assumed by the site deploy workflow. Store as GitHub variable AWS_DEPLOY_ROLE_ARN."
  value       = aws_iam_role.deploy.arn
}

output "plan_role_arn" {
  description = "Read-only role assumed by terraform plan on pull requests. Store as GitHub variable AWS_PLAN_ROLE_ARN."
  value       = aws_iam_role.plan.arn
}

output "apply_role_arn" {
  description = "Role assumed by terraform apply (production environment). Store as GitHub variable AWS_APPLY_ROLE_ARN."
  value       = aws_iam_role.apply.arn
}
