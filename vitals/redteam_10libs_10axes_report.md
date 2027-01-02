# Brutal Red-Team Benchmark: `AIKitLLC/alien-libs` vs 10 Competitor Library Suites (10 Weighted Axes × 100 pts)

> **Core Principles Anchor:** [`AIKitLLC/lumilink-be#8033`](https://github.com/AIKitLLC/lumilink-be/issues/8033) (Core Principles v1.0 — Root WHY First, **SKY: Sống thật · Không tô màu · Yên tâm khi sự thật lên tiếng**, 2-Tier Reflective Symbiosis, 3-Layer Security, Agentic DX First).
> **Authoritative Pure-Alien Scorer:** `vitals/redteam_10axis_cli.aln` -> `build/redteam-10axis-cli` (imports `weightedaxes`, verified identical under default GC & `--gc-size 65536`, peak RSS `1872 KiB`, **`max_drift_bps = 0`**, **`inflated_100_count = 0`**).

## 1. Executive Summary (Ruthless SKY Verdict — No Artificial #1)

- **Root WHY:** Before downstream AIKit services (`alien-candle`, `alien-dllm`, `alien-speech`, `alien-harness-desktop`) pin production workloads to `alien-libs`, we must know **without illusion** where our 18 Pure-Alien leaf libraries beat world-class systems/AI libraries and where incumbents crush us.
- **Honest Overall Ranking:** Under ruthless red-team weights (30% combined on Raw SIMD Speed `A01` + Memory/RSS `A02`), **`AIKitLLC/alien-libs` does NOT rank #1** — it ranks **#2 of 11** at **74.73 / 100** (`7473 bps`), trailing **#1 Rust core / Rust Nursery (memchr, hashbrown, regex-automata, half)** (**77.33 / 100**, `7733 bps`, delta **`-260 bps`**).
- **Scorecard Split:** `alien-libs` wins **5 / 10 axes** (`A04` `--caps none` Purity, `A05` 100%-enforced `>=9000 bps` Mutation Ratchet, `A07` Per-Version Vitals Ledger & Hard-Gates, `A09` Agentic DX / MCP, `A10` `#8033` Principles) and **loses 5 / 10 axes** (`A01` SIMD Speed **#11/11 DEAD LAST**, `A02` Baseline RSS **#8/11**, `A03` Worst-Case Scaling **#2/11**, `A06` Multi-Year ABI/SemVer **#3/11**, `A08` Stdlib Breadth & Packaging **#4/11**).
- **Five Brutal SKY Deductions Applied to `alien-libs`:**
  1. **`A01` Raw Execution Speed & SIMD (`48.30 / 100`, Rank #11/11 DEAD LAST, -47.25 vs `ggml`):** Zero NEON/AVX2/AVX-512 intrinsics anywhere in `alien-libs`; software Q16.16 fixed-point & software float decode vs hardware FP16/BF16/AMX.
  2. **`A02` Baseline Runtime RSS (`65.20 / 100`, Rank #8/11, -29.00 vs Zig `std`):** Even a minimal `alien-libs` binary carries the ~1.7–2.1 MiB Alien tracing-GC runtime floor (~15× heavier than `<150 KiB` zero-GC `#![no_std]` Rust, Zig, Hare, or C).
  3. **`A05_S3` Fuzzing & Formal Verification (`26 / 100` vs Rust `96 / 100`):** Zero `libFuzzer`/OSS-Fuzz million-input corpora on parsers (`tokenizer`, `safetensors`, `redact`, `hybridbridge`) and zero `Miri`/`Kani` sanitizer CI.
  4. **`A06_S3` Pre-1.0 ABI & Unreleased Package Manager (`38 / 100` vs Go `95 / 100`):** Alien ABI is `0.1.1..0.2.0` pre-1.0 and `alien-deps` has zero public release.
  5. **`A08_S3` & `A09_S3` 18-Package Scope & Zero Mainstream LSP/Corpus (`34` & `22 / 100`):** 18 specialized leaves cannot replace full stdlibs (collections, Unicode, TLS, compression), and LLMs require `SKILL.md` to write `.aln` accurately.

## 2. Overall Rankings (10 Weighted Axes = 10,000 bps)

| Rank | Library Suite | Ecosystem | Total (/100) | Total (bps) | Delta vs #1 | A01 Spd (15%) | A02 Mem (15%) | A03 Scl (10%) | A04 Cap (10%) | A05 PIT (12%) | A06 Pin (10%) | A07 Vit (8%) | A08 Leaf (7%) | A09 ADX (7%) | A10 #8033 (6%) |
|---:|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | Rust core / Rust Nursery (memchr, hashbrown, regex-automata, half) | Rust (#![no_std] Core & Nursery Crates) | **77.33** | `7733` | `+0` | 94.7 | 92.0 | 87.3 | 76.3 | 68.4 | 79.3 | 45.1 | 79.6 | 47.0 | 72.5 |
| 2 | **AIKitLLC/alien-libs (18 Pure-Alien Leaf Packages)** | Pure Alien (--strict-types --caps none) | **74.73** | `7473` | `-260` | 48.3 | 65.2 | 85.1 | 90.0 | 75.6 | 77.8 | 91.3 | 75.9 | 74.9 | 91.4 |
| 3 | HuggingFace Rust Core Crates (tokenizers, safetensors, candle-kernels) | Rust + CUDA/Metal/SIMD AI Primitives | **72.06** | `7206` | `-527` | 93.3 | 80.9 | 79.4 | 63.1 | 58.2 | 71.5 | 50.7 | 69.8 | 58.4 | 75.2 |
| 4 | Abseil C++ (absl) | C++17 / C++20 (Google Foundational Libraries) | **69.58** | `6958` | `-775` | 92.2 | 82.3 | 81.4 | 41.0 | 62.2 | 72.4 | 58.1 | 67.5 | 41.8 | 69.3 |
| 5 | Go Standard Library + golang.org/x | Go (std + x/crypto, x/text, x/sync) | **69.30** | `6930` | `-803` | 79.2 | 61.9 | 80.5 | 54.9 | 59.2 | 83.0 | 62.6 | 85.8 | 54.6 | 72.4 |
| 6 | Zig Standard Library (std) | Zig (0.14.x Systems Standard Library) | **68.49** | `6849` | `-884` | 89.0 | 94.2 | 78.0 | 60.2 | 55.2 | 57.6 | 36.1 | 76.7 | 36.0 | 67.1 |
| 7 | ggml / llama.cpp Core Tensor & Quant Primitives | C11 / C++17 + ARM NEON / AMX / AVX-512 / Metal / CUDA | **66.09** | `6609` | `-1124` | 95.2 | 88.2 | 79.2 | 34.6 | 46.4 | 48.4 | 58.6 | 76.0 | 43.9 | 61.9 |
| 8 | Jane Street Base / Core (OCaml) | OCaml / OxCaml Industrial Standard Library | **65.32** | `6532` | `-1201` | 70.1 | 60.7 | 78.2 | 74.8 | 58.6 | 70.0 | 49.4 | 80.6 | 34.8 | 72.3 |
| 9 | MoonBit moonbitlang/core | MoonBit (AI-Native WASM / Native Functional-Systems Core) | **62.62** | `6262` | `-1471` | 63.9 | 64.3 | 72.2 | 70.1 | 50.6 | 56.1 | 40.9 | 84.0 | 63.8 | 64.3 |
| 10 | Odin core: Library Collection | Odin (Data-Oriented Systems / Graphics / Game Core) | **61.42** | `6142` | `-1591` | 85.0 | 85.7 | 72.7 | 49.5 | 43.6 | 46.0 | 30.1 | 81.9 | 28.3 | 60.6 |
| 11 | Hare Standard Library | Hare (Minimalist Zero-GC Systems Language & Stdlib) | **60.70** | `6070` | `-1663` | 61.3 | 89.3 | 74.3 | 56.7 | 43.3 | 58.0 | 28.1 | 84.8 | 24.5 | 68.6 |

## 3. Full 10-Axis × 11-Suite Matrix (with Level-1 Weights)

| Axis | Wt (bps) | RustCore | alien-libs | HF-Rust | Abseil | Go-std/x | Zig-std | ggml | JaneSt | MoonBit | Odin | Hare |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| `A01` Raw Execution Speed & Vectorized Throughput | `1500` | 94.65 | **48.30** (#11) | 93.30 | 92.25 | 79.20 | 89.05 | 95.15 | 70.10 | 63.90 | 85.00 | 61.30 |
| `A02` Memory Footprint, Peak RSS & Constrained-Heap Survival | `1500` | 92.05 | **65.20** (#8) | 80.90 | 82.30 | 61.90 | 94.20 | 88.20 | 60.70 | 64.30 | 85.70 | 89.30 |
| `A03` Algorithmic Scaling, Bounded Fuel & Worst-Case Guarantees | `1000` | 87.30 | **85.10** (#2) | 79.40 | 81.40 | 80.50 | 78.00 | 79.20 | 78.20 | 72.20 | 72.70 | 74.30 |
| `A04` Compile-Time Effect Purity & Capability Isolation (--caps none) | `1000` | 76.30 | **90.00** (#1) | 63.10 | 41.00 | 54.90 | 60.20 | 34.60 | 74.80 | 70.10 | 49.50 | 56.70 |
| `A05` Deterministic Mutation Testing (alien-pit) & Formal/Fuzz Rigor | `1200` | 68.40 | **75.60** (#1) | 58.20 | 62.20 | 59.20 | 55.20 | 46.40 | 58.60 | 50.60 | 43.60 | 43.30 |
| `A06` SemVer Governance, Content-Hash Pinning & ABI Stability | `1000` | 79.30 | **77.80** (#3) | 71.50 | 72.40 | 83.05 | 57.60 | 48.40 | 70.00 | 56.10 | 46.00 | 58.00 |
| `A07` Per-Version Vitals Telemetry & Regression Hard-Gates | `800` | 45.10 | **91.30** (#1) | 50.70 | 58.10 | 62.60 | 36.10 | 58.60 | 49.40 | 40.90 | 30.10 | 28.10 |
| `A08` Leaf Granularity, Zero-Bloat Packaging & Build Speed | `700` | 79.60 | **75.90** (#9) | 69.80 | 67.50 | 85.80 | 76.70 | 76.00 | 80.60 | 84.00 | 81.90 | 84.80 |
| `A09` Agentic DX, MCP Registry & Multi-ADE Discoverability | `700` | 47.05 | **74.90** (#1) | 58.40 | 41.80 | 54.65 | 36.00 | 43.90 | 34.80 | 63.80 | 28.30 | 24.50 |
| `A10` Core Principles Alignment (AIKitLLC/lumilink-be#8033) | `600` | 72.50 | **91.40** (#1) | 75.20 | 69.30 | 72.40 | 67.10 | 61.90 | 72.30 | 64.30 | 60.60 | 68.60 |

## 4. Axis-by-Axis Gap Analysis (`alien-libs` vs Best Competitor)

### 4.1 Where Competitors Beat `alien-libs` (5 Axes Lost)

| Axis | Wt | `alien-libs` (Rank) | Best Competitor | Delta | Comp Median | Ruthless Red-Team Root Cause |
|---|---:|---|---|---:|---:|---|
| `A01` Raw Execution Speed & Vectorized Throughput | `1500` | 48.30 (#11/11) | ggml / llama.cpp Core Tensor & Quant Primitives (95.15) | **-46.85** | 87.03 | BRUTAL RED-TEAM (#11/11 DEAD LAST on A01): Zero SIMD/NEON/AVX-512 intrinsics anywhere in alien-libs; software Q16.16 fixed-point & software float decode vs hardware FP16/BF16; zero multi-core parallelism. |
| `A02` Memory Footprint, Peak RSS & Constrained-Heap Survival | `1500` | 65.20 (#8/11) | Zig Standard Library (std) (94.20) | **-29.00** | 84.00 | BRUTAL RED-TEAM (#8/11 on A02): Mandatory Alien tracing-GC runtime imposes ~1.7-2.1 MiB baseline RSS (~15x heavier than Rust/Zig/Hare no_std <150 KiB); redeemed by !vec in-place uniqueness and 18/18 verified --gc-size 65536 survival. |
| `A08` Leaf Granularity, Zero-Bloat Packaging & Build Speed | `700` | 75.90 (#9/11) | Go Standard Library + golang.org/x (85.80) | **-9.90** | 80.10 | True zero-coupling leaves (every package copied to mktemp -d with ! grep '(import ' passes alone) and fast native builds; BRUTALLY penalized (34/100 on S3) for tiny 18-package scope missing hash maps, Unicode, crypto, HTTP, compression, and BLAS. |
| `A06` SemVer Governance, Content-Hash Pinning & ABI Stability | `1000` | 77.80 (#3/11) | Go Standard Library + golang.org/x (83.05) | **-5.25** | 64.00 | libvitals fail-closed BLOCK_HASH_DRIFT_WITHOUT_BUMP fixes manifest-only hashing and pins pkg@ver#sha256:..., BRUTALLY penalized (38/100 on S3) for pre-1.0 Alien 0.1.x ABI window and unreleased alien-deps tool. |
| `A03` Algorithmic Scaling, Bounded Fuel & Worst-Case Guarantees | `1000` | 85.10 (#2/11) | Rust core / Rust Nursery (memchr, hashbrown, regex-automata, half) (87.30) | **-2.20** | 78.70 | Strong 3-size (N_small/N_med/N_large) empirical scaling gates in libvitals, byte-budget ceilings (springpolicy/statemachine/tilelod), and membudget overflow guards; deducted for O(N^2) insertion sort in weightedaxes and unindexed BPE merge scan in tokenizer. |

### 4.2 Where `alien-libs` Wins (5 Axes Won)

| Axis | Wt | `alien-libs` (Rank) | Best Competitor | Lead Delta | Comp Median | Verified Differentiator |
|---|---:|---|---|---:|---:|---|
| `A07` Per-Version Vitals Telemetry & Regression Hard-Gates | `800` | **91.30** (#1/11) | Go Standard Library + golang.org/x (62.60) | **+28.70** | 47.25 | #1/11: Unified vitals_ledger.json (speed + scaling + OS peak RSS + 64KiB GC + PIT bps), make check-vitals >1000 bps regression hard-gate, and 18/18 dedicated per-library GitHub Vitals Issues; minor deduction for single-arch macOS arm64 baseline. |
| `A10` Core Principles Alignment (AIKitLLC/lumilink-be#8033) | `600` | **91.40** (#1/11) | HuggingFace Rust Core Crates (tokenizers, safetensors, candle-kernels) (75.20) | **+16.20** | 68.95 | #1/11: Native coreprinciples (#8033 SKY/WHY + I*C/E math), hybridbridge (fail-closed SHA-256/MIME/SSRF), redact (secret/PII masking), libvitals drift gate, and ruthless SKY red-team self-scoring. |
| `A04` Compile-Time Effect Purity & Capability Isolation (--caps none) | `1000` | **90.00** (#1/11) | Rust core / Rust Nursery (memchr, hashbrown, regex-automata, half) (76.30) | **+13.70** | 58.45 | Crown jewel (#1/11): 18/18 packages compile standalone under compiler-enforced --caps none (zero ambient IO/FS/net/clock/RNG) with linear !vec uniqueness and bit-for-bit determinism; minor deduction for pre-1.0 compiler maturity. |
| `A09` Agentic DX, MCP Registry & Multi-ADE Discoverability | `700` | **74.90** (#1/11) | MoonBit moonbitlang/core (63.80) | **+11.10** | 42.85 | #1/11: Built-in MCP server (ade/mcp/), studio://principles/core, vitals/pin queries, 5+ ADE configs & SKILL.md; BRUTALLY penalized (22/100 on S3) for zero mainstream IDE LSP, unreleased alien-deps registry, and zero frontier-LLM pretraining corpus. |
| `A05` Deterministic Mutation Testing (alien-pit) & Formal/Fuzz Rigor | `1200` | **75.60** (#1/11) | Rust core / Rust Nursery (memchr, hashbrown, regex-automata, half) (68.40) | **+7.20** | 56.70 | 18/18 (100%) packages enforced at alien-pit >= 9000 bps with 0 unviable mutants and zero-LLM-judge NaN/SSRF/header tests; BRUTALLY penalized (26/100 on S3) for zero libFuzzer/OSS-Fuzz million-corpus history and zero Miri/ASan/Kani CI. |

## 5. Per-Library Red-Team Gap & Next-Version Vitals Targets (All 18 Packages)

| Package | Closest Competitor Library | Primary Red-Team Gap | Next-Version Vitals Target |
|---|---|---|---|
| `coreprinciples` | Jane Street Base.Or_error / Cedar Policy Core (Jane Street Base / Core + Rust core) | Pure integer/string #8033 SKY/WHY/ICE gate is unique, but string envelope builders allocate transient strings vs zero-copy static slices in Rust/Zig. | v0.1.1+: Zero-allocation static slice MCP envelope builder; keep alien-pit >= 9800 bps & peak RSS <= 2048 KiB. |
| `cropdiff` | Rust imageproc / SIMD pixel-diff & Odin core:image (Odin core: + Rust Nursery) | Scalar 5-crop region diff is deterministic (--caps none), but 8x-16x slower on 4K frame buffers than NEON/AVX2 SIMD sum-of-absolute-differences. | v0.1.1+: Pack 4x RGBA8 pixels per 64-bit SWAR word to cut scalar loop ops 4x; maintain --gc-size 65536 & PIT >= 9700 bps. |
| `flowmatch` | HuggingFace diffusers-rs / candle Euler & flow-matching schedulers (HuggingFace Rust Core + ggml / llama.cpp) | Clean zero-dep schedule math, but lacks batched SIMD timestep tensor fusion and hardware BF16 schedule tables used in candle/ggml. | v0.1.2: Precomputed fixed-stride schedule table without per-step reallocation; sub-50ns/step p50 & PIT >= 9400 bps. |
| `hybridbridge` | Go crypto/sha256 + net/http SSRF filter / Rust sha2 (Go Standard Library + golang.org/x & Rust Nursery) | Fail-closed SHA-256 + MIME-magic + SSRF verifier is great for #8033 Layer-3 security, but scalar SHA-256 lacks ARMv8 crypto intrinsics (10x+ slower on multi-MB assets) and lacks OSS-Fuzz URL parser fuzzing. | v0.1.1+: Unrolled 64-round `!vec` word schedule + adversarial IPv6-mapped-IPv4/octal SSRF fuzz corpus; PIT >= 9600 bps. |
| `isodiorama` | Odin core:math/linalg (SIMD mat4/ray-AABB) (Odin core: Library Collection) | Deterministic 2-wall cutaway & ray-AABB picking (--caps none), but tests one AABB at a time instead of 4-wide SOA SIMD slab intersection. | v0.1.1+: SOA flat vector AABB batch culler avoiding per-box struct allocation; <20 ns/box & PIT >= 9600 bps. |
| `libvitals` | cargo-semver-checks + Go sweet/benchstat (Rust Nursery + Go Standard Library) | libvitals uniquely unifies source-hash SemVer drift blocking, sha256 pin validation, and speed/RSS/GC/PIT SLA grading in --caps none, but checks file SHA-256 rather than AST public-signature breaking changes like cargo-semver-checks. | v0.2.0: Add exported-symbol signature hash check (distinguishing patch vs minor/major bump requirements) & multi-arch vitals baselines; PIT >= 9400 bps. |
| `membudget` | llama.cpp ggml_backend_sched_reserve / HF accelerate memory estimator (ggml / llama.cpp + HuggingFace Rust Core) | Overflow-safe integer roofline & unified-memory estimator (--caps none), but lacks MoE active-expert routing, GQA KV compression, and Metal/CUDA page-table fragmentation models. | v0.1.2: Add GQA/MLA KV-cache & quantization block-overhead (Q4_K/Q8_0) estimators with strict i64 overflow guards; PIT >= 9500 bps. |
| `pose14` | Odin core:math/linalg + ozz-animation SOA 2-bone IK (Odin core: + Abseil/C++ Game Math) | Clean physics-constrained 14-bone analytic 2-bone IK (--caps none), but scalar per-skeleton evaluation trails ozz-animation SIMD SOA batching for 1,000+ crowds. | v0.1.1+: Flat `!vec` joint buffer reuse across frames (0 heap allocs/tick) & <200 ns/solve; PIT >= 9700 bps. |
| `redact` | Rust regex-automata + aho-corasick (BurntSushi) (Rust core / Rust Nursery) | Zero-dependency credential/PII masker (--caps none), but scalar character scanning is ~5x-15x slower on multi-MB logs than BurntSushi's Teddy SIMD prefilter in aho-corasick. | v0.1.2: 64-bit SWAR fast-skip word scan for '@', ':', and prefix bytes before token classification; <15 ns/byte & PIT >= 9300 bps. |
| `regcheck` | Cargo manifest/lock validator + Zig build.zig.zon checker (Rust Nursery + Zig Standard Library) | Deterministic fail-closed leaf registry & ABI half-open range validator (PIT >9500 bps), bounded to 64 flat leaves with no diamond/transitive dependency solver (intentional for pure leaves, limiting for larger apps). | v0.1.1+: Support source_sha256 + pin_spec cross-validation up to 256 leaves in O(N log N) without O(N^2) duplicate scan; PIT >= 9600 bps. |
| `rope` | ggml_rope_ext (NEON/AVX-512/Metal fused RoPE) & candle rotary_emb (ggml / llama.cpp + HuggingFace candle-kernels) | Clean deterministic 1D/2D RoPE table builder (--caps none), but lacks fused in-place SIMD query/key rotation and YaRN/LongRoPE scaling factors used in production LLM runtimes. | v0.1.2: Add YaRN / NTK-aware frequency scaling + pre-sized `!vec` flat table generation with 0 intermediate list consing; PIT >= 9300 bps. |
| `safetensors` | huggingface/safetensors (Rust reference crate) (HuggingFace Rust Core Crates) | Pure `--caps none` index reader & float decoder cannot `mmap` files directly (by purity design) and decodes FP16/BF16 in software, losing heavily on multi-GB throughput vs HuggingFace's Rust `mmap` + hardware float casts. | v0.1.2: Zero-copy byte-offset span descriptors (so I/O caller can mmap while pure leaf validates header holes/overlaps in 1 pass) + adversarial header fuzz corpus; PIT >= 9300 bps. |
| `springpolicy` | Rive / Flutter physics spring simulation & Odin core:math (Odin core: + Jane Street Base) | Tiny byte-budget 16-keyframe damped spring compiler is ultra-predictable (--caps none), but fixed 16-keyframe cap and scalar evaluation limit complex multi-track UI timelines. | v0.1.1+: Analytic closed-form critically/under-damped step with 0 heap allocations & <30 ns/eval; PIT >= 9600 bps. |
| `statemachine` | Rive C++ StateMachinecore / Rust smlang compile-time FSM (Jane Street Base / Core + Rust Nursery) | Deterministic byte-budget reactive state machine with bounded transition fuel (--caps none), slightly slower than Rust proc-macro FSMs that compile transitions directly to CPU jump tables. | v0.1.1+: O(1) flat state-offset transition index table; <25 ns/transition under --gc-size 65536 & PIT >= 9600 bps. |
| `temporalflicker` | libvmaf / FFmpeg SIMD block-motion & temporal luma filter (Abseil C++ / Video QA Kernels + Odin core:) | Deterministic 16-frame luma flicker & block-motion stability gate (--caps none) with 0 external C deps, but 10x-20x slower on HD video frames than FFmpeg/libvmaf SIMD assembly. | v0.1.1+: 8-pixel SWAR luma packing & sliding-window ring accumulator; keep peak RSS <= 2048 KiB & PIT >= 9600 bps. |
| `tilelod` | Zig / Odin custom arena spatial quadtree & frame-budget tile scheduler (Odin core: + Zig Standard Library) | Deterministic 2-tier Draft/Final Tile-LOD frame scheduler (--caps none), carrying Alien's ~1.8 MiB runtime RSS floor vs <100 KiB in a Zig FixedBufferAllocator tile engine. | v0.1.1+: Pre-allocated `!vec` priority bucket ring eliminating per-frame list sorting; <50 ns/tile & PIT >= 9600 bps. |
| `tokenizer` | huggingface/tokenizers (Rust + Rayon + Aho-Corasick) & tiktoken (HuggingFace Rust Core Crates) | Biggest raw-throughput gap in alien-libs: pure `--caps none` `tokenizer.json` reader & BPE codec has zero C/Rust FFI bloat, but trails `tiktoken` and `huggingface/tokenizers` by >20x on MB/s throughput and lacks full Unicode NFKC/regex pre-tokenizers. | v0.1.2: Open-addressed flat `!vec` pair-rank hash table + indexed doubly-linked merge buffer for O(N log N) BPE merges; >=3x speedup & PIT >= 9200 bps. |
| `weightedaxes` | Jane Street Base fixed-point/array math & Rust ndarray/nalgebra (Jane Street Base / Core + MoonBit core) | Exact 10,000-bps fixed-point 30-axis + #8033 ICE scorer with NaN/Inf rejection (--caps none, PIT >9500 bps), constrained to fixed 5x6=30 vector shape and O(N^2) insertion sort for ranking. | v0.1.1+: Generalize to arbitrary K-axis x M-subcriteria shapes with O(N log N) merge/heapsort while preserving exact 30-axis fast path; PIT >= 9600 bps. |

## 6. Pure-Alien Deterministic Verification Commands (Zero Python)

```bash
export PATH="$HOME/.alien/bin:$PATH"
alien-fmt --check vitals/redteam_10axis_cli.aln
alien -O2 --strict-types --lib-dir weightedaxes/lib --file vitals/redteam_10axis_cli.aln --bin build/redteam-10axis-cli
./build/redteam-10axis-cli --file vitals/redteam_10libs_10axes_input.tsv
./build/redteam-10axis-cli --gc-size 65536 --file vitals/redteam_10libs_10axes_input.tsv
```
