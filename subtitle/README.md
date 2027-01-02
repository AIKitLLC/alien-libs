# alien-subtitle

Timed subtitle and transcript formatters in pure [Alien](https://github.com/alienlang/alien). No I/O, no capabilities (`--caps none --strict-types`), and only `sjson` and `ml.math_pure` from the Alien standard library.

- Formats timestamps for SubRip (`SRT`), WebVTT (`VTT`), and synchronized lyrics (`LRC`) with clamping for NaN/negative/overflow values.
- Groups timed `WordSpan` entries into `Cue` records by word count and duration limits.
- Exports `SRT`, `WebVTT`, `CSV`, `LRC`, JSON, and Vosk partial/final JSON.
- Extracts or strips `<|...|>` rich speech tags.

```lisp
(import subtitle :as sub)
(sub/cues-to-srt (sub/words-to-cues words 8 4.0))
```

## Use it

```bash
alien-run --lib-dir alien-libs/subtitle/lib --lib-dir ~/.alien/lib your_program.aln
```

## Test

```bash
make test
```
