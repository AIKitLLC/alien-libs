# alien-fixedarena

Zero-allocation bounded fixed-capacity generation-tagged slab/arena & ring-buffer allocator in pure [Alien](https://github.com/alienlang/alien). No I/O, no imports, no capabilities (`--caps none --strict-types`).

```lisp
(import fixedarena :as fa)

(let* (((a0 (!vec i64)) (fa/fa-make 64))
       ((a1 (!vec i64)) (fa/fa-alloc! a0 4242))
       (h (vec-ref a1 (fa/FA-HDR-LAST-HANDLE)))
       ((a2 (!vec i64)) (fa/fa-get! a1 h))
       ((a3 (!vec i64)) (fa/fa-free! a2 h)))
  (fa/fa-freeze a3))
```

- **O(1) in-place zero-allocation operations**: intrusive freelist (`fa-alloc!`, `fa-free!`, `fa-get!`, `fa-set!`) storing result registers right inside the flat `(!vec i64)` header — zero cons cells or heap allocations across 100,000+ ops under `--gc-size 65536`.
- **Memory safety**: 16-bit slot + 44-bit generation handle packing (`fa-pack-handle`, `fa-handle-slot`, `fa-handle-gen`) rejecting use-after-free (`FA-ERR-UAF`), double-free (`FA-ERR-DOUBLE-FREE`), full-arena (`FA-ERR-FULL`), and out-of-bounds handles (`FA-ERR-OOB`).
- **Bounded ring-buffer math**: `fa-ring-next`, `fa-ring-count`, `fa-ring-full?`, `fa-ring-empty?`.

## Use it

```bash
alien-run --lib-dir alien-libs/fixedarena/lib your_program.aln
```

## Test

```bash
make test
```

## License

MIT or Apache-2.0, at your option.
