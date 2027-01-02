# Contributing to `AIKitLLC/alien-libs`

Thank you for contributing Pure-Alien leaf libraries, benchmarks, governance tooling, or Cross-ADE integrations to `AIKitLLC/alien-libs`.

> **SSOT Notice:** [`AGENTS.md`](AGENTS.md) is the authoritative operational policy for both human contributors and coding agents. This guide walks through the practical PR and Vitals workflow.

## 1. Pure-Alien Package Requirements

Every library package in `AIKitLLC/alien-libs` MUST be a standalone leaf:
- Lives in `<infra-group>/<pkg>/` (Option B 6-group layout: `ai-inference`, `audio-speech`, `graphics-media`, `algorithms-math`, `security-governance`, `verification-dx`) with `alien.sexp`, `Makefile` (`test` target), `README.md`, `LICENSE-MIT`, `LICENSE-APACHE`, `lib/`, and `tests/`.
- Single namespace (`<pkg>` or `<pkg>.*`), zero cross-package imports, and strict capability isolation (`--caps none --strict-types`).
- Registered 1:1 in `registry/registry.json` (`node registry/verify_registry.mjs`), `catalog.{json,sexp}` (`make check-catalog`), and budgeted in `ade-budgets.json`.

## 2. Collecting Real Local Vitals & PIT Evidence (SKY)

We enforce **SKY (`aikit-core-principles@1.0`)**: real measured evidence only, zero fabricated or estimated numbers.

### Step 1: Run Native `-O2` Speed, OS Peak RSS & `--gc-size 65536` Gate
```bash
# Single modified package (fast iteration)
node tools/bench_perf_mem.mjs --check --pkg <pkg>

# Full repo gate (required before PR)
node tools/bench_perf_mem.mjs --check
```
This compiles native `-O2 --strict-types` test binaries, measures 3+ runs of wall time (`min`/`median`/`p95`), captures OS Peak RSS via `/usr/bin/time -l` (macOS) or `/usr/bin/time -v` (Linux), verifies constrained-heap parity under `--gc-size 65536`, and runs 3-size rising-input scaling probes adjudicated by native `alien-perfguard`.

### Step 2: Run Local K=2 `alien-pit` Mutation Testing
CI runs speed/RSS/GC-64K vitals automatically, while heavy K=2 mutation testing (`>= 9000 bps`, `0` unviable, `0` new pragmas) runs locally before push:
```bash
"$HOME/.local/bin/alien-pit" run \
  --target <pkg>/lib/<pkg>.aln \
  --jobs 8 \
  --stage-dir . \
  --stage-exclude ".git,build" \
  --min-score 9000 \
  --build-cmd "mkdir -p build && $HOME/.alien/bin/alien --strict-types --lib-dir <pkg>/lib --file <pkg>/tests/<pkg>_test.aln --link-exe build/<pkg>-test" \
  --test-cmd "./build/<pkg>-test"
```

### Step 3: Compute Immutable `source_sha256` & `manifest_sha256`
```bash
# Single lib file:
shasum -a 256 <group>/<pkg>/lib/<pkg>.aln <group>/<pkg>/alien.sexp

# Or dry-run the CI vitals tool to print exact source_sha256, manifest_sha256 & pin_spec:
node tools/post_ci_vitals.mjs --dry-run --skip-bench --changed-files <group>/<pkg>/lib/<pkg>.aln
```
For packages with multiple `.aln` files under `lib/`, `source_sha256` hashes all sorted relative `.aln` file contents joined by `\n` (matching `alien-libvitals` bit-for-bit).

## 3. Target `[Vitals][<pkg>]` Issue & Automated CI Vitals Commenting

Every library package tracks its per-version Vitals & SHA-256 pin history in a dedicated `[Vitals][<pkg>]` issue (see `#26`–`#43`).

1. **Check if `[Vitals][<pkg>]` already exists:**
   ```bash
   gh issue list -R AIKitLLC/alien-libs --search "[Vitals][<pkg>] in:title" --state open
   ```
2. **If no issue exists yet for a new package**, open one using [`.github/ISSUE_TEMPLATE/vitals_ledger.md`](.github/ISSUE_TEMPLATE/vitals_ledger.md):
   ```bash
   gh issue create -R AIKitLLC/alien-libs \
     --title "[Vitals][<pkg>] Per-Version Benchmark, Memory Footprint, PIT & Pin Ledger" \
     --body-file /tmp/vitals-ledger.md
   ```
3. **Map the target issue in PR Section 3:**
   - Put `#<N>` (same-repo `[Vitals][<pkg>]` issue number) or `AUTO` (auto-discovers the open `[Vitals][<pkg>]` issue by title).
   - **Do NOT manually copy CI benchmark tables into issue comments.** When your PR opens or updates (and when merged to `main`), `.github/workflows/vitals-auto-comment.yml` runs `tools/post_ci_vitals.mjs` on GitHub Actions to measure tamper-proof CI Vitals and **idempotently upsert** a `<!-- vitals-ci:v1 ... -->` comment onto each target `[Vitals][<pkg>]` issue and onto the PR.
   - **Fork PR safety:** `.github/workflows/vitals-auto-comment.yml` runs strictly on `pull_request` (never `pull_request_target`). On fork PRs where `GITHUB_TOKEN` is read-only, CI still runs all real Vitals measurements, publishes them to `$GITHUB_STEP_SUMMARY`, and gracefully skips write API calls without failing the build.

## 4. Opening a Compliant PR

1. Draft your PR body using [`.github/pull_request_template.md`](.github/pull_request_template.md) (keep all 6 `## 1.`..`## 6.` sections).
2. Run all verification gates locally:
   ```bash
   make -j test
   make check-catalog
   make check-vitals && rm -rf build
   node tools/bench_perf_mem.mjs --check
   node registry/verify_registry.mjs
   node ade/smoke-test.mjs
   node tools/check_pr_governance.test.mjs
   node tools/post_ci_vitals.test.mjs
   ```
3. Pre-validate your PR description locally before pushing:
   ```bash
   node tools/check_pr_governance.mjs --body-file /tmp/pr-body.md --base-ref origin/main
   ```
4. Complete an **independent Red-Team review** (Section 5) and resolve all `P0`/`P1` findings.
5. Push your branch and open the PR:
   ```bash
   gh pr create -R AIKitLLC/alien-libs --base main --head <branch> --title "<title>" --body-file /tmp/pr-body.md
   ```

## 5. How CI Enforces PR Governance

| Workflow | Trigger | What It Verifies |
|---|---|---|
| `.github/workflows/ci.yml` | `push(main)`, `pull_request` | SHA-256 verified Alien v0.1.1 + `make -j test` |
| `.github/workflows/perf-mem-gate.yml` | `push(main)`, `pull_request` | Native `-O2` speed, OS Peak RSS, `--gc-size 65536`, 3-size scaling (`ade-budgets.json`) |
| `.github/workflows/registry-abi.yml` | `push(main)`, `pull_request` | C-ABI C99 contract, `registry/verify_registry.mjs`, `ade/smoke-test.mjs` |
| `.github/workflows/pr-governance.yml` | `push(main)`, `pull_request` | Unit tests for governance scripts + fail-closed validation of PR body format, Section 3/4 completeness, and zero leaks |
| `.github/workflows/vitals-auto-comment.yml` | `push(main)` & `pull_request` touching `lib/**` or `alien.sexp` | Measures real CI Vitals for modified packages and idempotently upserts `<!-- vitals-ci:v1 ... -->` comments onto `[Vitals][<pkg>]` issues and the PR |
