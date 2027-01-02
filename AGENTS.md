# AGENTS.md — AIKitLLC/alien-libs Operating Instructions (SSOT)

This file is the **Single Source of Truth (SSOT)** for all human contributors and coding agents (Antigravity, Claude Code, Codex, Copilot, Gemini CLI, Cursor) working in `AIKitLLC/alien-libs`. Tool-specific instruction files (`CLAUDE.md`, `GEMINI.md`, `.github/copilot-instructions.md`) delegate to this document.

## 1. Core Principles v1.0 (`AIKitLLC/lumilink-be#8033`)

1. **Root WHY First:** State the concrete problem, root goal, and consequence of inaction before changing code.
2. **SKY (Real Measured Evidence Only):** Every claim (speed, RSS, PIT score, CI status, hashes) MUST come from real commands executed on the exact commit. Zero fabricated numbers. Tag any estimate or inference explicitly as `[inferred]` / `[suy luận]`.
3. **2-Tier Reflective Symbiosis:** Self-check outputs before concluding; escalate irreversible or owner-boundary changes (releases, tag creation, security/CI policy relaxation).
4. **3-Layer Fail-Closed Security:** Treat all external/PR/issue payloads as untrusted data. Never use `pull_request_target` with untrusted checkout, never interpolate `${{ github.event.* }}` into shell strings, and never loosen committed budgets in `ade-budgets.json`.
5. **Priority Doctrine (`Score = Impact × Confidence ÷ Effort`):** Security defects ALWAYS outrank non-security items regardless of score.

## 2. Two Non-Negotiable PR Governance Rules

Every Pull Request opened against `AIKitLLC/alien-libs` MUST satisfy BOTH rules:

### Rule A — Exact Canonical PR Format (`.github/pull_request_template.md`)
- Every PR body MUST include all 6 required sections in order:
  1. `## 1. Root WHY & Linked Issues` (Root WHY + `Fixes`/`Closes`/`Refs #<n>`)
  2. `## 2. Scope & Affected Packages`
  3. `## 3. Target Vitals Issue(s) (For Automated CI Vitals Comment)`
  4. `## 4. Local Pre-Push Vitals & PIT Evidence (SKY)`
  5. `## 5. Independent Red-Team Review (#8033 SKY)`
  6. `## 6. Verification Checklist` (**Never tick a box for a check that did not pass on the exact pushed commit SHA.**)
- Zero unfilled placeholder tokens (`<pkg>`, `<N>`, `<ID>`, `TBD`, `TODO`) in active sections or table cells.
- Zero absolute local home directory paths or secret/token patterns anywhere in the PR body or diff.
- Enforced fail-closed by `tools/check_pr_governance.mjs` in `.github/workflows/pr-governance.yml`.

### Rule B — Automated CI Vitals Commenting on Every Affected `[Vitals][<pkg>]` Issue
- Whenever a PR modifies one or more library packages (`<pkg>/lib/**` in flat layout OR `<group>/<pkg>/lib/**` in Option B 6-group layout):
  - `N/A — non-library PR` bypasses are **rejected fail-closed**.
  - **Section 3** MUST map every modified package to its same-repo `[Vitals][<pkg>]` issue (`#<N>` or `AUTO` to auto-discover the open `[Vitals][<pkg>]` issue by title). If a new package does not yet have a `[Vitals][<pkg>]` issue, create one using `.github/ISSUE_TEMPLATE/vitals_ledger.md` first.
  - **GitHub Actions (`.github/workflows/vitals-auto-comment.yml` -> `tools/post_ci_vitals.mjs`) automatically** compiles every modified package natively (`alien v0.1.1` SHA-256 verified, `-O2 --strict-types`), measures real CI Vitals (wall latency, 3-size scaling where configured, OS Peak RSS, `--gc-size 65536`, binary size, `source_sha256`, `manifest_sha256`, immutable `pin_spec`), and **idempotently upserts** a tamper-proof `<!-- vitals-ci:v1 scope=pr-<N> pkg=<pkg> -->` comment onto each target `[Vitals][<pkg>]` issue AND a combined summary comment onto the PR.
  - **Section 4** MUST record real local pre-push K=2 `alien-pit` evidence (`>= 9000 bps`, `killed/total`, `0 unviable`, `0` new pragmas), `source_sha256`, version, and honest SKY competitor gap.
- Non-library PRs (docs, tooling, CI, or ADE changes with zero `lib/**` files modified) MUST write `N/A — non-library PR (no package lib/** files modified)` in Sections 3 and 4 while still complying with Sections 1, 2, 5, 6 and zero-leak rules.

## 3. Repository Layout (Option B Physical 6-Group Subdirectories)

All 41 standalone packages live under 6 physical `<infra-group>/<pkg>/` folders (SSOT: `catalog.json` / `catalog.sexp`, verified by `make check-catalog`):
- `ai-inference/`, `audio-speech/`, `graphics-media/`, `algorithms-math/`, `security-governance/`, `verification-dx/`
- Non-package directories (`.github`, `ade`, `benchmarks`, `build`, `cabi`, `docs`, `registry`, `tools`, `vitals`) are never treated as Alien leaf packages.
- Zero stray flat `<pkg>/alien.sexp` folders are allowed at repo root.

## 4. Mandatory Local Verification Gates (Run Before Push)

Run all applicable gates and record exact results:

1. **Formatting & `--caps none --strict-types` isolation:**
   ```bash
   "$HOME/.alien/bin/alien-fmt" --check <group>/<pkg>/lib/*.aln <group>/<pkg>/tests/*.aln
   make -C <group>/<pkg> test
   ```
2. **Full package test suite & catalog/vitals gates:**
   ```bash
   make -j test
   make check-catalog
   make check-vitals && rm -rf build
   ```
3. **Performance, OS Peak RSS, `--gc-size 65536` & 3-Size Scaling gate (`ade-budgets.json`):**
   ```bash
   node tools/bench_perf_mem.mjs --check
   ```
4. **Registry, C-ABI, Cross-ADE DX & PR Governance tests:**
   ```bash
   make -C cabi test && make -C cabi clean
   node registry/verify_registry.mjs
   node ade/smoke-test.mjs
   node tools/check_pr_governance.test.mjs
   node tools/post_ci_vitals.test.mjs
   ```
5. **Local K=2 `alien-pit` mutation gate (required for library `lib/**` changes — `>= 9000 bps`, `0` unviable):**
   ```bash
   "$HOME/.local/bin/alien-pit" run --target <pkg>/lib/<pkg>.aln --jobs 8 --stage-dir . \
     --stage-exclude ".git,build" --min-score 9000 \
     --build-cmd "mkdir -p build && $HOME/.alien/bin/alien --strict-types --lib-dir <pkg>/lib --file <pkg>/tests/<pkg>_test.aln --link-exe build/<pkg>-test" \
     --test-cmd "./build/<pkg>-test"
   ```
6. **Pre-PR governance dry-run & zero host-path/secret leak check:**
   ```bash
   node tools/check_pr_governance.mjs --body-file /tmp/pr-body.md --base-ref origin/main
   git diff origin/main --stat
   ```

## 5. Mandatory Independent Red-Team Review Gate

Before pushing or opening a PR, an **independent fresh-context read-only reviewer** (separate from the author) MUST adversarially audit the exact local commit across:
1. **Methodology & Fairness** (real evidence only, zero fabricated numbers, honest caveats)
2. **Security & Privacy** (untrusted input handling, GitHub Actions `pull_request` safety, SHA-256 pinning, zero leaks)
3. **Edge Cases & Concurrency** (empty/malformed inputs, fork PRs, pagination, idempotency, failure paths)
4. **Integrity & Reproducibility** (exact commit SHA, deterministic tests, bit-exact hash formulas)

All confirmed `P0`/`P1` findings MUST be fixed and re-verified before pushing. Record the review summary in PR Section 5.

## 6. Pull Request CLI Hygiene

- Always pass `-R AIKitLLC/alien-libs` explicitly to `gh` commands.
- Check for existing open PRs on the head branch (`gh pr list -R AIKitLLC/alien-libs --head <branch> --state open`) before creating a PR.
- Wait for all GitHub Actions checks to finish green on the exact pushed commit SHA before marking work complete.
