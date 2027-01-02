# alien-weightedaxes

Deterministic 30-axis (5 strategic levels × 6 axes) multi-level weighted benchmark scorer and Core Principles v1.0 ICE priority kernel in pure [Alien](https://github.com/alienlang/alien).

No I/O, no capabilities (`--caps none --strict-types`), composed from 2 zero-import pure sub-leaves (`weightedaxes.weights`, `weightedaxes.ranking`).

```lisp
(import weightedaxes :as wa)

(wa/weights-valid? (wa/default-axis-weights) (wa/default-level-weights)) ; t (sum = 10,000 bps)
(wa/weighted-score-bps scores (wa/default-axis-weights))                 ; exact 0..10000 bps
(wa/ice-score-x100 5 5 2)                                                ; 1250 (= 12.50, P0)
```

- **Exact basis-point math**: 30 positive axis weights across 5 levels summing strictly to `10,000 bps` (`100.00%`).
- **Sensitivity profiles**: default (`25/25/20/15/15`), equal-levels (`20/20/20/20/20`), and incumbent-stress (`15/15/20/25/25`).
- **Deterministic ranking & gap math**: competition ranks, stable descending index sort, axis gap calculation, IEEE-754 `NaN`/`±Inf`-safe float-to-score clamping (`safe-f64-to-score`).

## Use it

```bash
alien-run --lib-dir alien-libs/weightedaxes/lib your_program.aln
```

## Test

```bash
make test
make mutation PIT=/path/to/alien-pit
```

## License

MIT or Apache-2.0, at your option.
