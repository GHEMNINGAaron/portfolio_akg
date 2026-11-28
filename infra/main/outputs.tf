output "name_servers" {
  description = "Name servers of the Route 53 zone: set them at the registrar (Porkbun)."
  value       = aws_route53_zone.site.name_servers
}

output "distribution_id" {
  description = "CloudFront distribution id. Store as GitHub variable CLOUDFRONT_DISTRIBUTION_ID."
  value       = aws_cloudfront_distribution.site.id
}

output "site_bucket" {
  description = "Name of the site bucket. Store as GitHub variable SITE_BUCKET."
  value       = aws_s3_bucket.site.id
}
