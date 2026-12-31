# alien-membudget

Will a model fit in memory, and how fast can it run at best, in pure [Alien](https://github.com/alienlang/alien). No I/O, no capabilities (`--caps none --strict-types`).

Answers "does this model fit?" before anything is loaded, with integer arithmetic that saturates instead of wrapping.

```lisp
(import membudget :as mb)
(mb/mb-weight-bytes 4000000000 800)              ; 4e9 parameters at 8.00 bits: 4000000000 bytes
(mb/mb-swap-risk-level total-bytes limit-bytes)  ; 0 safe, 1 tight, 2 danger, 3 does not fit
```

- Counts weights, paged KV cache, linear-attention state, draft model, scratch space and a reserve.
- `mb-max-batch-slots` gives the largest batch that fits. `mb-roofline-toks-x100` gives the highest token rate that
  memory bandwidth allows.
- Negative input and overflow count as "does not fit".

Bits per weight and rates are scaled by 100. The module imports nothing.

## Use it

Clone this repository and pass the library directory of this package to the compiler (Alien v0.1.1):

```bash
alien-run --lib-dir alien-libs/membudget/lib your_program.aln
```

## Test

```bash
make test
```

## License

MIT or Apache-2.0, at your option.
