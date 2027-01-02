# alien-perfguard

Deterministic memory-growth classifier and fail-closed RSS / latency budget-cap verifier in pure [Alien](https://github.com/alienlang/alien). Zero imports, no I/O, no capabilities (`--caps none --strict-types`).

Implements the memory and performance gate rules used across `alien-libs` (`ade-budgets.json` and `tools/bench_perf_mem.mjs`):

- **3-size rising-input growth classification** (`classify-growth`): classifies `(n0, n1, n2)` and peak RSS `(p0, p1, p2)` into `"flat"`, `"linear"`, `"superlinear"`, or `"invalid"` using exact overflow-free integer continued-fraction slope comparison (`s2 > 1.5 * s1`) and noise floor `max(1 MiB, 5% of p0)`.
- **Fail-closed growth policy** (`growth-allowed?`): `"flat"` passes `"flat"` and `"linear"` expectations; `"linear"` passes only `"linear"`; `"superlinear"` and `"invalid"` always fail.
- **Anti-loosening budget caps** (`effective-limit-bytes`, `limit-loosened?`): requested overrides may only tighten a committed budget, never raise it.
- **Fail-closed RSS & latency checks** (`check-mem-budget`, `check-latency-budget`, `check-full-gate`): non-zero exit codes, missing limits, missing measurements, budget loosening, or over-budget peaks always fail with deterministic error codes (`mem-command-failed`, `mem-no-limit`, `mem-no-measure`, `mem-budget-loosened`, `mem-over-limit`, `perf-over-limit`, `mem-growth-failed`).

```lisp
(import perfguard :as pg)

(pg/classify-growth 100 1000 10000 2097152 2200000 2300000) ; => "flat"
(pg/classify-growth 100 200 300 2097152 5242880 8388608)    ; => "linear"
(pg/classify-growth 100 200 300 2097152 4194304 9437184)    ; => "superlinear"
(pg/check-mem-budget 0 3145728 8388608)                     ; => "ok"
```

## Use it

Clone this repository and pass the library directory of this package to the compiler:

```bash
alien-run --lib-dir alien-libs/perfguard/lib your_program.aln
```

## Test

```bash
make test
make gc-test
```

## License

MIT or Apache-2.0, at your option. See [LICENSE-MIT](LICENSE-MIT) and [LICENSE-APACHE](LICENSE-APACHE).
