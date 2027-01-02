# AIKitLLC/alien-libs — Brutal Red-Team 10-Competitor × 30-Axis Benchmark Audit

> **Governed by AI Kit Core Principles v1.0** (*Root WHY First · SKY Truthfulness [never color-wash, tag provenance explicitly] · 2-Tier Reflective Symbiosis · 3-Layer Filters · Score = I × C ÷ E · 7-Axis Pre-Merge Gate*).
> **Exact Arithmetic Guarantee:** Every composite score, level rollup, competition rank, sensitivity delta, weighted axis gap, and ICE priority score in this report is computed programmatically by [`weightedaxes/lib/weightedaxes.aln`](../weightedaxes/lib/weightedaxes.aln) via [`benchmarks/redteam_score_verify.aln`](redteam_score_verify.aln) (`weightsValid: true`, `scoresValid: true`, `0` arithmetic mismatches).

## 0. Root WHY First & SKY Truthfulness Disclosure

- **WHY this Red-Team audit exists:** Comparing compiled native Alien micro-leaves exclusively against Node.js/npm scripts produces flattering `98.6 / 100` scores driven by V8's `~73 ms` cold boot and `~50-130 MiB` RSS — hiding critical ecosystem, ABI, packaging, hardware-acceleration, fuzzing, and governance deficits. Under **SKY doctrine**, we confront `AIKitLLC/alien-libs` head-to-head against **10 real frontier systems, AI, and library ecosystems** across **30 multi-level weighted axes** (`5 levels × 6 axes = 30 axes`, `0–100 pts/axis`, weights summing strictly to `10,000 bps = 100.00%`).
- **Provenance Tags (mandatory on every claim):**
  - `[M]` **Measured locally** on host hardware (`alien v0.1.2`, `alien-pit v2.0.0`, `/usr/bin/time -l`, live GitHub API `2027-01-02`).
  - `[R]` **Cited public reference** (official repository specs, docs, release notes, registry docs).
  - `[E]` **Explicit qualitative estimate** synthesized transparently from verified facts — never presented as a lab measurement.
- **Brutal Headline Verdict:**
  - **BEFORE (`main` @ `1160269`, 17 packages incl. `registry/registry.json`, `regcheck/` & 6 Run #4 leaves):** **`49.08 / 100`** (**Rank #11/11** vs 10-competitor mean **`77.39 / 100`**, gap **`-28.31 pts`**). Under Incumbent-Stress (`15/15/20/25/25`), `alien-libs` falls to **`41.89 / 100`** (**`-7.19 pts`**).
  - **AFTER (strictly PR #19 standalone on `1160269` — +4 zero-import pure-Alien leaves: `depgraph`, `lockcheck`, `witcap`, `ringbuf` registered in `registry/registry.json` + reproducible `weightedaxes` Red-Team suite, 21 packages / 15 PIT-gated):** **`53.14 / 100`** (**`+4.06 pts`**, **STILL Rank #11/11** — zero score inflation!). Every positive delta is strictly attributable to PR #19's own shipped artifacts (`L4.5` rises conservatively `42 -> 56` standalone; merging companion PR #18's CI perf/RSS/3-size scaling budget gate `tools/bench_perf_mem.mjs` + `ade-budgets.json` + `perfguard/` raises `L4.5` further once landed).
- **Reproduce all math in 1 command:**
```bash
alien-run -O2 --strict-types --lib-dir weightedaxes/lib benchmarks/redteam_score_verify.aln
```

## 1. Overall 11-Entity Ranked Leaderboard (3 `weightedaxes` Profiles + 5-Level Rollups)

| Rank | Ecosystem | Default (25/25/20/15/15) | Equal (20×5) | Incumbent-Stress (15/15/20/25/25) | L1 Perf/HW (25%) | L2 Sec/Verif (25%) | L3 Arch/Port (20%) | L4 Pkg/DX (15%) | L5 Eco/Docs (15%) | Live GitHub Stars `[M]` |
|---:|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| #1 | Rust HuggingFace Candle + tokenizers + safetensors | **85.71** | 86.26 (+0.55) | 86.82 (+1.11) | 91.00 | 75.62 | 86.95 | 87.00 | 90.73 | 37,209 |
| #2 | Go stdlib + golang.org/x | **84.20** | 85.48 (+1.28) | 86.76 (+2.56) | 78.60 | 74.92 | 94.75 | 91.33 | 87.80 | 138,836 |
| #3 | WebAssembly WASI 0.2 / Component Model (Wasmtime) | **83.36** | 82.73 (-0.63) | 82.10 (-1.26) | 82.76 | 88.16 | 84.35 | 79.33 | 79.07 | 19,080 |
| #4 | Zig std + ecosystem (build.zig.zon) | **78.08** | 77.65 (-0.43) | 77.23 (-0.85) | 91.40 | 68.28 | 77.40 | 76.00 | 75.20 | 43,402 |
| #5 | C++ Abseil | **77.27** | 77.45 (+0.18) | 77.62 (+0.35) | 89.32 | 61.16 | 82.70 | 75.00 | 79.07 | 18,273 |
| #6 | OCaml Core / Base | **76.76** | 76.51 (-0.25) | 76.25 (-0.51) | 77.60 | 75.04 | 82.30 | 76.67 | 70.93 | 1,129 |
| #7 | GGML / llama.cpp | **74.24** | 74.94 (+0.70) | 75.64 (+1.40) | 91.00 | 52.36 | 73.95 | 73.67 | 83.73 | 158,086 |
| #8 | Deno Standard Library / JSR | **74.05** | 75.66 (+1.61) | 77.27 (+3.22) | 54.72 | 75.88 | 84.90 | 85.00 | 77.80 | 3,557 |
| #9 | Python HuggingFace ecosystem (transformers / tokenizers / safetensors) | **70.13** | 73.37 (+3.24) | 76.62 (+6.49) | 58.16 | 57.80 | 70.00 | 85.00 | 95.90 | 170,628 |
| #10 | Gleam stdlib / Hex | **70.05** | 71.09 (+1.04) | 72.13 (+2.08) | 55.96 | 67.88 | 86.95 | 75.67 | 69.00 | 717 |
| #11 | **AIKitLLC/alien-libs (AFTER — PR #19 standalone on 1160269: +depgraph, +lockcheck, +witcap, +ringbuf + Red-Team bench, 21 packages)** | **53.14** | 49.28 (-3.86) | 45.44 (-7.70) | 67.78 | 71.00 | 45.85 | 41.33 | 20.47 | 0 |
| #11 *(baseline)* | *AIKitLLC/alien-libs (BEFORE — main @ 1160269, 17 packages)* | *49.08* | *45.48 (-3.60)* | *41.89 (-7.19)* | *65.48* | *64.76* | *38.85* | *39.00* | *19.33* | *0* |

## 2. 7-Axis Pre-Merge Pillar Rollup (`WHY · GOALS · RULES · GATES · ARCH · SEC · PERF`)

| Ecosystem | WHY | GOALS | RULES | GATES | ARCH | SEC | PERF | Default Composite |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| rust-candle | 86.48 | 89.82 | 86.86 | 81.13 | 88.38 | 77.42 | 91.78 | **85.71** |
| ggml-llamacpp | 73.68 | 97.09 | 75.81 | 65.31 | 78.00 | 47.82 | 94.50 | **74.24** |
| zig-std | 74.32 | 64.91 | 69.33 | 74.63 | 86.52 | 68.36 | 91.94 | **78.08** |
| go-stdlib | 88.64 | 79.45 | 95.24 | 84.56 | 90.62 | 74.85 | 76.89 | **84.20** |
| python-hf | 91.76 | 99.00 | 82.48 | 68.88 | 65.57 | 58.36 | 56.28 | **70.13** |
| cpp-abseil | 75.28 | 67.45 | 86.10 | 77.63 | 81.43 | 54.97 | 91.78 | **77.27** |
| deno-std-jsr | 85.52 | 63.45 | 84.19 | 71.25 | 79.71 | 84.67 | 49.56 | **74.05** |
| gleam-stdlib | 74.16 | 49.82 | 84.57 | 67.13 | 84.10 | 74.12 | 47.39 | **70.05** |
| ocaml-base | 71.84 | 56.91 | 82.57 | 80.94 | 81.81 | 74.30 | 75.50 | **76.76** |
| wasi-wasmtime | 78.72 | 69.45 | 84.95 | 81.81 | 85.24 | 91.21 | 81.89 | **83.36** |
| alien-libs-before | 35.44 | 16.91 | 31.43 | 44.25 | 49.71 | 70.97 | 62.17 | **49.08** |
| alien-libs-after | 36.80 | 16.91 | 32.14 | 48.13 | 57.86 | 78.79 | 63.22 | **53.14** |

## 3. Brutal SKY Red-Team Audit — Where `AIKitLLC/alien-libs` Genuinely Loses

1. **Compiler ABI Churn Verified Live (`L3.3 = 26/100`) `[M]`:** Running tests on `origin/main` (`1160269`, 17 packages) with local `alien v0.1.2` **still FAILS 2 of 17 packages** (`rope/tests/rope_test.aln` and `flowmatch/tests/flowmatch_test.aln`: `LispError: Arity mismatch: eq expects 3 arguments, got 2`), even though `registry/alien_abi.json` now transparently pins CI to `alien v0.1.1` and documents the legacy incompatibility. Contrast with Go's 14-year Go 1 Compatibility Promise (`98/100`) `[R]` and Abseil's LTS branches (`90/100`) `[R]`.
2. **No Released Package Manager CLI (`L4.1 = 18/100`) `[M]`:** Although `main @ 1160269` adds a static machine-verified `registry/registry.json` + `regcheck/` + `Registry & ADE DX Gate` CI check, live GitHub API inspection confirms `alienlang/alien-deps` still has **0 stars, 0 forks, 0 releases**. Root `README.md` candidly states: *"This has not been tested with that tool, which had no release when this was written."* Consumers must `git clone` and pass `--lib-dir`. Contrast with Cargo (`98`), Go Modules (`96`), PyPI/uv (`92`), JSR (`90`), Hex (`90`), and Zig `build.zig.zon` (`76`) `[R]`.
3. **Zero Community Adoption & Ecosystem Scale (`L5.4 = 6/100`, `L5.1 = 16 -> 20/100`) `[M]`:** Live GitHub API (`2027-01-02`) measures `AIKitLLC/alien-libs` at **0 stars / 0 forks** and `alienlang/alien` at **296 stars / 27 forks**, versus `huggingface/transformers` (**170,628★**), `ggml-org/llama.cpp` (**141,601★**), `golang/go` (**138,836★**), `ziglang/zig` (**43,402★**), `huggingface/candle` (**21,638★**), `bytecodealliance/wasmtime` (**19,080★**), and `abseil/abseil-cpp` (**18,273★**).
4. **Zero SIMD, GPU, or Hardware Acceleration (`L1.2 = 10/100`) `[M]/[R]`:** Every leaf in `alien-libs` executes scalar CPU code only — zero CUDA, Metal, ROCm, Vulkan, AVX-512, or NEON intrinsics — making it uncompetitive for heavy tensor inference against GGML (`98`), Candle (`94`), and Python HuggingFace (`92`).
5. **Zero Property/Fuzzing CI Harness (`L2.5 = 22/100`) `[M]/[R]`:** Despite strong mutation testing (`alien-pit`), `alien-libs` CI runs **zero** coverage-guided fuzzing or property-shrinking campaigns across its parsers, trailing Wasmtime OSS-Fuzz (`96`), Go `go test -fuzz` (`92`), Rust `cargo-fuzz`/`proptest` (`88`), Abseil FuzzTest (`88`), OCaml `Base_quickcheck` (`86`), and Zig `std.testing.fuzz` (`84`).
6. **Single-OS CI, No Prebuilt Binaries, No WASM/C-ABI Packaging, No Docs Site (`L3.2 = 30`, `L4.6 = 14`, `L5.3 = 26 -> 28`, `L5.6 = 20`) `[M]`:** `.github/workflows/ci.yml` tests `ubuntu-latest` x86_64 only; no Windows/macOS CI, no prebuilt binaries or `.wasm` components, no C-ABI headers, and no searchable web API reference (`pkg.go.dev` / `docs.rs` / `jsr.io` / `hexdocs.pm`).
7. **Honest Structural Bright Spots (Where `alien-libs` Genuinely Differentiates) `[M]`:**
   - **Static `--caps none` zero-ambient-authority isolation + `witcap/` capability lattice (`L2.1 = 84 -> 90`)**: Second only to Wasmtime/WASI 0.2 (`96`), beating every ambient-authority native ecosystem (Rust `42`, Go `38`, Zig `36`, Abseil `24`, GGML `22`, Python `20`).
   - **Deterministic K=2 PIT mutation verification (`L2.3 = 80 -> 86`)**: `registry/registry.json` + `regcheck/` now enforce `alien-pit >= 9000 bps` & `0 unviable` across **15 of 21** packages (11 on `main @ 1160269` + all 4 newly shipped PR #19 leaves at `91.44%–97.01%`, `0` unviable, `0` suppressed, `0` flaky).
   - **Zero-dependency copy-out leaf purity & tiny RSS (`L3.1 = 86 -> 89`, `L1.3 = 84 -> 86`)**: `1.83–2.31 MiB` macOS max RSS (`0.38–1.67 MiB` on Linux x86_64 across `main` + `perfguard` per PR #18), `114.7–163.3 KB` native `-O2` binaries, identical RSS under `--gc-size 65536`.

## 4. Complete 30-Axis × 12-Entity Raw Score Matrix & Weighted Gap Analysis

| Axis | Wt | Pillar | Tag | rust | ggml | zig | go | pyhf | absl | deno | glm | base | wasi | **B** | **A** | Δ | Leader | Gap B→A (raw) |
|---|---:|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| `L1.1` Native Hot-Path Execution & Algorithmic Throughput | 500 | PERF | [M]/[R] | 93 | 95 | 94 | 84 | 70 | 96 | 66 | 62 | 86 | 86 | **72** | **74** | +2 | 96 | 12000 → 11000 |
| `L1.2` SIMD, GPU & Hardware Acceleration | 450 | PERF | [R] | 94 | 98 | 82 | 58 | 92 | 84 | 36 | 24 | 52 | 68 | **10** | **10** | 0 | 98 | 39600 → 39600 |
| `L1.3` Peak Memory Footprint (RSS) & Bounded Allocation Control | 450 | PERF | [M]/[R] | 88 | 90 | 96 | 78 | 34 | 92 | 48 | 54 | 78 | 84 | **84** | **86** | +2 | 96 | 5400 → 4500 |
| `L1.4` Cold Startup & Zero-Warmup Latency | 400 | PERF | [M]/[R] | 92 | 95 | 96 | 88 | 24 | 95 | 46 | 48 | 86 | 90 | **84** | **84** | 0 | 96 | 4800 → 4800 |
| `L1.5` Constrained-Memory & Bounded Streaming / Backpressure | 350 | ARCH | [M]/[R] | 90 | 86 | 94 | 84 | 52 | 86 | 62 | 72 | 80 | 86 | **66** | **76** | +10 | 94 | 9800 → 6300 |
| `L1.6` Numeric Safety, Edge-Case Precision & Overflow Determinism | 350 | ARCH | [M]/[R] | 88 | 78 | 86 | 82 | 74 | 80 | 74 | 84 | 86 | 84 | **82** | **83** | +1 | 88 | 2100 → 1750 |
| `L2.1` Compile-Time / Runtime Capability Sandboxing | 450 | SEC | [M]/[R] | 42 | 22 | 36 | 38 | 20 | 24 | 86 | 42 | 44 | 96 | **84** | **90** | +6 | 96 | 5400 → 2700 |
| `L2.2` Memory Safety & Type-System Soundness | 450 | SEC | [R] | 95 | 46 | 76 | 86 | 74 | 48 | 84 | 90 | 92 | 94 | **82** | **82** | 0 | 95 | 5850 → 5850 |
| `L2.3` Mutation Testing & Deterministic Verification Depth | 450 | GATES | [M]/[R] | 58 | 48 | 54 | 60 | 52 | 60 | 56 | 52 | 68 | 70 | **80** | **86** | +6 | 70 | 0 → 0 |
| `L2.4` Supply-Chain Provenance, Lockfile Integrity & SBOM Hygiene | 400 | SEC | [M]/[R] | 90 | 56 | 86 | 94 | 72 | 74 | 88 | 82 | 80 | 82 | **36** | **58** | +22 | 94 | 23200 → 14400 |
| `L2.5` Property-Based Testing & Coverage-Guided Fuzzing Adoption | 400 | GATES | [R] | 88 | 76 | 84 | 92 | 62 | 88 | 62 | 60 | 86 | 96 | **22** | **22** | 0 | 96 | 29600 → 29600 |
| `L2.6` Adversarial Input Survival & Fail-Closed Error Handling | 350 | SEC | [M]/[R] | 86 | 74 | 80 | 86 | 72 | 82 | 80 | 86 | 84 | 92 | **80** | **84** | +4 | 92 | 4200 → 2800 |
| `L3.1` Zero-Dependency Leaf Isolation & Composability | 350 | ARCH | [M]/[R] | 74 | 76 | 86 | 88 | 32 | 74 | 86 | 84 | 76 | 84 | **86** | **89** | +3 | 88 | 700 → 0 |
| `L3.2` Cross-Platform, Cross-Target & WASM / FFI Portability | 400 | ARCH | [M]/[R] | 94 | 94 | 96 | 96 | 86 | 90 | 86 | 86 | 80 | 94 | **30** | **30** | 0 | 96 | 26400 → 26400 |
| `L3.3` Compiler / ABI Stability & Backward Compatibility | 350 | RULES | [M]/[R] | 86 | 70 | 46 | 98 | 74 | 90 | 80 | 84 | 84 | 82 | **26** | **26** | 0 | 98 | 25200 → 25200 |
| `L3.4` Dependency Resolution & Deterministic Build Graph | 350 | ARCH | [M]/[R] | 92 | 52 | 80 | 96 | 72 | 72 | 86 | 84 | 82 | 78 | **18** | **46** | +28 | 96 | 27300 → 17500 |
| `L3.5` Concurrency, Async & Streaming I/O Ecosystem | 300 | ARCH | [R]/[E] | 92 | 80 | 74 | 98 | 76 | 86 | 84 | 96 | 88 | 84 | **14** | **22** | +8 | 98 | 25200 → 22800 |
| `L3.6` API Ergonomics, Schema Clarity & Consistent Naming | 250 | RULES | [E] | 82 | 68 | 80 | 92 | 82 | 84 | 88 | 90 | 86 | 82 | **64** | **67** | +3 | 92 | 7000 → 6250 |
| `L4.1` Package Manager CLI & Registry Infrastructure | 250 | GATES | [M]/[R] | 98 | 42 | 76 | 96 | 92 | 66 | 90 | 90 | 84 | 74 | **18** | **18** | 0 | 98 | 20000 → 20000 |
| `L4.2` Build System Speed, Caching & Multi-Target CI Matrix | 250 | GATES | [M]/[R] | 86 | 80 | 92 | 96 | 74 | 90 | 86 | 88 | 88 | 84 | **44** | **44** | 0 | 96 | 13000 → 13000 |
| `L4.3` IDE / LSP / Formatter / Static Analyzer Tooling | 250 | WHY | [R] | 94 | 74 | 80 | 96 | 86 | 84 | 92 | 84 | 84 | 78 | **40** | **40** | 0 | 96 | 14000 → 14000 |
| `L4.4` AI-Agentic & MCP Native Integration DX | 250 | WHY | [M]/[R] | 62 | 68 | 44 | 72 | 84 | 40 | 74 | 48 | 42 | 66 | **76** | **76** | 0 | 84 | 2000 → 2000 |
| `L4.5` Benchmarking, Profiling & Memory-Budget Regression Gates | 250 | GATES | [M]/[R] | 90 | 88 | 78 | 94 | 82 | 92 | 80 | 62 | 86 | 86 | **42** | **56** | +14 | 94 | 13000 → 9500 |
| `L4.6` Prebuilt Distribution, Binary Packaging & Release Automation | 250 | RULES | [R] | 92 | 90 | 86 | 94 | 92 | 78 | 88 | 82 | 76 | 88 | **14** | **14** | 0 | 94 | 20000 → 20000 |
| `L5.1` Package Breadth & Production Domain Coverage | 300 | WHY | [M]/[R] | 92 | 64 | 82 | 96 | 98 | 86 | 84 | 68 | 80 | 74 | **16** | **20** | +4 | 98 | 24600 → 23400 |
| `L5.2` AI / ML Inference & Model Format Completeness | 250 | GOALS | [R] | 92 | 96 | 42 | 56 | 99 | 38 | 46 | 28 | 34 | 52 | **30** | **30** | 0 | 99 | 17250 → 17250 |
| `L5.3` Documentation Site, Searchable API Reference & Examples | 250 | WHY | [M]/[R] | 94 | 76 | 74 | 96 | 96 | 82 | 92 | 90 | 78 | 84 | **26** | **28** | +2 | 96 | 17500 → 17000 |
| `L5.4` Community Adoption, Contributors & Battle-Tested Proof | 300 | GOALS | [M]/[R] | 88 | 98 | 84 | 99 | 99 | 92 | 78 | 68 | 76 | 84 | **6** | **6** | 0 | 99 | 27900 → 27900 |
| `L5.5` Governance, Release Cadence & Long-Term Support (LTS) | 200 | RULES | [R] | 88 | 78 | 76 | 96 | 86 | 92 | 82 | 82 | 84 | 90 | **22** | **22** | 0 | 96 | 14800 → 14800 |
| `L5.6` Interoperability & Migration Bridges (C-ABI, Python/JS/WASM) | 200 | WHY | [R] | 90 | 92 | 94 | 80 | 94 | 84 | 86 | 84 | 74 | 96 | **20** | **20** | 0 | 96 | 15200 → 15200 |

## 5. Shipped Top-4 P0 Competitor Add-Ons — Measured Verification Evidence `[M]`

All 4 new standalone zero-import pure-Alien leaf packages were verified on Apple Silicon macOS (`alien v0.1.2`, `-O2 --strict-types`, `--caps none`, `alien-fmt --check`, Dual-GC `--gc-size 65536`, `/usr/bin/time -l`, K=2 `alien-pit v2.0.0 --kinds all`, `node registry/verify_registry.mjs`, and `node ade/smoke-test.mjs`), with **zero overlap** against Alien stdlib (`~/.alien/lib`), all 17 `main @ 1160269` packages, open PRs #2/#3/#4/#6/#18, or Issue #7:

| Package | Source Competitor Add-On (ICE) | Lib LOC | `-O2` Bin KB | Cold Test Med (ms) | Hot Latency (us/op) | Throughput (ops/s) | Max RSS (MiB) | Peak Foot (MiB) | `--gc-size 65536` | K=2 `alien-pit` (bps) | Unv / Flaky |
|---|---|---:|---:|---:|---:|---:|---:|---:|---|---:|---|
| `depgraph/` | `ADD-10` Go MVS/DAG (12.50 P0) | 246 | 130.8 | 73.799 | 0.6547 | 1,527,380 | 1.83 | 1.42 | PASS (1.83 MiB) | **9407 / 9407** (365/388) | 0 / 0 |
| `lockcheck/` | `ADD-07` Zig/Go Lock+SBOM (12.50 P0) | 368 | 163.3 | 37.791 | 3.2136 | 311,181 | 2.31 | 1.88 | PASS (2.31 MiB) | **9200 / 9200** (495/538) | 0 / 0 |
| `witcap/` | `ADD-28` WASI WIT Lattice (12.50 P0) | 238 | 130.9 | 7.656 | 0.3683 | 2,715,274 | 1.83 | 1.42 | PASS (1.83 MiB) | **9144 / 9144** (406/444) | 0 / 0 |
| `ringbuf/` | `ADD-16` Abseil/Go RingBuf (10.00 P0) | 223 | 130.9 | 17.25 | 0.2102 | 4,756,475 | 2.28 | 1.88 | PASS (2.28 MiB) | **9701 / 9701** (293/302) | 0 / 0 |

## 6. Reference `main` Package Baseline Performance, Cross-OS RSS & 3-Size Scaling Telemetry `[M]`

Local macOS `darwin/arm64` (`local host alien v0.1.2 -O2 + /usr/bin/time -l on origin/main @ 1160269 (17 packages)`) combined with cross-OS Linux `x86_64` + 3-size scaling gate measurements from companion PR #18 (`alien v0.1.1` Linux CI `/usr/bin/time -v` & `darwin/arm64` `/usr/bin/time -l`, `runs=3`):

- **Linux `x86_64` (`alien v0.1.1`, PR #18 `[M]`):** 10/12 packages measure **`0.38 MiB` (384 KiB) peak RSS** and **`0.92–2.43 ms`** median wall time (`coreprinciples`: `1.25 MiB` / `5.44 ms`, GC-64K `1.00 MiB`; `tokenizer`: `1.67 MiB` / `3.02 ms`, GC-64K `1.04 MiB`; `perfguard`: `89.2 KiB` ELF64, `0.38 MiB` RSS, `1.11 ms`).
- **3-Size Rising-Input Memory Scaling (`n0 < n1 < n2`, PR #18 `[M]`, 0 superlinear leaks):**
  - `weightedaxes` (5k/20k/80k evals): `0.38 / 0.38 / 0.38 MiB` (Linux) | `1.67 / 1.67 / 1.67 MiB` (macOS) → **`flat`**
  - `perfguard` (5k/25k/100k evals): `0.38 / 0.38 / 0.38 MiB` (Linux) | `1.73 / 1.73 / 1.73 MiB` (macOS) → **`flat`**
  - `redact` (4k/12k/24k recs): `1.50 / 5.10 / 12.03 MiB` (Linux) | `3.27 / 8.42 / 11.97 MiB` (macOS) → **`linear`**
  - `tokenizer` (400/1000/1800 sents): `2.07 / 8.63 / 10.63 MiB` (Linux) | `4.05 / 7.67 / 8.30 MiB` (macOS) → **`linear`**
  - `safetensors` (64k/192k/384k f32): `0.88 / 1.63 / 3.13 MiB` (Linux) | `2.56 / 4.05 / 6.31 MiB` (macOS) → **`linear`**
  - `cropdiff` (512²/768²/1024² px): `4.04 / 6.04 / 10.05 MiB` (Linux) | `3.78 / 6.28 / 9.80 MiB` (macOS) → **`linear`**

| Package | Status on `alien v0.1.2` | macOS Max RSS (MiB) | macOS Peak Footprint (MiB) | `--gc-size 65536` | Notes |
|---|---|---:|---:|---|---|
| `coreprinciples` | PASS | 5.28 | 4.86 | PASS | standalone zero-import leaf |
| `cropdiff` | PASS | 1.89 | 1.44 | PASS | standalone zero-import leaf |
| `flowmatch` | FAIL (v0.1.2 ABI) | N/A | N/A | BLOCKED | LispError: Arity mismatch: eq expects 3 arguments, got 2 (pinned to v0.1.1 in CI) |
| `hybridbridge` | PASS | 2.06 | 1.64 | PASS | standalone zero-import leaf (Run #4) |
| `isodiorama` | PASS | 1.75 | 1.31 | PASS | imports stdlib or stdlib-assisted test |
| `membudget` | PASS | 1.77 | 1.36 | PASS | standalone zero-import leaf |
| `pose14` | PASS | 2.13 | 1.66 | PASS | imports stdlib or stdlib-assisted test |
| `redact` | PASS | 1.8 | 1.36 | PASS | standalone zero-import leaf |
| `regcheck` | PASS | 1.81 | 1.41 | PASS | standalone zero-import leaf (Run #4 — registry & ABI gate) |
| `rope` | FAIL (v0.1.2 ABI) | N/A | N/A | BLOCKED | LispError: Arity mismatch: eq expects 3 arguments, got 2 (pinned to v0.1.1 in CI) |
| `safetensors` | PASS | 1.94 | 1.45 | PASS | standalone zero-import leaf |
| `springpolicy` | PASS | 2.89 | 2.44 | PASS | standalone zero-import leaf (Run #4) |
| `statemachine` | PASS | 1.75 | 1.34 | PASS | standalone zero-import leaf (Run #4) |
| `temporalflicker` | PASS | 1.86 | 1.44 | PASS | standalone zero-import leaf (Run #4) |
| `tilelod` | PASS | 1.72 | 1.31 | PASS | standalone zero-import leaf (Run #4) |
| `tokenizer` | PASS | 3.52 | 2.67 | PASS | imports stdlib or stdlib-assisted test |
| `weightedaxes` | PASS | 1.73 | 1.31 | PASS | standalone zero-import leaf |

## 7. Competitor Reference Facts & Provenance `[M]/[R]`

| # | ID | Competitor | License | Primary Lang | Live Stars `[M]` | Key Public Strengths `[R]` | Key Weaknesses `[R]/[E]` |
|---:|---|---|---|---|---|---|---|
| 1 | `rust-candle` | Rust HuggingFace Candle + tokenizers + safetensors | Apache-2.0 | Rust | candle 21,638 + tokenizers 11,472 + safetensors 4,099 [M: GitHub API 2027-01-02] | Cargo/crates.io (98), Rust memory safety (95), CUDA/Metal/MKL/WASM backends (94), zero-copy mmap safetensors & docs.rs (94) | Ambient OS authority without external Wasm/seccomp (42), optional mutation testing (58), heavier compile times |
| 2 | `ggml-llamacpp` | GGML / llama.cpp | MIT | C/C++ | ggml 16,485 + llama.cpp 141,601 [M: GitHub API 2027-01-02] | Unrivaled GPU/SIMD backends (98), GGUF + Q2-Q8/IQ quantization (96), 158k stars local-AI backbone (98), C/C++ speed (95) | Zero capability sandbox (22), C/C++ manual memory safety risks (46), no native package registry (42), rapid C API churn (70) |
| 3 | `zig-std` | Zig std + ecosystem (build.zig.zon) | MIT | Zig | zig 43,402 [M: GitHub API 2027-01-02] | Zero-GC explicit allocators & peak RSS (96), cold start (96), cross-compilation + C-ABI (96), FixedBufferAllocator (94), content-pinned build.zig.zon (86) | Pre-1.0 breaking API churn (46), ambient OS authority outside WASI (36), minimal ML/LLM stdlib (42) |
| 4 | `go-stdlib` | Go stdlib + golang.org/x | BSD-3-Clause | Go | go 138,836 [M: GitHub API 2027-01-02] | Go 1 Compatibility Promise (98), goroutines/channels/io streaming (98), MVS resolver (96), go.sum + sumdb (94), go test -fuzz (92), pkg.go.dev (96) | Ambient OS authority (38), limited SIMD/GPU ML inference (58/56), GC overhead vs Zig/C++ (78) |
| 5 | `python-hf` | Python HuggingFace ecosystem (transformers / tokenizers / safetensors) | Apache-2.0 | Python/Rust | transformers 170,628 (+ tokenizers 11,472 + safetensors 4,099) [M: GitHub API 2027-01-02] | Global AI/ML completeness (99), adoption & Hub scale (99), docs & courses (96), DLPack/ONNX/vLLM/MLX interop (94), MCP/agent tooling (84) | Cold import latency 0.5-2s+ (24), baseline RSS hundreds of MB (34), ambient OS / trust_remote_code risk (20), heavy transitive dep trees (32) |
| 6 | `cpp-abseil` | C++ Abseil | Apache-2.0 | C++ | abseil-cpp 18,273 [M: GitHub API 2027-01-02] | Swiss tables & scalar speed (96), cold start (95), Google Benchmark/sanitizers (92), LTS cadence (92), OSS-Fuzz/FuzzTest (88) | Ambient OS authority (24), C++ memory safety risks (48), fragmented C++ package managers (66), minimal AI/ML model primitives (38) |
| 7 | `deno-std-jsr` | Deno Standard Library / JSR | MIT | TypeScript | denoland/std 3,557 [M: GitHub API 2027-01-02] | Deno --allow-* permission sandbox (86), JSR Sigstore/OIDC provenance (88), built-in LSP/fmt/lint (92), JSR auto-docs & quality scores (92) | V8 baseline RSS 40-65 MiB (48), V8 cold start 30-70 ms (46), limited native SIMD/GPU in @std (36) |
| 8 | `gleam-stdlib` | Gleam stdlib / Hex | Apache-2.0 | Gleam | gleam-lang/stdlib 717 [M: GitHub API 2027-01-02] | BEAM/OTP concurrency & fault tolerance (96), clean static Hindley-Milner types (90), API ergonomics (90), HexDocs + Hex.pm (90), dual BEAM+JS targets (86) | Minimal SIMD/GPU (24), almost no AI/ML leaves (28), BEAM/JS cold boot & RSS overhead (48/54), ambient FFI (42) |
| 9 | `ocaml-base` | OCaml Core / Base | MIT | OCaml | janestreet/base 1,129 [M: GitHub API 2027-01-02] | ML type soundness (92), explicit comparators (86), Core_bench + allocation tracking (86), Base_quickcheck/ppx_expect (86/68), OCaml 5/Async (88) | Ambient OS authority outside pure Base subset (44), minimal AI/ML inference stack (34), smaller community & sparser docs than Go/Rust (76/78) |
| 10 | `wasi-wasmtime` | WebAssembly WASI 0.2 / Component Model (Wasmtime) | Apache-2.0 | Rust/Wasm | wasmtime 19,080 [M: GitHub API 2027-01-02] | WIT deny-by-default capability sandbox (96), OSS-Fuzz + security hardening (96), polyglot Component Model interop (96), portable bytecode (94), Bytecode Alliance governance (90) | wasi-nn ML early (52), component registries (wkg/OCI) younger than Cargo/Go (74), evolving WASI 0.3 async |

