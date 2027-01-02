# alien-sdfaccel

Pure-Alien BVH/AABB spatial pruning, Keinert adaptive over-relaxation SDF sphere-tracing step controller, dirty-tile bounds clamping, and deterministic FNV-1a 32-bit frame receipt chaining leaf (`--strict-types --caps none`, 0 imports, 0 FFI).

Mirrored from `AIKitLLC/aikit-comic-pages` (`#20`, PR `#21`).

## Exports

- Types: `AABB`, `RayInterval`, `TileRect`, `RelaxStep`
- Constants & guards: `max-render-width`, `max-render-height`, `max-accel-prims`, `max-accel-steps`, `relax-omega-bps`, `fnv-offset-basis`, `fnv-prime`, `is-finite-f64`, `safe-f64`, `validate-render-bounds`, `clamp-tile-rect`, `tile-rect-area`
- AABB & BVH spatial math: `make-aabb`, `aabb-min-x/y/z`, `aabb-max-x/y/z`, `prim-aabb`, `aabb-merge`, `aabb-expand`, `aabb-list-bounds`, `aabb-split-axis`, `aabb-center-axis`, `aabb-point-lower-bound`, `ray-aabb-interval`
- Adaptive sphere tracing & receipts: `adaptive-march-step`, `fnv1a-u32-step`, `fnv1a-u32-i64`, `fnv1a-u32-bytes`, `compute-frame-receipt-u32`, `chain-receipt-u32`

## Test

```bash
make test
make check
```

## License

MIT or Apache-2.0, at your option.
