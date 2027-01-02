# alien-pitcore

Pure-[Alien](https://github.com/alienlang/alien) PITest-style mutation testing engine leaf. No I/O, no capabilities (`--caps none --strict-types`), and zero external imports.

- O(N) comment/string/quote-aware S-expression lexer and paren match table.
- Stack-safe AST walker (recursion cap 128) with type-narrowing and skip-zone guards.
- 15 mutator families (`boundary`, `cond_neg`, `arith`, `bitwise`, `bool_const`, `branch`, `eq_neg`, `const_num`, `return_val`, `incr_decr`, `negate_arith`, `arg_swap`, `str_const`, etc.), mutant schemata, diff/coverage filtering, and JSON/JUnit/SVG reporting.

## Provenance and source of truth

Initially imported from [`AIKitLLC/alien-pit`](https://github.com/AIKitLLC/alien-pit) `lib/pit_core.aln` at commit `5286469da3b5cee1c53b7448a665bb7337ae07aa` (`v2.0.0`), and subsequently refactored and hardened in this repository. **`pitcore/lib/pitcore.aln` is no longer byte-identical to upstream `5286469d`**: post-import changes replace `pvec` paren tables with unboxed `i64-vec`, use zero-allocation byte-slice scanning across the lexer/diff/equivalence/JSON paths, tighten internal invariants where caller/lexer preconditions hold, fix malformed diff hunk headers missing `+`/`-`, achieve 100.00% K=2 `alien-pit` mutation coverage, and add malformed/truncated/unbalanced/deep-nesting source safety tests.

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
