# alien-bitwriter

Big-endian bit writer with unsigned and signed Exp-Golomb codes in pure [Alien](https://github.com/alienlang/alien). No I/O, no capabilities (`--caps none --strict-types`), and zero imports.

Writes arbitrary 0..32-bit fields, `ue(v)` and `se(v)` codes into a caller-owned `!i32-vec` with explicit overflow detection (no hidden allocation).

```lisp
(import bitwriter :as bw)
(let* (((buf !i32-vec) (bw/bits-reset (i32-vec-make 64 0) 8 64))
       ((b1 !i32-vec) (bw/put-ue buf 42))
       ((b2 !i32-vec) (bw/put-se b1 -7))
       ((done !i32-vec) (bw/bits-finish b2 8)))
  (i32-vec-ref done (bw/S-NBYTES)))
```

## Use it

```bash
alien-run --lib-dir alien-libs/bitwriter/lib your_program.aln
```

## Test

```bash
make test
```
