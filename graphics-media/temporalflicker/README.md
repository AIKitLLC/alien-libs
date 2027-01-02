# alien-temporalflicker

Deterministic 16-frame luma flicker, block-motion optical-flow jitter, and multi-viewport temporal stability gate in pure [Alien](https://github.com/alienlang/alien). No I/O, no imports, no capabilities (`--caps none --strict-types`).

```lisp
(import temporalflicker :as tf)

(tf/valid-frame-count? 16)                          ; t
(tf/analyze-temporal-luma frames 16 16)             ; deterministic luma flicker analysis
(tf/evaluate-temporal-stability frames 16 16 400 600)
```

- **Fail-closed DoS bounds**: `valid-dims?`, `valid-frame-count?`, `valid-grid?`, `valid-viewport-count?`, `valid-threshold-bps?`, `valid-frame-luma?`.
- **Temporal & spatial stability**: `analyze-temporal-luma`, `analyze-block-motion`, `score-multi-viewport`, and `evaluate-temporal-stability`.

## Use it

```bash
alien-run --lib-dir alien-libs/temporalflicker/lib your_program.aln
```

## Test

```bash
make test
```

## License

MIT or Apache-2.0, at your option.
