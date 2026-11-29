resource "aws_route53_zone" "site" {
  name    = var.domain_name
  comment = "Portfolio public zone. Delegate to its name servers at the registrar."
}

locals {
  site_hostnames = toset([var.domain_name, "www.${var.domain_name}"])
}

resource "aws_route53_record" "site_a" {
  for_each = local.site_hostnames

  zone_id = aws_route53_zone.site.zone_id
  name    = each.value
  type    = "A"

  alias {
    name                   = aws_cloudfront_distribution.site.domain_name
    zone_id                = aws_cloudfront_distribution.site.hosted_zone_id
    evaluate_target_health = false
  }
}

resource "aws_route53_record" "site_aaaa" {
  for_each = local.site_hostnames

  zone_id = aws_route53_zone.site.zone_id
  name    = each.value
  type    = "AAAA"

  alias {
    name                   = aws_cloudfront_distribution.site.domain_name
    zone_id                = aws_cloudfront_distribution.site.hosted_zone_id
    evaluate_target_health = false
  }
}
