# alien-witcap

WASI-inspired 10-bit deny-by-default capability lattice, least-privilege policy checker, transitive dependency capability propagator, and upgrade escalation auditor in pure [Alien](https://github.com/alienlang/alien).

No I/O, no imports, no capabilities (`--caps none --strict-types`). Inspired by WebAssembly WASI 0.2 / Component Model WIT (`bytecodealliance/wasmtime`) and Deno permission sandboxes (`denoland/std`).

```lisp
(import witcap :as wc)

(wc/wit-parse "clock+fs-read+net-client")      ; 41
(wc/wit-format 41)                             ; "clock+fs-read+net-client"
(wc/wit-risk-score 41)                         ; 24 / 100
(wc/wit-subset? (wc/CAP-FS-READ) 41)           ; t
(wc/wit-audit-upgrade 1 33 9)                  ; denied: ceiling-exceeded:net-client
```

- **10 orthogonal capability bits (`0..1023`)**: `clock`, `random`, `stdio`, `fs-read`, `fs-write`, `net-client`, `net-listen`, `env`, `proc`, `ffi`.
- **Exact lattice & risk scoring**: `wit-union`, `wit-intersect`, `wit-escalation`, `wit-subset?`, `wit-popcount`, and exact `0..100` `wit-risk-score`.
- **Canonical parser/formatter**: strict fail-closed parsing (`wit-parse`) rejecting empty tokens, duplicates, unknown names, and oversize strings.
- **Transitive propagation & upgrade gate**: detects ambient authority inherited from dependencies (`wit-propagate-caps`) and flags capability escalation or policy-ceiling breaches (`wit-audit-upgrade`).

## Use it

```bash
alien-run --lib-dir alien-libs/witcap/lib your_program.aln
```

## Test

```bash
make test
make mutation
```

## License

MIT or Apache-2.0, at your option. See [LICENSE-MIT](LICENSE-MIT) and [LICENSE-APACHE](LICENSE-APACHE).
