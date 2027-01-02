# GitHub Copilot Instructions — `AIKitLLC/alien-libs`

Follow [`AGENTS.md`](../AGENTS.md) as the Single Source of Truth (SSOT) for all engineering, security, and Core Principles v1.0 (`aikit-core-principles@1.0`) rules in this repository.

## Non-Negotiable PR Rules

1. **Exact 6-Section PR Format (`.github/pull_request_template.md`):** Every PR MUST keep all 6 headings (`## 1. Root WHY & Linked Issues` through `## 6. Verification Checklist`), have zero unfilled placeholders (`<pkg>`, `<N>`, `TBD`, `TODO`), have zero absolute local home paths or secrets, and NEVER tick a checkbox that did not pass on the exact pushed commit SHA.
2. **Automated CI Vitals Commenting on `[Vitals][<pkg>]` Issues:** Every PR modifying any package's `lib/**` (`<pkg>/lib/**` or `<group>/<pkg>/lib/**`) MUST:
   - Map every modified package in Section 3 to its same-repo `[Vitals][<pkg>]` issue (`#<N>` or `AUTO`) so `.github/workflows/vitals-auto-comment.yml` (`tools/post_ci_vitals.mjs`) automatically measures tamper-proof CI Vitals and upserts `<!-- vitals-ci:v1 ... -->` comments onto each `[Vitals][<pkg>]` issue and the PR (open a missing issue with `.github/ISSUE_TEMPLATE/vitals_ledger.md`).
   - Record real local pre-push K=2 `alien-pit` evidence (`>= 9000 bps`, `killed/total`, `0 unviable`), `source_sha256`, and SKY competitor gap in Section 4.
   - Include an independent Red-Team review in Section 5.
   - Only non-library PRs (zero `lib/**` files modified) may use `N/A — non-library PR (no package lib/** files modified)` in Sections 3 and 4.

## Required Local Checks Before Opening/Updating a PR

```bash
make -j test
node tools/bench_perf_mem.mjs --check
node registry/verify_registry.mjs
node ade/smoke-test.mjs
node tools/check_pr_governance.test.mjs && node tools/post_ci_vitals.test.mjs
node tools/check_pr_governance.mjs --body-file /tmp/pr-body.md --base-ref origin/main
```
