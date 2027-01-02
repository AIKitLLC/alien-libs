# alien-statbench

Deterministic statistical benchmark comparison engine in pure [Alien](https://github.com/alienlang/alien). No I/O, no capabilities (`--caps none --strict-types`), and zero imports.

- IEEE-754 finiteness checks and O(n log n) in-place heapsort over `!f64-vec`.
- Linear-interpolation quantiles (`p50`, `p95`, `p99`) and summary statistics.
- SplitMix64 deterministic PRNG with zero global state.
- Paired bootstrap confidence intervals and two-sided paired sign-flip permutation p-values (Phipson-Smyth `(extreme + 1) / (perms + 1)`).

```lisp
(import statbench :as sb)
(sb/sb-summarize samples)
(sb/sb-paired-bootstrap-ci baseline candidate 10000 0.05 (u64 42))
```

## Use it

```bash
alien-run --lib-dir alien-libs/statbench/lib your_program.aln
```

## Test

```bash
make test
```
