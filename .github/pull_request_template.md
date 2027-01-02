<!--
  Canonical SKY (#8033) PR Template for AIKitLLC/alien-libs.
  Enforced fail-closed by tools/check_pr_governance.mjs (.github/workflows/pr-governance.yml).
  Rules:
  - Keep all 6 required ## 1. .. ## 6. headings in order.
  - Replace all angle-bracket placeholders before opening or updating the PR.
  - NEVER include absolute local home directory paths or secrets/tokens.
  - Library PRs (touching <pkg>/lib/** or <group>/<pkg>/lib/**) MUST populate Sections 2, 3, and 4
    with every modified package; N/A — non-library PR is ONLY allowed when zero lib/** files change.
  - Do NOT manually paste CI speed/RSS tables into [Vitals][<pkg>] issues: GitHub Actions
    (.github/workflows/vitals-auto-comment.yml) automatically measures and upserts tamper-proof
    vitals-ci:v1 comments onto each target [Vitals][<pkg>] issue and this PR.
-->

## 1. Root WHY & Linked Issues

- **Root WHY:** <Explain the concrete problem, root goal, and consequence of inaction.>
- **Linked Issues:** Refs #<N>

## 2. Scope & Affected Packages

<!--
  For non-library PRs (docs/tooling/CI only, zero lib/** files modified), replace this table with:
  N/A — non-library PR (no package lib/** files modified) and briefly list the non-library scope.
-->

| Package | Path / Infra Group | SemVer (`prev -> curr`) | `--caps none` | Summary |
|---|---|---|---|---|
| `<pkg>` | `<pkg>/` | `<prev> -> <curr>` | `PASS` | <concise change summary> |

## 3. Target Vitals Issue(s) (For Automated CI Vitals Comment)

<!--
  GitHub Actions (.github/workflows/vitals-auto-comment.yml) automatically builds every modified
  package with SHA-256 verified Alien (-O2 --strict-types), measures real CI Vitals (wall latency,
  OS Peak RSS, --gc-size 65536, 3-size scaling where configured, binary size, source_sha256,
  manifest_sha256, immutable pin_spec), and idempotently upserts a tamper-proof vitals-ci:v1
  comment onto each target [Vitals][<pkg>] issue AND this PR.

  - Target value MUST be #<N> (same-repo [Vitals][<pkg>] issue) or AUTO (auto-discover open
    [Vitals][<pkg>] issue by title).
  - If a new package has no [Vitals][<pkg>] issue yet, create one using
    .github/ISSUE_TEMPLATE/vitals_ledger.md and link it here.
  - Non-library PRs (zero lib/** files modified): replace this table with
    N/A — non-library PR (no package lib/** files modified).
-->

| Package | Target Vitals Issue (`#<N>` or `AUTO`) | Notes |
|---|---|---|
| `<pkg>` | `AUTO` | Automated CI Vitals comment target (`[Vitals][<pkg>]`) |

## 4. Local Pre-Push Vitals & PIT Evidence (SKY)

<!--
  Heavy K=2 `alien-pit` mutation testing (`>= 9000 bps`, `0` unviable, `0` new pragmas) and closest-competitor
  Red-Team analysis are run locally before push, while CI publishes live CI speed/RSS/GC-64K vitals automatically.
  Non-library PRs (zero `lib/**` files modified) may state `N/A — non-library PR (no package lib/** files modified)`
  plus exact local command evidence for tooling/CI/docs changes.
-->

| Package | Version | `source_sha256` | `alien-pit` (K=2 bps, killed/total, `0` unviable) | New Pragmas | Local Speed / RSS Note | Closest Competitor Gap (SKY) |
|---|---|---|---|---:|---|---|
| `<pkg>` | `<curr>` | `<sha256>` | `<bps> bps (<killed>/<total>, 0 unviable)` | `0` | <measured local note> | <honest SKY gap vs closest competitor> |

## 5. Independent Red-Team Review (#8033 SKY)

- **Reviewer:** <independent reviewer / fresh-context read-only audit agent>
- **Adversarial Checks Covered:**
  - **Methodology & Fairness:** <verified real evidence only, zero fabricated metrics>
  - **Security & Privacy:** <untrusted inputs, workflow permissions/injection, SHA-256 pinning, zero leaks>
  - **Edge Cases & Concurrency:** <malformed/empty inputs, error paths, idempotency, fork safety>
  - **Integrity & Reproducibility:** <exact commit SHA, deterministic commands, honest caveats>
- **P0/P1 Findings & Disposition:** <list fixed & re-verified findings, or `None — 0 P0/P1 findings`, or open blockers>

## 6. Verification Checklist

> **SKY Rule:** Never tick a checkbox for a check that did not pass on the exact pushed commit SHA.

- [ ] `alien-fmt --check` passed on all modified `.aln` files (or N/A for non-`.aln` PR)
- [ ] `--caps none --strict-types` isolation verified on all modified packages (or N/A for non-library PR)
- [ ] `make -j test` passed
- [ ] `node tools/bench_perf_mem.mjs --check` (`perf-mem-gate`) passed
- [ ] `node registry/verify_registry.mjs` passed
- [ ] `node ade/smoke-test.mjs` passed
- [ ] `node tools/check_pr_governance.test.mjs && node tools/post_ci_vitals.test.mjs` passed
- [ ] Local K=2 `alien-pit` (`>= 9000 bps`, `0` unviable, `0` new pragmas) recorded in Section 4 (or N/A for non-library PR)
- [ ] Target `[Vitals][<pkg>]` issue(s) mapped in Section 3 for automated CI Vitals commenting (or N/A for non-library PR)
- [ ] `0` absolute local home paths or secret/token leaks verified across the diff
