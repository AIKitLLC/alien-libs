# alien-gpucheck

Checks a kernel's numbers against reference answers, in pure [Alien](https://github.com/alienlang/alien). Zero imports, no I/O, no capabilities (`--caps none --strict-types`).

- `err-of` compares two `f32-vec`s: relative L2 error, largest error over largest answer, and the worst single element. Empty input, a length mismatch, a NaN or an infinity gives `1e30`, which `err-within?` refuses at any limit.
- `err-within?` is the gate: the first two must be below the limit. Single elements near zero are reported, not judged.
- `peak-of` compares lists that may hold NaN and infinity: the same special value in the same place counts as equal. Empty lists give `1e30`.
- `noise`, `noise-f32` and `noise-f32s` make test inputs from a seed. The same seed gives the same numbers, and every value is exact in f32.

It runs on the CPU and has no GPU code.

```lisp
(import gpucheck :as gc)
(let ((e (gc/err-of got want)))
  (if (gc/err-within? e 1e-5) "ok" (gc/err-show e)))
(gc/noise-f32s 4096 7)   ; 4096 values in [-1, 1), seed 7
```

For medians and quantiles of timings, see `alien-statbench`.

## Use it

Clone this repository and pass the library directory of this package to the compiler:

```bash
alien-run --lib-dir alien-libs/verification-dx/gpucheck/lib your_program.aln
```

## Test

```bash
make test
```

## License

MIT or Apache-2.0, at your option. See [LICENSE-MIT](LICENSE-MIT) and [LICENSE-APACHE](LICENSE-APACHE).
