# alien-isodiorama

Isometric 3D dollhouse camera, 2-wall front-cutaway culling, 3-mood lighting presets, and ray-AABB hotspot picking in pure [Alien](https://github.com/alienlang/alien). No I/O, no capabilities (`--caps none --strict-types`), composed from 3 zero-import pure sub-leaves (`isodiorama.vec3`, `isodiorama.lighting`, `isodiorama.picking`) plus Alien stdlib `ml.math_pure` for camera trigonometry.

```lisp
(import isodiorama :as iso)

(def basis (iso/build-iso-basis (iso/v3 0.0 0.0 0.8) (iso/iso-default-yaw) (iso/iso-default-pitch) 12.0))
(def ray (iso/make-iso-ray 80.0 60.0 160 120 1.0 (at basis 0) (at basis 1) (at basis 2) (at basis 3) 4.0))
(iso/dollhouse-wall-visible 1 (at basis 1))
```

- **Orthographic isometric basis & rays**: `build-iso-basis`, `make-iso-ray`, `project-world-to-iso-px`, IEEE-754 `NaN`/`±Inf`-safe guards (`safe-f64`, `safe-clamp`, `safe-f64->i64`).
- **2-wall cutaway culling**: `dollhouse-wall-visible`, `dollhouse-back-wall-signs` (automatically drops camera-facing front walls at any yaw).
- **3-mood lighting**: `mood-preset-t`, `mood-palette`, `mood-ambient`, `mood-emissive-boost`.
- **Deterministic ray-AABB picking**: `validate-pixel-coord`, `ray-aabb-t`, `pick-hotspot-aabb`.

## Use it

```bash
alien-run --lib-dir alien-libs/isodiorama/lib --lib-dir ~/.alien/lib your_program.aln
```

## Test

```bash
make test
make mutation PIT=/path/to/alien-pit
```

## License

MIT or Apache-2.0, at your option.
