# alien-statemachine

Rive-inspired deterministic reactive state machine & tiny byte-budget (`<= 1,024 B`) policy evaluator in pure [Alien](https://github.com/alienlang/alien). No I/O, no imports, no capabilities (`--caps none --strict-types`).

```lisp
(import statemachine :as sm)

(sm/max-policy-bytes)                         ; 1024
(sm/guard-holds? (sm/op-ge) 75 50)            ; t
(sm/eval-policy-bytes-tick policy 0 packed-inputs 4)
```

- **Hard DoS bounds**: `<= 1,024 B` policy, `<= 64` states, `<= 256` transitions, `<= 32` inputs, `<= 8` steps/tick.
- **Zero-FFI binary codec**: `encode-policy-bytes`, `decode-policy-transitions`, `validate-policy-bytes`, `eval-tick`, `eval-policy-bytes-tick`.

## Use it

```bash
alien-run --lib-dir alien-libs/statemachine/lib your_program.aln
```

## Test

```bash
make test
```

## License

MIT or Apache-2.0, at your option.
