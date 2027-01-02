# alien-wer

Speech and text recognition evaluation metrics in pure [Alien](https://github.com/alienlang/alien). No I/O, no capabilities (`--caps none --strict-types`), and only `result` from the Alien standard library.

- Exact Levenshtein alignment counts (`subs`, `dels`, `ins`, `ref-len`, `hyp-len`) and edit-operation alignment traces (`word-align-ops`, `word-align`, `token-align`).
- Word Error Rate (`wer`), UTF-8 Character Error Rate (`cer`), Match Error Rate (`mer`), Word Info Preserved/Lost (`wip`/`wil`), and micro/macro corpus aggregation.
- Composable ASR text normalization (`wer-normalize-asr`, `normalize-asr`, `strip-punctuation`, `collapse-ws`, `normalized-wer`).
- Inverse real-time factor (`rtfx`), word timestamp MAE/RMSE/max error, insertion hallucination rate, and deterministic paired bootstrap confidence intervals.

## Leaf Modules

All core modules compile standalone with `--caps none --strict-types` and zero imports:

- `lib/wer/utf8.aln` — RFC 3629 UTF-8 validation, word tokenization, and unboxed scalar packing.
- `lib/wer/normalize.aln` — ASR lowercase, punctuation stripping, and whitespace collapsing.
- `lib/wer/levenshtein.aln` — O(m) packed S/D/I DP, unboxed `i64-vec` CER DP, MER/WIP/WIL, and exact alignment op backtrace.
- `lib/wer/stats.aln` — Corpus aggregation, RTFx, timestamp errors, and zero-alloc paired bootstrap CI.
- `lib/wer.aln` — Thin facade re-exporting all leaves with `result/Result` error handling.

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
