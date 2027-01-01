# alien-libs

Small libraries in pure [Alien](https://github.com/alienlang/alien). Each folder is one package that can be used on its
own.

| Folder | Package | What it does |
|---|---|---|
| [`bitwriter/`](bitwriter/) | `alien-bitwriter` | Big-endian bit writer with Exp-Golomb codes over a caller buffer |
| [`easing/`](easing/) | `alien-easing` | Deterministic Q16 fixed-point animation easing and interpolation |
| [`fbank/`](fbank/) | `alien-fbank` | Kaldi/Whisper log-mel filterbanks, real FFT/STFT, resampler and VAD DSP |
| [`flowmatch/`](flowmatch/) | `alien-flowmatch` | Flow-matching schedule for few-step image models |
| [`gaussian/`](gaussian/) | `alien-gaussian` | Repeatable Box-Muller Gaussian noise from a seed (`xoshiro128++`) |
| [`goap/`](goap/) | `alien-goap` | Bounded 64-bit bitset GOAP A* planner |
| [`membudget/`](membudget/) | `alien-membudget` | Will a model fit in memory, and how fast can it run at best |
| [`quant/`](quant/) | `alien-quant` | Weight quantization kernels (`Q4_0`/`Q4_K`, `Q8_0`, `NF4`/`NF4-DQ`) |
| [`redact/`](redact/) | `alien-redact` | Masks credentials and personal data in free text |
| [`rope/`](rope/) | `alien-rope` | Rotary position tables for text and pictures |
| [`safetensors/`](safetensors/) | `alien-safetensors` | SafeTensors index reader, float decoder and writer |
| [`statbench/`](statbench/) | `alien-statbench` | Quantiles, paired bootstrap CI and sign-flip permutation p-values |
| [`subtitle/`](subtitle/) | `alien-subtitle` | SRT, WebVTT, CSV, LRC, JSON and Vosk subtitle formatters |
| [`think/`](think/) | `alien-think` | Streaming `<think>...</think>` splitter, effort policy and context guard |
| [`tokenizer/`](tokenizer/) | `alien-tokenizer` | Hugging Face `tokenizer.json` reader and BPE codec |
| [`topk/`](topk/) | `alien-topk` | Stable min-heap top-k selection over `f64-vec` scores |
| [`wcag/`](wcag/) | `alien-wcag` | Exact WCAG 2.1 sRGB luminance and contrast ratio via integer LUT |
| [`wer/`](wer/) | `alien-wer` | Exact Levenshtein S/D/I edit counts, WER, CER, RTFx and bootstrap CI |

## Use one package

Clone this repository and pass only the folder you need:

```bash
alien-run --lib-dir alien-libs/redact/lib your_program.aln
```

Each package has an `alien.sexp` in the draft format of [alien-deps](https://github.com/alienlang/alien-deps), Alien's
experimental package manager, which selects a folder with `(subdir "redact")`. This has not been tested with that tool,
which had no release when this was written.

## Add a package

- One folder with its own `alien.sexp`, `README.md`, `Makefile` with a `test` target, both license files, `lib/` and
  `tests/`.
- One namespace: every module is `<name>` or starts with `<name>.`.
- No dependency on another folder here. A package must work when it is the only one fetched.

## Releases

Tags name the package: `<folder>-v<version>`, for example `redact-v0.1.1`. A published tag never moves. The older tag
`v0.1.0` is `alien-redact` 0.1.0 from before this repository held several packages, with the package at the root.

## Test

```bash
make test
```

## License

MIT or Apache-2.0, at your option. See [LICENSE-MIT](LICENSE-MIT) and [LICENSE-APACHE](LICENSE-APACHE).
