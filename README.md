# alien-libs

Small, standalone libraries in pure [Alien](https://github.com/alienlang/alien) (`--caps none --strict-types`). All **42 packages** (107 `.aln` modules, 76 zero-import leaves) are physically organized into **6 infra-group subdirectories** (Option B, SSOT: [`catalog.json`](catalog.json) / [`catalog.sexp`](catalog.sexp), verified via `make check-catalog`). Each `<infra-group>/<pkg>/` folder works on its own with zero cross-package imports.

## Physical 6-Group Infra Layout

| Infra Group | Packages | Scoped Test Target | Focus |
|---|---:|---|---|
| [`ai-inference/`](ai-inference/) | 7 | `make -j test-ai-inference` | AI & Model Inference |
| [`audio-speech/`](audio-speech/) | 3 | `make -j test-audio-speech` | Audio & Speech Processing |
| [`graphics-media/`](graphics-media/) | 11 | `make -j test-graphics-media` | Graphics, Media & UI Accessibility |
| [`algorithms-math/`](algorithms-math/) | 6 | `make -j test-algorithms-math` | Algorithms, Planning & Statistics |
| [`security-governance/`](security-governance/) | 7 | `make -j test-security-governance` | Security & Governance |
| [`verification-dx/`](verification-dx/) | 8 | `make -j test-verification-dx` | Verification & Developer Experience |

### AI & Model Inference (`ai-inference/`, 7 packages)

LLM and diffusion inference primitives: quantization kernels, tokenization, RoPE tables, flow-matching schedules, SafeTensors I/O, memory budgets, and reasoning stream guards. Run scoped tests with `make -j test-ai-inference`.

| Path | Package | Modules (Zero-Import) | Dependencies | What it does |
|---|---|---:|---|---|
| [`ai-inference/flowmatch/`](ai-inference/flowmatch/) | `alien-flowmatch` | 1 (0) | `stdlib-only` | Flow-matching timestep schedule for few-step diffusion/image models (e.g., FLUX) |
| [`ai-inference/membudget/`](ai-inference/membudget/) | `alien-membudget` | 1 (1) | `zero-import` | Overflow-safe unified-memory budget and theoretical bandwidth roofline estimator |
| [`ai-inference/quant/`](ai-inference/quant/) | `alien-quant` | 5 (4) | `zero-import` | Weight quantization kernels (Q4_0/Q4_K, Q8_0, NF4/NF4-DQ) |
| [`ai-inference/rope/`](ai-inference/rope/) | `alien-rope` | 1 (0) | `stdlib-only` | Rotary position embedding (RoPE) cosine/sine tables for 1D text and multi-axis vision |
| [`ai-inference/safetensors/`](ai-inference/safetensors/) | `alien-safetensors` | 3 (2) | `zero-import` | SafeTensors header index reader, float decoder, and writer |
| [`ai-inference/think/`](ai-inference/think/) | `alien-think` | 1 (1) | `zero-import` | Streaming <think>...</think> reasoning splitter, effort policy, and context-window guard |
| [`ai-inference/tokenizer/`](ai-inference/tokenizer/) | `alien-tokenizer` | 5 (3) | `stdlib-only` | Hugging Face tokenizer.json reader and BPE codec |

### Audio & Speech Processing (`audio-speech/`, 3 packages)

Speech DSP front-ends (log-mel filterbanks, real FFT/STFT, resampler, VAD), ASR evaluation metrics (Levenshtein WER/CER, RTFx, bootstrap CI), and timed subtitle formatters. Run scoped tests with `make -j test-audio-speech`.

| Path | Package | Modules (Zero-Import) | Dependencies | What it does |
|---|---|---:|---|---|
| [`audio-speech/fbank/`](audio-speech/fbank/) | `alien-fbank` | 7 (3) | `stdlib-only` | Kaldi/Whisper log-mel filterbanks, real FFT/STFT, resampler, and VAD DSP |
| [`audio-speech/subtitle/`](audio-speech/subtitle/) | `alien-subtitle` | 4 (3) | `stdlib-only` | SRT, WebVTT, CSV, LRC, JSON, and Vosk subtitle formatters |
| [`audio-speech/wer/`](audio-speech/wer/) | `alien-wer` | 5 (4) | `stdlib-only` | Exact Levenshtein S/D/I edit counts, WER, CER, RTFx, and bootstrap CI |

### Graphics, Media & UI Accessibility (`graphics-media/`, 11 packages)

2D/3D isometric geometry, BVH/SDF sphere tracing, procedural 14-bone IK animation, visual diff QA, temporal flicker checks, tile-LOD scheduling, reactive state machines, spring choreography, Q16 easing, WCAG contrast, and bitstream coding. Run scoped tests with `make -j test-graphics-media`.

| Path | Package | Modules (Zero-Import) | Dependencies | What it does |
|---|---|---:|---|---|
| [`graphics-media/bitwriter/`](graphics-media/bitwriter/) | `alien-bitwriter` | 2 (1) | `zero-import` | Big-endian bit writer with unsigned and signed Exp-Golomb codes over a caller buffer |
| [`graphics-media/cropdiff/`](graphics-media/cropdiff/) | `alien-cropdiff` | 5 (4) | `zero-import` | Deterministic 5-crop diagnostic refiner and region-preserving RGBA visual diff kernel |
| [`graphics-media/easing/`](graphics-media/easing/) | `alien-easing` | 2 (1) | `zero-import` | Deterministic Q16 fixed-point animation easing and interpolation |
| [`graphics-media/isodiorama/`](graphics-media/isodiorama/) | `alien-isodiorama` | 5 (4) | `stdlib-only` | Isometric 3D dollhouse camera, 2-wall cutaway culling, 3-mood lighting, and ray-AABB picking |
| [`graphics-media/pose14/`](graphics-media/pose14/) | `alien-pose14` | 4 (3) | `stdlib-only` | Physics-constrained 14-bone procedural pose, ROM constraints, and analytic 2-bone IK solver |
| [`graphics-media/sdfaccel/`](graphics-media/sdfaccel/) | `alien-sdfaccel` | 1 (1) | `zero-import` | Pure-Alien BVH/AABB spatial pruning, Keinert adaptive SDF sphere-tracing step controller, and FNV-1a frame receipt leaf |
| [`graphics-media/springpolicy/`](graphics-media/springpolicy/) | `alien-springpolicy` | 1 (1) | `zero-import` | Tiny byte-budget 16-keyframe choreography and damped spring-damper secondary-motion physics compiler |
| [`graphics-media/statemachine/`](graphics-media/statemachine/) | `alien-statemachine` | 1 (1) | `zero-import` | Rive-inspired deterministic reactive state machine and tiny byte-budget policy evaluator |
| [`graphics-media/temporalflicker/`](graphics-media/temporalflicker/) | `alien-temporalflicker` | 1 (1) | `zero-import` | Deterministic 16-frame luma flicker, block-motion optical-flow jitter, and multi-viewport stability gate |
| [`graphics-media/tilelod/`](graphics-media/tilelod/) | `alien-tilelod` | 1 (1) | `zero-import` | Deterministic 2-tier Draft/Final Tile-LOD viewport frame scheduler |
| [`graphics-media/wcag/`](graphics-media/wcag/) | `alien-wcag` | 4 (3) | `zero-import` | Exact WCAG 2.1 sRGB luminance and contrast ratio via 256-entry integer LUT |

### Algorithms, Planning & Statistics (`algorithms-math/`, 6 packages)

Deterministic algorithms and math utilities: bounded generation-tagged slab arenas, Box-Muller Gaussian sampling, bounded GOAP A* planning, circular ring buffers, statistical benchmark inference, and stable min-heap top-k selection. Run scoped tests with `make -j test-algorithms-math`.

| Path | Package | Modules (Zero-Import) | Dependencies | What it does |
|---|---|---:|---|---|
| [`algorithms-math/fixedarena/`](algorithms-math/fixedarena/) | `alien-fixedarena` | 1 (1) | `zero-import` | Zero-allocation bounded fixed-capacity generation-tagged slab/arena and ring-buffer allocator with UAF/double-free rejection |
| [`algorithms-math/gaussian/`](algorithms-math/gaussian/) | `alien-gaussian` | 1 (0) | `stdlib-only` | Repeatable Box-Muller standard-normal f32-vec generator seeded via xoshiro128++ |
| [`algorithms-math/goap/`](algorithms-math/goap/) | `alien-goap` | 1 (1) | `zero-import` | Bounded u64-bitset Goal-Oriented Action Planning (GOAP) A* planner with depth-aware pruning |
| [`algorithms-math/ringbuf/`](algorithms-math/ringbuf/) | `alien-ringbuf` | 1 (1) | `zero-import` | Bounded fixed-capacity circular ring buffer, 4-state backpressure classifier, and exact sliding-window stream aggregator |
| [`algorithms-math/statbench/`](algorithms-math/statbench/) | `alien-statbench` | 4 (3) | `zero-import` | O(n log n) heapsort, quantiles, paired bootstrap CI, and sign-flip permutation p-values |
| [`algorithms-math/topk/`](algorithms-math/topk/) | `alien-topk` | 2 (1) | `zero-import` | Stable O(n log k) min-heap top-k selection over f64-vec scores |

### Security & Governance (`security-governance/`, 7 packages)

Core Principles v1.0 (#8033) deterministic runtime gates, tamper-evident receipt chains, PII/credential redaction, external-asset SHA-256/SSRF verification, lockfile integrity & SBOM emission, WASI capability lattices, and 30-axis weighted governance scoring. Run scoped tests with `make -j test-security-governance`.

| Path | Package | Modules (Zero-Import) | Dependencies | What it does |
|---|---|---:|---|---|
| [`security-governance/coreprinciples/`](security-governance/coreprinciples/) | `alien-coreprinciples` | 5 (4) | `zero-import` | Core Principles v1.0 (#8033) SKY/WHY compliance gate, I*C/E priority math, and studio://principles/core MCP envelope |
| [`security-governance/hybridbridge/`](security-governance/hybridbridge/) | `alien-hybridbridge` | 1 (1) | `zero-import` | Fail-closed external-asset SHA-256, MIME-magic, SSRF, and leak verifier |
| [`security-governance/lockcheck/`](security-governance/lockcheck/) | `alien-lockcheck` | 1 (1) | `zero-import` | Canonical lockfile integrity verifier, constant-scan SHA-256 tamper detector, SPDX allowlist gate, and deterministic JSON SBOM emitter |
| [`security-governance/receiptproof/`](security-governance/receiptproof/) | `alien-receiptproof` | 1 (1) | `zero-import` | Tamper-evident chained SHA-256/FNV receipt verifier and Core Principles v1.0 (#8033) SKY provenance envelope builder |
| [`security-governance/redact/`](security-governance/redact/) | `alien-redact` | 8 (7) | `zero-import` | Masks credentials, Luhn PANs, and personal data in free text |
| [`security-governance/weightedaxes/`](security-governance/weightedaxes/) | `alien-weightedaxes` | 4 (3) | `zero-import` | Deterministic 30-axis (5-level x 6-axis) multi-level weighted benchmark and ICE priority scorer |
| [`security-governance/witcap/`](security-governance/witcap/) | `alien-witcap` | 1 (1) | `zero-import` | WASI-inspired 10-bit deny-by-default capability lattice, transitive dependency propagation, and upgrade escalation auditor |

### Verification & Developer Experience (`verification-dx/`, 8 packages)

Pure-Alien dependency DAG & MVS resolver, Edge WASM flat-ABI wire codec, SemVer/SHA-256 vitals pin gate, performance/memory scaling guard, PITest-style mutation engine core, quality daemon router, registry/ABI validator, plus Cross-ADE MCP, C-ABI, Registry & Vitals kits. Run scoped tests with `make -j test-verification-dx`.

| Path | Package | Modules (Zero-Import) | Dependencies | What it does |
|---|---|---:|---|---|
| [`verification-dx/depgraph/`](verification-dx/depgraph/) | `alien-depgraph` | 1 (1) | `zero-import` | Deterministic dependency DAG Kahn topological scheduler, cycle counter, reverse-dep impact analyzer, and Go-style MVS resolver |
| [`verification-dx/edge_kernels_abi/`](verification-dx/edge_kernels_abi/) | `alien-edge_kernels_abi` | 1 (1) | `zero-import` | Single-source Edge WASM flat-ABI wire codec, DoS dimension validators, and chained dual-lane FNV-1a receipt proof leaf |
| [`verification-dx/gpucheck/`](verification-dx/gpucheck/) | `alien-gpucheck` | 1 (1) | `zero-import` | Error measures and repeatable f32 test inputs for checking GPU kernels against reference answers |
| [`verification-dx/libvitals/`](verification-dx/libvitals/) | `alien-libvitals` | 1 (1) | `zero-import` | Pure-Alien SemVer drift gate, immutable SHA-256 pin parser, and Vitals SLA evaluator |
| [`verification-dx/perfguard/`](verification-dx/perfguard/) | `alien-perfguard` | 1 (1) | `zero-import` | Deterministic 3-size memory-growth classifier and fail-closed RSS and latency budget-cap verifier |
| [`verification-dx/pitcore/`](verification-dx/pitcore/) | `alien-pitcore` | 9 (2) | `zero-import` | Pure-Alien PITest-style S-expression mutation testing engine core |
| [`verification-dx/quality_daemon/`](verification-dx/quality_daemon/) | `alien-quality_daemon` | 1 (1) | `zero-import` | Pure-Alien quality sub-daemon command router, hard DoS bounds validator, and constant-time chained SHA-256 receipt verifier |
| [`verification-dx/regcheck/`](verification-dx/regcheck/) | `alien-regcheck` | 1 (1) | `zero-import` | Deterministic Pure-Alien leaf registry and compiler ABI compatibility validator |

## Auxiliary Repo Kits

- [`ade/`](ade/) — Cross-ADE zero-compiler-install MCP server (`0`-import WASM + `studio://principles/core`, `studio://registry/index`, `studio://vitals/ledger`) & `SKILL.md` kit
- [`cabi/`](cabi/) — Strict C99 C-ABI header contract (`make -C cabi test && make -C cabi clean`)
- [`registry/`](registry/) — Deterministic Pure-Alien leaf registry, compiler ABI pin & SHA-256 verifier (`node registry/verify_registry.mjs`)
- [`vitals/`](vitals/) — Pure-Alien SemVer drift & SHA-256 source-hash pin lockfile (`make check-vitals`), ledger & 10x10 red-team reports

## Use One Package

Clone this repository and pass only the `<infra-group>/<pkg>/lib` folder you need:

```bash
alien-run --lib-dir alien-libs/security-governance/redact/lib your_program.aln
```

Each package has an `alien.sexp` in the draft format of [alien-deps](https://github.com/alienlang/alien-deps), which selects a folder with `(subdir "security-governance/redact")`.

## Verify Everything

```bash
make -j test                        # All 42 packages across 6 infra groups
make list-groups                    # Print physical 6-group summary
make check-catalog                  # Verify catalog.json == catalog.sexp == Makefile == README.md == CODEOWNERS
make check-vitals                   # Verify Pure-Alien SemVer drift & SHA-256 source pins (libvitals)
node registry/verify_registry.mjs   # Verify 42/42 registry & ABI compatibility
node ade/smoke-test.mjs             # Verify Cross-ADE MCP & 0-import WASM runtime
node tools/bench_perf_mem.mjs --check  # Verify -O2 speed, Peak RSS, GC-64K & 3-size scaling
make -C cabi test && make -C cabi clean
```

## Contributing & PR Governance

- Operating instructions (SSOT): [`AGENTS.md`](AGENTS.md) and [`CONTRIBUTING.md`](CONTRIBUTING.md)
- Every PR MUST follow [`.github/pull_request_template.md`](.github/pull_request_template.md) (enforced by `.github/workflows/pr-governance.yml`).
- Library PRs automatically measure real CI Vitals and upsert comments onto target `[Vitals][<pkg>]` issues via `.github/workflows/vitals-auto-comment.yml`.
- One namespace per package (`<pkg>` or `<pkg>.*`), zero cross-package imports, `--caps none --strict-types`, MIT OR Apache-2.0 dual-licensed.

## Automated CI Gates

GitHub Actions workflows run automatically on `push` to `main` and every `pull_request` (all with `permissions: contents: read` and SHA-256-verified toolchains):

| Workflow | File | What it enforces |
|---|---|---|
| **CI** | [`.github/workflows/ci.yml`](.github/workflows/ci.yml) | Runs `make -j test` across all 42 packages under SHA-256-verified Alien `v0.1.1` |
| **Registry & ADE DX Gate** | [`.github/workflows/registry-abi.yml`](.github/workflows/registry-abi.yml) | Catalog SSOT, C99 C-ABI header contract (`cabi/`), `registry/verify_registry.mjs`, and Cross-ADE MCP + zero-import WASM smoke tests |
| **Perf & Memory Footprint Gate** | [`.github/workflows/perf-mem-gate.yml`](.github/workflows/perf-mem-gate.yml) | Native `-O2` speed, OS peak RSS, `--gc-size 65536`, and 3-size scaling ceilings (`ade-budgets.json` + `perfguard`) |
| **Hygiene, SKY & Static Contract Gate** | [`.github/workflows/hygiene-static-gate.yml`](.github/workflows/hygiene-static-gate.yml) | Public hygiene & secret scanner, benchmark commit SHA / package SKY integrity, `alien-fmt --check`, isolated zero-import `--caps none --strict-types`, strict new-package & `pit_gated` ratchet, and Alien `v0.1.2` forward-ABI check (`tools/check_hygiene_static.mjs`) |
| **PIT Diff Mutation Gate** | [`.github/workflows/pit-diff-gate.yml`](.github/workflows/pit-diff-gate.yml) | Real K=2 `alien-pit v2.0.0` mutation testing (`>= 9000 bps`, 0 unviable, 0 flaky, anti-inflation vs `registry/registry.json`) on PR-changed lib/test/Makefile/registry targets and `perfguard` self-check on `main` (`tools/check_pit_diff.mjs`) |
| **Perf & O(n^2) Regression Gate** | [`.github/workflows/perf-regression-gate.yml`](.github/workflows/perf-regression-gate.yml) | Native `-O2` `O(n^2)` DoS & hot-path probes (`tokenizer`, `membudget`, `redact`, `statbench`) plus 5-round interleaved base-vs-head latency and OS peak RSS regression checks (`tools/check_perf_regression.mjs`) |

## Releases

Tags name the package: `<folder>-v<version>`, for example `redact-v0.1.0`. A published tag never moves.
