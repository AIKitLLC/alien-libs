---
name: alien-leaf-dx
description: Discover, format, typecheck (--caps none --strict-types), mutation-test (alien-pit >= 9000 bps), GC-test (--gc-size 65536), and benchmark Pure-Alien leaf libraries in AIKitLLC/alien-libs.
---

# Pure-Alien Leaf Library DX

Use this skill when authoring, auditing, or consuming zero-import Pure-Alien leaf libraries (`--caps none --strict-types`) in `AIKitLLC/alien-libs`.

## Progressive Discovery

1. List installed leaf packages (each folder with `alien.sexp` is standalone):
   ```bash
   ls */alien.sexp
   ```
2. Run a package's strict isolated leaf check & unit tests:
   ```bash
   make -C coreprinciples test
   ```
3. Run all packages in parallel:
   ```bash
   make -j test
   ```

## Mandatory Verification Gates

Every Pure-Alien leaf library MUST pass all 5 gates:

1. **Zero-import & capability isolation (`--caps none --strict-types`)**:
   ```bash
   make -C <pkg> check
   ```
2. **Canonical formatting**:
   ```bash
   "$HOME/.alien/bin/alien-fmt" --check <pkg>/lib/<pkg>.aln <pkg>/tests/<pkg>_test.aln
   ```
3. **Constrained-heap GC parity (`--gc-size 65536`) + RSS measurement**:
   ```bash
   "$HOME/.alien/bin/alien" -O2 --strict-types --lib-dir <pkg>/lib --file <pkg>/tests/<pkg>_test.aln --link-exe /tmp/<pkg>-test
   /usr/bin/time -l /tmp/<pkg>-test
   /usr/bin/time -l /tmp/<pkg>-test --gc-size 65536
   ```
4. **Deterministic PIT mutation testing (`>= 9000 bps`, `0` unviable)**:
   ```bash
   "$HOME/.local/bin/alien-pit" run --target <pkg>/lib/<pkg>.aln --jobs 8 --stage-dir . \
     --stage-exclude ".git,build" --min-score 9000 \
     --build-cmd "mkdir -p build && $HOME/.alien/bin/alien --strict-types --lib-dir <pkg>/lib --file <pkg>/tests/<pkg>_test.aln --link-exe build/<pkg>-test" \
     --test-cmd "./build/<pkg>-test"
   ```
5. **Leak hygiene**: zero absolute local home paths, usernames, or tokens in `git diff`.

## PR Format & Automated CI Vitals Commenting (`AGENTS.md` SSOT)

Every PR modifying `<pkg>/lib/**` (flat or Option B `<group>/<pkg>/lib/**`) MUST:
1. Follow the exact 6-section format in `.github/pull_request_template.md` (`## 1.`..`## 6.`), verified fail-closed by `node tools/check_pr_governance.mjs --body-file <pr-body.md> --base-ref origin/main`.
2. Map every modified package in **Section 3** to its same-repo `[Vitals][<pkg>]` issue (`#<N>` or `AUTO`) so `.github/workflows/vitals-auto-comment.yml` (`tools/post_ci_vitals.mjs`) automatically measures CI Vitals and idempotently upserts `<!-- vitals-ci:v1 ... -->` comments onto each `[Vitals][<pkg>]` issue and the PR. If a new package has no `[Vitals][<pkg>]` issue yet, create one using `.github/ISSUE_TEMPLATE/vitals_ledger.md`.
3. Record local K=2 `alien-pit` (`>= 9000 bps`, `0` unviable) and `source_sha256` in **Section 4**, plus an independent Red-Team audit in **Section 5**.

## 1-Command Smoke Test

```bash
make -C regcheck test && node registry/verify_registry.mjs && node ade/smoke-test.mjs && node tools/check_pr_governance.test.mjs && node tools/post_ci_vitals.test.mjs
```
