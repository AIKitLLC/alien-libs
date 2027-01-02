# GEMINI.md — Gemini CLI & Antigravity Instructions (`AIKitLLC/alien-libs`)

Read and follow [`AGENTS.md`](AGENTS.md) as the Single Source of Truth (SSOT) for Core Principles v1.0 (`AIKitLLC/lumilink-be#8033`), Pure-Alien `--caps none` leaf standards, and release governance.

## Non-Negotiable PR Governance Rules

1. **Exact PR Template Compliance (`.github/pull_request_template.md`):** Every PR MUST include all 6 required sections (`## 1.`..`## 6.`) in order, zero unfilled placeholders (`<pkg>`, `<N>`, `TBD`, `TODO`), zero absolute local home paths or secrets, and strictly truthful checkboxes (only tick checks verified on the exact pushed commit SHA). Enforced fail-closed by `tools/check_pr_governance.mjs`.
2. **Automated CI Vitals Commenting on Every Affected `[Vitals][<pkg>]` Issue:**
   - Any PR modifying `<pkg>/lib/**` (or Option B `<group>/<pkg>/lib/**`) MUST map every modified package in Section 3 to `#<N>` or `AUTO` so `.github/workflows/vitals-auto-comment.yml` (`tools/post_ci_vitals.mjs`) automatically measures real CI Vitals and idempotently upserts `<!-- vitals-ci:v1 ... -->` onto each `[Vitals][<pkg>]` issue and the PR.
   - If a package lacks a `[Vitals][<pkg>]` issue, create one using `.github/ISSUE_TEMPLATE/vitals_ledger.md` first.
   - Record real local K=2 `alien-pit` (`>= 9000 bps`, `0 unviable`), `source_sha256`, and SKY competitor gap in Section 4, plus an independent Red-Team review in Section 5.
   - `N/A — non-library PR (no package lib/** files modified)` is permitted in Sections 3 & 4 ONLY when zero `lib/**` files change.

## Pre-Push Verification Commands

```bash
make -j test
node tools/bench_perf_mem.mjs --check
node registry/verify_registry.mjs
node ade/smoke-test.mjs
node tools/check_pr_governance.test.mjs && node tools/post_ci_vitals.test.mjs
node tools/check_pr_governance.mjs --body-file /tmp/pr-body.md --base-ref origin/main
```
