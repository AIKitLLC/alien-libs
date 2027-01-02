# alien-ringbuf

Bounded fixed-capacity circular ring buffer, 4-state backpressure classifier, and exact sliding-window stream aggregator in pure [Alien](https://github.com/alienlang/alien).

No I/O, no imports, no capabilities (`--caps none --strict-types`). Inspired by Abseil/Zig fixed-buffer containers (`abseil/abseil-cpp`, `ziglang/zig`), Go `container/ring` (`golang/go`), and WASI bounded streaming I/O (`bytecodealliance/wasmtime`).

```lisp
(import ringbuf :as rb)

(let* ((r0 (rb/rb-new 4))
       (r1 (rb/rb-push-overwrite r0 10))
       (r2 (rb/rb-push-overwrite r1 25))
       (r3 (rb/rb-push-overwrite r2 15)))
  (rb/rb-fill-bps r3)          ; 7500 (75.00%)
  (rb/rb-backpressure r3 7500) ; RB-BP-WARN (1)
  (rb/rb-window-sum r3))       ; 50
```

- **Fixed memory ceiling (`1..65536`)**: zero dynamic growth; invalid capacities fail closed (`rb-valid? == nil`).
- **Two persistent copy-on-write backpressure push policies (`O(cap)`)**: `rb-push-strict` (lossless, rejects new writes on full and counts drops) and `rb-push-overwrite` (telemetry ring, evicts oldest entry on full and counts drops).
- **`O(1)` queue operations & observability**: `rb-pop`, `rb-peek-at`, `rb-clear`, `rb-fill-bps`, `rb-backpressure` (`OK`, `WARN`, `FULL`, `OVERFLOWED`), and peak `high-water` tracking.
- **`O(count)` linearization & exact sliding-window aggregations**: `rb-to-vec`, `rb-window-sum`, `rb-window-min`, `rb-window-max`.

## Use it

```bash
alien-run --lib-dir alien-libs/ringbuf/lib your_program.aln
```

## Test

```bash
make test
make mutation
```

## License

MIT or Apache-2.0, at your option. See [LICENSE-MIT](LICENSE-MIT) and [LICENSE-APACHE](LICENSE-APACHE).
