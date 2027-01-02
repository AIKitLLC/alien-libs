# alien-pitcore

Pure-[Alien](https://github.com/alienlang/alien) PITest-style mutation testing engine leaf. No I/O, no capabilities (`--caps none --strict-types`), and zero external imports.

- O(N) comment/string/quote-aware S-expression lexer and paren match table.
- Stack-safe AST walker (recursion cap 128) with type-narrowing and skip-zone guards.
- 15 mutator families (`boundary`, `cond_neg`, `arith`, `bitwise`, `bool_const`, `branch`, `eq_neg`, `const_num`, `return_val`, `incr_decr`, `negate_arith`, `arg_swap`, `str_const`, etc.), mutant schemata, diff/coverage filtering, Stryker-class threshold/K-run stability gates, and JSON/MD/SARIF 2.1.0/HTML/JUnit/SVG/LCOV reporting.

## Leaf Modules

Zero external imports (zero stdlib imports) with strict `--caps none --strict-types` purity:

- `lib/pitcore/types.aln` — Zero-import core constants, structs, string/sort/bsearch utilities, and FNV-1a hashing.
- `lib/pitcore/hotspot.aln` — Zero-import Stryker-class `{high, low, break}` thresholds, survival/no-cov budget checks, and deterministic K-run stability classification.
- `lib/pitcore/sexpr.aln` — O(N) S-expression lexer, paren table, AST helpers, coverage instrumentation, and caller expansion.
- `lib/pitcore/diff.aln` — Unified diff parser, zero-dep JSON scanner/escaper, baseline/history/coverage JSON, and report diffing.
- `lib/pitcore/mutators.aln` — 15-family AST walker, suppression resolver, equivalent-mutant pruner, filters, sharding, and assertion suggestions.
- `lib/pitcore/schemata.aln` — Single-mutant source application, kill-first ordering, and multi-wave Full-Call Schemata.
- `lib/pitcore/report.aln` — Scoring, JSON v1/v2/v3, Markdown v1/v2, SARIF 2.1.0, per-function breakdown, and directory hotspots.
- `lib/pitcore/report_fmt.aln` — HTML, JUnit XML, SVG badge, LCOV, triage, and PR comment formatters.
- `lib/pitcore.aln` — Thin facade re-exporting all 185 public symbols (100% backwards-compatible with all 175 original exports).

## Provenance and source of truth

Initially imported from [`AIKitLLC/alien-pit`](https://github.com/AIKitLLC/alien-pit) `lib/pit_core.aln` at commit `5286469da3b5cee1c53b7448a665bb7337ae07aa` (`v2.0.0`), and subsequently decomposed into 9 zero-external-import leaf modules and hardened in this repository. **`pitcore/lib/pitcore.aln` is no longer byte-identical to upstream `5286469d`**: post-import changes split the monolith into 8 cohesive sub-leaves + thin facade, add Stryker-class threshold/K-run stability gates (`hotspot.aln`), replace `pvec` paren tables with unboxed `i64-vec`, use zero-allocation byte-slice scanning across lexer/diff/equivalence/JSON paths, fix malformed diff hunk headers missing `+`/`-`, achieve 100.00% K=2 `alien-pit` mutation coverage (`2,576/2,576`), and add malformed/truncated/unbalanced/deep-nesting source safety tests.

Once this package is merged and tagged (`pitcore-v0.1.0`), **`AIKitLLC/alien-libs/pitcore` is the canonical source of truth** for the pure-Alien mutation core; `AIKitLLC/alien-pit` (tracked in [`AIKitLLC/alien-pit#2`](https://github.com/AIKitLLC/alien-pit/issues/2)) and downstream repositories pin released `pitcore-v*` tags via `deps.lock` instead of maintaining separate copies.

```lisp
(import pitcore :as pit)
(pit/pit-scan-source src)
```

## Use it

```bash
alien-run --lib-dir alien-libs/pitcore/lib your_program.aln
```

## Test

```bash
make test
```
