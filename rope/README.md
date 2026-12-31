# alien-rope

Rotary position tables for text and pictures, in pure [Alien](https://github.com/alienlang/alien). No I/O, no capabilities (`--caps none --strict-types`), and only the Alien standard library.

Builds the cosine and sine tables of rotary position embedding, for one axis (text) or several (pictures).

```lisp
(import rope :as r)
(r/tables (r/concat-ids (r/text-ids 512 4) (r/grid-ids 32 32 0)) (list 32 32 32 32) 2000.0)   ; FLUX.2, 512x512
(r/tables (r/text-ids 512 1) (list 128) 1000000.0)                                            ; Qwen 3
```

A table has one row per token and half the head size as columns. Neighbouring channels `2k` and `2k+1` form a pair in
FLUX; Qwen and Llama pair channel `k` with `k + head/2`. The tables are the same for both.

The tests compare with values from mflux 0.18.

## Use it

Clone this repository and pass the library directory of this package to the compiler (Alien v0.1.1):

```bash
alien-run --lib-dir alien-libs/rope/lib --lib-dir ~/.alien/lib your_program.aln
```

## Test

```bash
make test
```

## License

MIT or Apache-2.0, at your option.
