# alien-wcag

WCAG 2.1 sRGB relative luminance and contrast ratio calculator in pure [Alien](https://github.com/alienlang/alien). No I/O, no floating-point host math, no capabilities (`--caps none --strict-types`), and zero imports.

Uses a precomputed 256-entry integer sRGB linearization table to compute luminance (`0..1000000`) and contrast ratios (`100..2100`, representing `1.00:1..21.00:1`) identically on every platform.

```lisp
(import wcag :as w)
(w/wcag-contrast-x100 (w/parse-hex-rgb "#000000") (w/parse-hex-rgb "#ffffff"))  ; => 2100
(w/wcag-passes? 0 16777215 2)                                                   ; => 1 (AAA normal)
```

## Use it

```bash
alien-run --lib-dir alien-libs/wcag/lib your_program.aln
```

## Test

```bash
make test
```
