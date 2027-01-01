# alien-pitcore

Pure-[Alien](https://github.com/alienlang/alien) PITest-style mutation testing engine leaf. No I/O, no capabilities (`--caps none --strict-types`), and zero external imports.

- O(N) comment/string/quote-aware S-expression lexer and paren match table.
- Stack-safe AST walker (recursion cap 128) with type-narrowing and skip-zone guards.
- 15 mutator families (`boundary`, `cond_neg`, `arith`, `bitwise`, `bool_const`, `branch`, `eq_neg`, `const_num`, `return_val`, `incr_decr`, `negate_arith`, `arg_swap`, `str_const`, etc.), mutant schemata, diff/coverage filtering, and JSON/JUnit/SVG reporting.

## Provenance and source of truth

Imported from [`AIKitLLC/alien-pit`](https://github.com/AIKitLLC/alien-pit) `lib/pit_core.aln` at commit `5286469da3b5cee1c53b7448a665bb7337ae07aa` (`v2.0.0`).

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
