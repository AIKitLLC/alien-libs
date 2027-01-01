# alien-pitcore

Pure-[Alien](https://github.com/alienlang/alien) PITest-style mutation testing engine leaf. No I/O, no capabilities (`--caps none --strict-types`), and zero external imports.

- O(N) comment/string/quote-aware S-expression lexer and paren match table.
- Stack-safe AST walker (recursion cap 128) with type-narrowing and skip-zone guards.
- 15 mutator families (`boundary`, `cond_neg`, `arith`, `bitwise`, `bool_const`, `branch`, `eq_neg`, `const_num`, `return_val`, `incr_decr`, `negate_arith`, `arg_swap`, `str_const`, etc.), mutant schemata, diff/coverage filtering, and JSON/JUnit/SVG reporting.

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
