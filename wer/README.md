# alien-wer

Speech and text recognition evaluation metrics in pure [Alien](https://github.com/alienlang/alien). No I/O, no capabilities (`--caps none --strict-types`), and only `result` from the Alien standard library.

- Exact Levenshtein alignment counts (`subs`, `dels`, `ins`, `ref-len`, `hyp-len`).
- Word Error Rate (`wer`), UTF-8 Character Error Rate (`cer`), and micro/macro corpus aggregation.
- Inverse real-time factor (`rtfx`), word timestamp MAE/RMSE/max error, insertion hallucination rate, and deterministic paired bootstrap confidence intervals.

```lisp
(import wer :as mt)
(mt/wer "the big cat sat" "a big cat here now")  ; => Ok 0.75
```

## Use it

```bash
alien-run --lib-dir alien-libs/wer/lib --lib-dir ~/.alien/lib your_program.aln
```

## Test

```bash
make test
```
