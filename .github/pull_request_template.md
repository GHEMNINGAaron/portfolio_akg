## What and why

<!-- What changes, and the reason. Link the issue or task if any. -->

## Checks

- [ ] CI (`pr` workflow) is green
- [ ] Content: images have alt text, no draft published by mistake, no phone number
- [ ] Infra: the Terraform plan comment was read (if `infra/**` changed)
- [ ] No secret, personal value (email, domain) or AWS key committed

## Rollback

<!-- How to undo: revert this PR, then the deploy workflow redeploys the previous state. Note anything a revert will not undo. -->
