# alien-tilelod

Deterministic 2-tier Draft/Final Tile-LOD viewport frame scheduler in pure [Alien](https://github.com/alienlang/alien). No I/O, no imports, no capabilities (`--caps none --strict-types`).

```lisp
(import tilelod :as tl)

(tl/tile-grid-cols 1280 32)                     ; 40
(tl/tile-grid-rows 720 32)                      ; 23
(tl/plan-tile-frame 1280 720 32 dirty-rects 0 0 nil 16667 20 500)
```

- **Hard DoS bounds**: viewport `1..4096`, tile size `8..256`, `<= 128` dirty rects, strictly positive microsecond frame budget.
- **Deterministic priority & tiering**: `select-lod-tier`, `compute-tile-budget`, `score-tile-priority`, `plan-tile-frame`, `plan-dirty-bytes-packed`.

## Use it

```bash
alien-run --lib-dir alien-libs/tilelod/lib your_program.aln
```

## Test

```bash
make test
```

## License

MIT or Apache-2.0, at your option.
