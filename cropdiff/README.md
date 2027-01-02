# alien-cropdiff

Deterministic 5-Crop Diagnostic Refiner & Region-Preserving Visual Diff kernel in pure [Alien](https://github.com/alienlang/alien). No I/O, no capabilities (`--caps none --strict-types`), composed from 3 zero-import pure sub-leaves (`cropdiff.guards`, `cropdiff.pixels`, `cropdiff.svg`).

```lisp
(import cropdiff :as cd)

(cd/plan-five-crops 1920 1080)                     ; 5 diagnostic crop rectangles (center + 4 quadrants)
(cd/compute-quality-bps 45 3200 4100 50 40)        ; exact 0..10000 bps region quality score
(cd/summarize-refiner verdicts after-metrics nil)  ; preserved/regressed verdict + weakest top-3 crops
```

- **Zero-import strict guards**: bounded frame dimensions, payload DoS caps, IEEE-754 `NaN`/`±Inf`-safe `safe-f64-to-bps`, exact integer `isqrt-u8`.
- **5-crop diagnostic analysis**: `plan-five-crops`, `region-metrics`, `region-mae-bps`, `compute-quality-bps`, `classify-region-defect`.
- **Region-preserving diff & ranking**: `diff-region-verdict`, `rank-weakest-top3`, `summarize-refiner`, and deterministic SVG contact-sheet emission (`render-crop-sheet-svg`).

## Use it

```bash
alien-run --lib-dir alien-libs/cropdiff/lib your_program.aln
```

## Test

```bash
make test
make mutation PIT=/path/to/alien-pit
```

## License

MIT or Apache-2.0, at your option.
