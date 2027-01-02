# alien-statbench

Deterministic statistical benchmark comparison and inference engine in pure [Alien](https://github.com/alienlang/alien). No I/O, no capabilities (`--caps none --strict-types`), and zero external dependencies.

## Modules

| Module | Role | Main exports |
|---|---|---|
| `statbench` | Core sorting, quantiles, SplitMix64, paired bootstrap CI, sign-flip permutation p-value + facade re-exports | `sb-sort-f64`, `sb-quantile`, `sb-summarize`, `sb-paired-bootstrap-ci`, `sb-sign-flip-pvalue` |
| `statbench.welford` | Zero-import single-pass Welford streaming stats (with Chan parallel merge) & MAD robust outlier detector | `welford-new`, `welford-push`, `welford-merge`, `welford-from-vec`, `welford-variance`, `welford-stddev`, `sb-mad`, `sb-mad-outliers` |
| `statbench.effect` | Zero-import effect sizes (`Cohen's d`, `Hedges' g`, O(n log n) `Cliff's delta`) & Welch's t-test with Satterthwaite DoF | `cohens-d`, `hedges-g`, `cliffs-delta`, `welch-t-test` (`sb-cohens-d`, `sb-hedges-g`, `sb-cliffs-delta`, `sb-welch-t`) |
| `statbench.ranks` | Zero-import tie-aware average rank transform, Mann-Whitney U (with tie-corrected z & rank-biserial), & Spearman `rho` | `rank-transform`, `mann-whitney-u`, `spearman-rho` (`sb-rank-data`, `sb-mann-whitney-u`, `sb-spearman-rho`) |

```lisp
(import statbench :as sb)
(sb/sb-summarize samples)
(sb/sb-paired-bootstrap-ci baseline candidate 10000 0.05 (u64 42))
(sb/welch-t-test baseline candidate)
(sb/mann-whitney-u baseline candidate)
(sb/spearman-rho xs ys)
```

## Use it

```bash
alien-run --lib-dir alien-libs/statbench/lib your_program.aln
```

## Test

```bash
make test
```
