# alien-easing

Deterministic Q16 fixed-point animation easing in pure [Alien](https://github.com/alienlang/alien). No I/O, no floating-point host math, no capabilities (`--caps none --strict-types`), and zero imports.

- `progress` — clamps time `t` inside `[start, start + dur]` to `0..65536`.
- `ease` — smooth ease-out curve `1 - (1-x)^4 (1 + 4x)`.
- `swing` — Ken Perlin smootherstep `x^3 (x (6x - 15) + 10)`.
- `mix`, `q16` — Q16 linear interpolation and scaling.
- `between` — overflow-safe linear interpolation over large 61-bit integer ranges.

```lisp
(import easing :as e)
(e/mix 100 300 (e/swing (e/progress 200 100 400)))
```

## Use it

```bash
alien-run --lib-dir alien-libs/easing/lib your_program.aln
```

## Test

```bash
make test
```
