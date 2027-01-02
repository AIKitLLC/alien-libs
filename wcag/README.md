# alien-wcag

WCAG 2.1 sRGB relative luminance, contrast ratio, Porter-Duff alpha compositing, APCA-W3 (`0.0.98G-4g`) perceptual contrast, and deterministic accessible foreground autofix in pure [Alien](https://github.com/alienlang/alien). No I/O, no capabilities (`--caps none --strict-types`), and zero external dependencies.

## Modules

| Module | Role | Main exports |
|---|---|---|
| `wcag` | Core WCAG 2.1 LUT + facade re-exporting all leaves | `parse-hex-rgb`, `relative-luminance-u`, `wcag-contrast-x100`, `wcag-contrast-rgba-x100`, `wcag-passes?`, `contrast-hex-json` |
| `wcag.alpha` | Zero-import sRGB Porter-Duff alpha compositing & RGBA hex parser | `parse-hex-rgba`, `rgba32-rgb24`, `rgba32-alpha`, `wcag-alpha-f64->u8`, `wcag-composite-rgba`, `wcag-composite-rgba32` |
| `wcag.apca` | Zero-import APCA-W3 (`0.0.98G-4g`) polarity-aware `Lc` contrast | `apca-luminance`, `apca-soft-clamp`, `apca-raw-sapc`, `apca-from-y`, `apca-contrast`, `apca-contrast-lc`, `apca-contrast-x10`, `apca-passes?` |
| `wcag.autofix` | Zero-import minimum-delta binary-search accessible foreground solver | `wcag-suggest-fg`, `wcag-max-contrast-fg` |

```lisp
(import wcag :as w)
(w/wcag-contrast-x100 (w/parse-hex-rgb "#000000") (w/parse-hex-rgb "#ffffff"))  ; => 2100
(w/wcag-contrast-rgba-x100 0 128 16777215)                                      ; => 400
(w/apca-contrast-x10 0 16777215)                                                ; => 1060
(w/wcag-suggest-fg 12099796 16777215 450)                                       ; => 8417428
```

## Use it

```bash
alien-run --lib-dir alien-libs/wcag/lib your_program.aln
```

## Test

```bash
make test
```
