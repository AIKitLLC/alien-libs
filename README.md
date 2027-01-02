# alien-libs

Small libraries in pure [Alien](https://github.com/alienlang/alien). Each folder is one package that can be used on its
own.

| Folder | Package | What it does |
|---|---|---|
| [`bitwriter/`](bitwriter/) | `alien-bitwriter` | Big-endian bit writer with Exp-Golomb codes over a caller buffer |
| [`coreprinciples/`](coreprinciples/) | `alien-coreprinciples` | Core Principles v1.0 (`#8033`) SKY/WHY gate, `I*C/E` math, and `studio://principles/core` MCP envelope |
| [`cropdiff/`](cropdiff/) | `alien-cropdiff` | Deterministic 5-crop diagnostic refiner & region-preserving visual diff kernel |
| [`easing/`](easing/) | `alien-easing` | Deterministic Q16 fixed-point animation easing and interpolation |
| [`edge_kernels_abi/`](edge_kernels_abi/) | `alien-edge_kernels_abi` | Single-source Edge WASM flat-ABI wire codec, DoS validators & chained FNV-1a receipt proof leaf |
| [`fbank/`](fbank/) | `alien-fbank` | Kaldi/Whisper log-mel filterbanks, real FFT/STFT, resampler and VAD DSP |
| [`fixedarena/`](fixedarena/) | `alien-fixedarena` | Zero-allocation bounded generation-tagged slab/arena & ring allocator with UAF/double-free rejection |
| [`flowmatch/`](flowmatch/) | `alien-flowmatch` | Flow-matching schedule for few-step image models |
| [`gaussian/`](gaussian/) | `alien-gaussian` | Repeatable Box-Muller Gaussian noise from a seed (`xoshiro128++`) |
| [`goap/`](goap/) | `alien-goap` | Bounded u64-bitset Goal-Oriented Action Planning (GOAP) A* planner |
| [`hybridbridge/`](hybridbridge/) | `alien-hybridbridge` | Fail-closed external-asset SHA-256, MIME-magic, SSRF & leak verifier |
| [`isodiorama/`](isodiorama/) | `alien-isodiorama` | Isometric 3D dollhouse camera, 2-wall cutaway culling, 3-mood lighting, and ray-AABB picking |
| [`libvitals/`](libvitals/) | `alien-libvitals` | Pure-Alien SemVer drift gate, immutable SHA-256 pin parser & Vitals SLA evaluator |
| [`membudget/`](membudget/) | `alien-membudget` | Will a model fit in memory, and how fast can it run at best |
| [`pitcore/`](pitcore/) | `alien-pitcore` | PITest-style S-expression mutation testing engine core |
| [`pose14/`](pose14/) | `alien-pose14` | Physics-constrained 14-bone procedural pose & analytic 2-bone IK solver |
| [`quality_daemon/`](quality_daemon/) | `alien-quality_daemon` | Quality sub-daemon router, hard DoS bounds & constant-time chained SHA-256 receipt verifier leaf |
| [`quant/`](quant/) | `alien-quant` | Weight quantization kernels (`Q4_0`/`Q4_K`, `Q8_0`, `NF4`/`NF4-DQ`) |
| [`receiptproof/`](receiptproof/) | `alien-receiptproof` | Tamper-evident chained SHA-256/FNV receipt verifier & Core Principles v1.0 (`#8033`) SKY provenance envelope |
| [`redact/`](redact/) | `alien-redact` | Masks credentials and personal data in free text |
| [`regcheck/`](regcheck/) | `alien-regcheck` | Deterministic Pure-Alien leaf registry & compiler ABI compatibility validator |
| [`rope/`](rope/) | `alien-rope` | Rotary position tables for text and pictures |
| [`safetensors/`](safetensors/) | `alien-safetensors` | SafeTensors index reader, float decoder and writer |
| [`sdfaccel/`](sdfaccel/) | `alien-sdfaccel` | BVH/AABB spatial pruning, Keinert adaptive SDF sphere-tracing & FNV-1a frame receipt leaf |
| [`springpolicy/`](springpolicy/) | `alien-springpolicy` | Tiny byte-budget 16-keyframe choreography & damped spring-damper physics compiler |
| [`statbench/`](statbench/) | `alien-statbench` | Quantiles, paired bootstrap CI and sign-flip permutation p-values |
| [`statemachine/`](statemachine/) | `alien-statemachine` | Rive-inspired deterministic reactive state machine & tiny byte-budget policy evaluator |
| [`subtitle/`](subtitle/) | `alien-subtitle` | SRT, WebVTT, CSV, LRC, JSON and Vosk subtitle formatters |
| [`temporalflicker/`](temporalflicker/) | `alien-temporalflicker` | 16-frame luma flicker, block-motion optical-flow jitter & multi-viewport stability gate |
| [`think/`](think/) | `alien-think` | Streaming `<think>...</think>` splitter, effort policy and context guard |
| [`tilelod/`](tilelod/) | `alien-tilelod` | Deterministic 2-tier Draft/Final Tile-LOD viewport frame scheduler |
| [`tokenizer/`](tokenizer/) | `alien-tokenizer` | Hugging Face `tokenizer.json` reader and BPE codec |
| [`topk/`](topk/) | `alien-topk` | Stable min-heap top-k selection over `f64-vec` scores |
| [`wcag/`](wcag/) | `alien-wcag` | Exact WCAG 2.1 sRGB luminance and contrast ratio via integer LUT |
| [`weightedaxes/`](weightedaxes/) | `alien-weightedaxes` | Deterministic 30-axis (5×6) multi-level weighted benchmark & ICE priority scorer |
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

## C-ABI Export Contract (`cabi/`)

See [`cabi/README.md`](cabi/README.md) for the standalone C99 header contract (`cabi/aikit_alien_leaves.h`) and deterministic layout/size/alignment verifier (`make -C cabi test`) covering core Pure-Alien leaf libraries for C, Swift/macOS, and WASM host bindings.

## Cross-ADE MCP & Skills Kit

See [`ade/README.md`](ade/README.md) for drop-in MCP server configs (**Antigravity, Claude Code, Codex, Gemini CLI, Cursor**), the **zero-compiler-install prebuilt 0-import WASM** stdio MCP bridge (`ade/mcp/server.mjs` + `ade/wasm/aikit_ade_kernels.wasm`) exposing `studio://principles/core`, `studio://registry/index`, and Pure-Alien leaves, progressive-disclosure `SKILL.md` modules, and 1-command verification (`node ade/smoke-test.mjs`).

## Governance, PR Format & Automated Vitals (`#8033` SKY)

- **Operating SSOT:** [`AGENTS.md`](AGENTS.md) and [`CONTRIBUTING.md`](CONTRIBUTING.md) (mirrored by `CLAUDE.md`, `GEMINI.md`, and `.github/copilot-instructions.md`).
- **Mandatory PR Template:** Every PR MUST follow the exact 6-section SKY format in [`.github/pull_request_template.md`](.github/pull_request_template.md) — enforced fail-closed by [`tools/check_pr_governance.mjs`](tools/check_pr_governance.mjs) in [`.github/workflows/pr-governance.yml`](.github/workflows/pr-governance.yml).
- **Automated CI Vitals Commenting:** Every PR or `main` push modifying any package's `lib/**` or `alien.sexp` automatically triggers [`.github/workflows/vitals-auto-comment.yml`](.github/workflows/vitals-auto-comment.yml) ([`tools/post_ci_vitals.mjs`](tools/post_ci_vitals.mjs)), which compiles with SHA-256 verified Alien (`-O2 --strict-types`), measures real CI Vitals (`ns/op` / native wall latency, 3-size scaling, OS Peak RSS, `--gc-size 65536`, binary size, `source_sha256`, `manifest_sha256`, `pin_spec`), and idempotently upserts a tamper-proof `<!-- vitals-ci:v1 ... -->` comment onto each target `[Vitals][<pkg>]` issue (created via [`.github/ISSUE_TEMPLATE/vitals_ledger.md`](.github/ISSUE_TEMPLATE/vitals_ledger.md)) and onto the PR.

## Test

```bash
make test
```

## License

MIT or Apache-2.0, at your option. See [LICENSE-MIT](LICENSE-MIT) and [LICENSE-APACHE](LICENSE-APACHE).
