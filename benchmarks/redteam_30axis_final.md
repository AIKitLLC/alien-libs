# AIKitLLC/alien-libs — Brutal Red-Team 30-Axis / 7-AXIS Scorecard (FINAL)

> **Doctrine Anchor:** Strictly obeys [Core Principles v1.0/v1.1 (AIKitLLC/lumilink-be#8033)](https://github.com/AIKitLLC/lumilink-be/issues/8033) — **Root WHY First · SKY (Sống thật · Không tô màu · Yên tâm khi sự thật lên tiếng) · First Principle · Multi-Options · Score = I × C ÷ E**.

- **Evidence:** All 24 Pure-Alien packages & 10 serious real-world competitors executed live (`/usr/bin/time -l` RSS & Peak Memory Footprint, Triple-GC, independent oracle checks); 30-axis weights & ranks verified with `0 bps` mismatch by compiling and running `weightedaxes/lib/weightedaxes.aln`.
- **WHY:** Replace the earlier inflated JS-only `98.57 / 100` score with a brutally honest Core Principles `#8033` SKY assessment.
- **Repository / Ref:** `AIKitLLC/alien-libs` @ `working-tree(post-04ad6eb)`
- **Packages Audited:** **24 Pure-Alien packages** (19 core + 5 Run #3: `coreprinciples`, `cropdiff`, `isodiorama`, `pose14`, `weightedaxes`) vs **10 Serious Real-World Competitors** (Native Rust NEON `rustfft/realfft`, HF Rust `tokenizers` & `safetensors`, C/Accelerate `numpy`, C/Fortran `scipy.stats`, C++ SIMD `jiwer/rapidfuzz`, W3C Color 4 `colorjs.io`, `pysubs2`, Yelp `detect-secrets`, C-backed `bitstring/bitarray`).
- **Rubric:** **6 Levels × 5 Axes = 30 Axes** (`0–100` pts/axis, exact `10,000 bps = 100.00%`), mapped to **AIKitLLC 7-AXIS** and **independently cross-verified with 0 bps error by executing `weightedaxes/lib/weightedaxes.aln`**.

## 0. SKY Truth Statement — Why the Prior `98.57 / 100` Score Was Invalid

- **Prior Non-Red-Team Score (Torn Down):** `98.57 / 100` (tested ONLY against weak single-threaded pure-JS npm libraries where Node boot = 73 ms & RSS = 63 MB, scored every package `100/100` against its own minimal API subset, and ignored unreleased `alien-deps`, zero SIMD, zero FFI/WASM, and 5.5K/1.2K monoliths).
- **Honest Brutal Red-Team Mean (24 Alien Packages):** **`81.6 / 100`** (**`-16.97 pts`** correction vs inflated `98.57`).
- **10 Paired Domains (Alien vs 10 Serious Competitors):** Alien **`82.06 / 100`** vs Real-World Competitors **`77.02 / 100`** (**`+5.04 pts`**).
- **Incumbent-Stress Sensitivity Profile** (heavy weight on Ecosystem, FFI, SIMD, Spec Breadth): Alien **`67.76 / 100`** vs Competitors **`79.69 / 100`** (**`-11.93 pts`** — competitors **DECISIVELY BEAT** `alien-libs` on real-world ecosystem/SIMD/FFI maturity!).

## 1. Before → After Red-Team Delta Summary (24 Alien Packages)

- **Suite Mean (24 pkgs):** `80.14` → **`81.6`** (**`+1.46 pts`**)
- **10 Paired Domains Mean:** `79.66` → **`82.06`** (**`+2.4 pts`**)
- **Structural Gaps Honestly Retained (Zero Color-Washing):** `R1.5` FFI/WASM (`15–35/100`), `R2.4` SIMD/NEON (`18–26/100`), `R6.3` `alien-deps` unreleased (`15/100`), `R6.4` production maturity (`25/100`).

| Package | Score (B → A) | Δ | Max File LOC (B → A) | Spec % (B → A) | Hot us/op (B → A) | Peak Foot MB (B → A) | GC-16KiB (B → A) | PIT bps (B → A) |
|---|---:|---:|---:|---:|---:|---:|---|---|
| **bitwriter** | 82.63 → **84.40** | +1.77 | 66 → **153** | 43% → **71%** | 0.0886 → **0.0811** | 1.31 → **1.31** | PASS → **PASS** | 10000 → **10000** |
| **coreprinciples** | 82.51 → **83.59** | +1.08 | 358 → **131** | 83% → **83%** | 3.6395 → **1.1965** | 5.36 → **5.36** | PASS → **PASS** | 9885 → **10000** |
| **cropdiff** | 79.93 → **81.92** | +1.99 | 430 → **201** | 67% → **67%** | 1.752 → **1.4715** | 1.66 → **1.55** | PASS → **PASS** | 9705 → **10000** |
| **easing** | 82.44 → **83.89** | +1.45 | 44 → **123** | 33% → **67%** | 0.0011 → **0.0014** | 1.3 → **1.3** | PASS → **PASS** | 10000 → **10000** |
| **fbank** | 78.90 → **79.80** | +0.90 | 395 → **395** | 38% → **63%** | 3.2255 → **3.1145** | 5.34 → **5.34** | PASS → **PASS** | 10000 → **10000** |
| **flowmatch** | 80.54 → **80.61** | +0.07 | 76 → **76** | 50% → **50%** | 0.468 → **0.4067** | 5.3 → **5.3** | PASS → **PASS** | 10000 → **10000** |
| **gaussian** | 78.97 → **78.85** | -0.12 | 45 → **45** | 33% → **33%** | 33.59 → **28.585** | 4.52 → **4.52** | PASS → **PASS** | 10000 → **10000** |
| **goap** | 79.56 → **79.59** | +0.03 | 559 → **559** | 50% → **50%** | 4.83 → **4.652** | 5.39 → **5.39** | PASS → **PASS** | 10000 → **10000** |
| **isodiorama** | 80.00 → **81.48** | +1.48 | 314 → **125** | 67% → **67%** | 0.184 → **0.086** | 5.31 → **5.3** | PASS → **PASS** | 9633 → **10000** |
| **membudget** | 80.78 → **80.55** | -0.23 | 315 → **315** | 50% → **50%** | 0.1744 → **0.1677** | 5.38 → **5.38** | PASS → **PASS** | 10000 → **10000** |
| **pitcore** | 78.41 → **79.68** | +1.27 | 5551 → **1327** | 67% → **83%** | 12.25 → **15.39** | 5.48 → **5.48** | PASS → **PASS** | 10000 → **10000** |
| **pose14** | 80.15 → **81.68** | +1.53 | 363 → **255** | 67% → **67%** | 5.7685 → **2.7905** | 5.38 → **5.39** | PASS → **PASS** | 9745 → **10000** |
| **quant** | 77.61 → **78.80** | +1.19 | 1089 → **1089** | 43% → **71%** | 8.55 → **8.175** | 2.41 → **2.41** | PASS → **PASS** | 10000 → **10000** |
| **redact** | 79.70 → **83.14** | +3.44 | 237 → **237** | 29% → **86%** | 5.2065 → **4.831** | 3.03 → **3.03** | PASS → **PASS** | 10000 → **10000** |
| **rope** | 78.83 → **78.43** | -0.40 | 94 → **94** | 33% → **33%** | 38.414 → **42.632** | 5.47 → **5.47** | PASS → **PASS** | 10000 → **10000** |
| **safetensors** | 79.77 → **82.62** | +2.85 | 287 → **340** | 38% → **75%** | 0.4462 → **0.4736** | 5.38 → **5.38** | PASS → **PASS** | 10000 → **10000** |
| **statbench** | 79.61 → **82.69** | +3.08 | 255 → **310** | 33% → **67%** | 1.0488 → **0.945** | 5.34 → **5.34** | PASS → **PASS** | 10000 → **10000** |
| **subtitle** | 79.30 → **81.85** | +2.55 | 357 → **459** | 33% → **78%** | 2.0482 → **1.8188** | 5.36 → **5.36** | PASS → **PASS** | 10000 → **10000** |
| **think** | 81.68 → **81.57** | -0.11 | 165 → **165** | 50% → **50%** | 0.1392 → **0.1446** | 3.47 → **3.47** | PASS → **PASS** | 10000 → **10000** |
| **tokenizer** | 77.82 → **81.34** | +3.52 | 1233 → **701** | 38% → **75%** | 1.762 → **1.406** | 3.8 → **3.78** | PASS → **PASS** | 10000 → **10000** |
| **topk** | 79.45 → **82.09** | +2.64 | 79 → **204** | 20% → **60%** | 4.288 → **4.2305** | 1.59 → **1.59** | PASS → **PASS** | 10000 → **10000** |
| **wcag** | 82.36 → **83.98** | +1.62 | 123 → **175** | 33% → **67%** | 0.0325 → **0.0278** | 1.28 → **1.28** | PASS → **PASS** | 10000 → **10000** |
| **weightedaxes** | 83.48 → **83.82** | +0.34 | 242 → **117** | 67% → **67%** | 0.1626 → **0.1031** | 1.28 → **1.28** | PASS → **PASS** | 9896 → **10000** |
| **wer** | 78.88 → **81.99** | +3.11 | 486 → **281** | 33% → **83%** | 0.6924 → **0.76** | 5.38 → **5.38** | PASS → **PASS** | 10000 → **10000** |

### 1.1 Exact Per-Axis Before → After Delta (All 30 Axes, 24-Package Alien Mean vs 10 Real-World Competitors)

| Axis | Level | Weight (bps) | Alien Mean (B → A) | Δ | Comp-10 Mean | SKY Status |
|---|---|---:|---:|---:|---:|---|
| `R1.1` Zero-Dep Supply-Chain & Direct Dependency Surface | L1 | 300 | 100 → **100** | +0.0 | 89.2 | Stable |
| `R1.2` Leaf Modularity & Anti-Monolith Discipline | L1 | 300 | 77.4 → **88.8** | +11.4 | 87 | **Major Gain** |
| `R1.3` Install / Compiled Footprint & Wire Size (KB) | L1 | 300 | 89.7 → **89.3** | -0.4 | 60.4 | Stable |
| `R1.4` Static Type Soundness & Compile-Time Capability Isolation | L1 | 300 | 100 → **100** | +0.0 | 66 | Stable |
| `R1.5` Cross-Language Interop, C-ABI / FFI / WASM Portability | L1 | 300 | 15.8 → **15.8** | +0.0 | 86.9 | **Honest Structural Penalty Retained** |
| `R2.1` Cold Startup + First-Op Wall Latency (ms) | L2 | 360 | 93.8 → **93.5** | -0.3 | 61.5 | Stable |
| `R2.2` Hot-Path Latency vs Native C/Rust Ceiling (us/op) | L2 | 360 | 92.9 → **93.4** | +0.5 | 45.2 | Stable |
| `R2.3` Sustained Throughput & Batch/Parallel Scaling | L2 | 360 | 56 → **56** | +0.0 | 74.3 | Stable |
| `R2.4` SIMD / NEON / AVX2 Vectorized Kernel Utilization | L2 | 360 | 23.7 → **23.7** | +0.0 | 66.4 | **Honest Structural Penalty Retained** |
| `R2.5` Cold Tail P95 & Build/JIT Readiness | L2 | 360 | 93.4 → **91.4** | -2.0 | 65.6 | Honest Dip / Jitter |
| `R3.1` Peak Physical Memory Footprint (MB) | L3 | 300 | 89.3 → **89.3** | +0.0 | 68.3 | Stable |
| `R3.2` Maximum Resident Set Size RSS (MB) | L3 | 300 | 87.8 → **87.8** | +0.0 | 59.7 | Stable |
| `R3.3` Tight-GC / Constrained-Heap Survival (64KiB + 16KiB) | L3 | 300 | 99.8 → **99.3** | -0.5 | 74 | Stable |
| `R3.4` 10x Workload Allocation Growth Stability (Delta MB) | L3 | 300 | 93.1 → **93.5** | +0.4 | 96.2 | Stable |
| `R3.5` Zero-Copy, Streaming & Memory-Mapped Buffer Support | L3 | 300 | 48.8 → **55.4** | +6.6 | 79.9 | **Major Gain** |
| `R4.1` Primary Ground-Truth Oracle Accuracy (%) | L4 | 440 | 100 → **100** | +0.0 | 100 | Stable |
| `R4.2` Boundary, Edge-Case & IEEE-754 Precision (%) | L4 | 440 | 100 → **100** | +0.0 | 90 | Stable |
| `R4.3` Negative-Control & Fail-Closed Rejection (%) | L4 | 440 | 100 → **100** | +0.0 | 70 | Stable |
| `R4.4` Real-World Industry Spec & API Completeness (%) | L4 | 440 | 45.8 → **65.1** | +19.3 | 94 | **Major Gain** |
| `R4.5` Determinism & Bitwise Cross-GC Repeatability | L4 | 440 | 100 → **100** | +0.0 | 95 | Stable |
| `R5.1` Zero-Capability Sandbox Proof (--caps none) | L5 | 280 | 100 → **100** | +0.0 | 33.3 | Stable |
| `R5.2` Hostile, Adversarial & Malformed Input Survival (%) | L5 | 280 | 100 → **100** | +0.0 | 100 | Stable |
| `R5.3` Memory Safety & Undefined-Behavior Immunity | L5 | 280 | 96 → **96** | +0.0 | 85 | Stable |
| `R5.4` Supply-Chain Hygiene (0 Scripts, 0 Transitive CVEs, 0 Leaks) | L5 | 280 | 100 → **100** | +0.0 | 80.7 | Stable |
| `R5.5` DoS Caps, Overflow Guards & Bounded Allocation | L5 | 280 | 94 → **94** | +0.0 | 84.6 | Stable |
| `R6.1` PIT Mutation Testing Score & K=2 Stability | L6 | 320 | 95.2 → **99.6** | +4.4 | 11.5 | Improved |
| `R6.2` Formatter, Zero-Pragma & Clean-Gate Hygiene | L6 | 320 | 99.3 → **99.3** | +0.0 | 87.2 | Stable |
| `R6.3` Package Manager, Registry & Lockfile Maturity (alien-deps) | L6 | 320 | 15 → **15** | +0.0 | 95.5 | **Honest Structural Penalty Retained** |
| `R6.4` Production Battle-Testing, Community Scale & Docs | L6 | 320 | 25 → **25** | +0.0 | 94.9 | **Honest Structural Penalty Retained** |
| `R6.5` CI Reproducibility, Golden Vectors & Cross-OS Matrix | L6 | 320 | 72 → **72** | +0.0 | 93.1 | Stable |

### 1.2 6-Infra-Group Rollup (`catalog.json` SSOT)

| Infra Group | Pkgs | Packages | Mean Score (B → A) | Δ | Avg Spec % (B → A) | Avg Max File LOC (B → A) |
|---|---:|---|---:|---:|---:|---:|
| `ai-inference` | 7 | `flowmatch`, `membudget`, `quant`, `rope`, `safetensors`, `think`, `tokenizer` | 79.58 → **80.56** | +0.98 | 43.1% → **57.7%** | 466 → **397** |
| `algorithms-math` | 4 | `gaussian`, `goap`, `statbench`, `topk` | 79.40 → **80.81** | +1.41 | 34% → **52.5%** | 235 → **280** |
| `audio-speech` | 3 | `fbank`, `subtitle`, `wer` | 79.03 → **81.21** | +2.18 | 34.7% → **74.7%** | 413 → **378** |
| `graphics-media` | 6 | `bitwriter`, `cropdiff`, `easing`, `isodiorama`, `pose14`, `wcag` | 81.25 → **82.89** | +1.64 | 51.7% → **67.7%** | 223 → **172** |
| `security-governance` | 3 | `coreprinciples`, `redact`, `weightedaxes` | 81.90 → **83.52** | +1.62 | 59.7% → **78.7%** | 279 → **162** |
| `verification-dx` | 1 | `pitcore` | 78.41 → **79.68** | +1.27 | 67% → **83%** | 5551 → **1327** |

## 2. Direct Head-to-Head Showdown (10 Alien Packages vs 10 Serious Real-World Competitors)

| Domain | Alien Package | Serious Competitor | Lang | Red-Team Score (Alien vs Comp) | Incumbent-Stress (Alien vs Comp) | Hot us/op (Alien vs Comp) | Peak Foot MB (Alien vs Comp) | Spec % (Alien vs Comp) | Winner (Red-Team / Stress) |
|---|---|---|---|---:|---:|---:|---:|---:|---|
| **bitwriter** | `bitwriter` | `bitstring + bitarray (C)` | C/Python | 84.40 vs **76.78** (+7.62) | 70.59 vs **77.60** | 0.0811 vs 134.8263 | 1.31 vs 10.83 | 71% vs 95% | Alien / **bitstring** |
| **fbank** | `fbank` | `rustfft + realfft (Rust)` | Rust/NEON | 79.80 vs **90.02** (-10.22) | 66.01 vs **90.58** | 3.1145 vs 0.6654 | 5.34 vs 1.3 | 63% vs 88% | **rustfft** / **rustfft** |
| **quant** | `quant` | `numpy (C/Accelerate)` | C/SIMD | 78.80 vs **76.62** (+2.18) | 65.76 vs **82.23** | 8.175 vs 27.1 | 2.41 vs 15.08 | 71% vs 92% | Alien / **numpy** |
| **redact** | `redact` | `detect-secrets (Yelp)` | Python | 83.14 vs **67.55** (+15.59) | 70.00 vs **69.97** | 4.831 vs 3481.1642 | 3.03 vs 20.58 | 86% vs 84% | Alien / Alien |
| **safetensors** | `safetensors` | `safetensors (HF Rust)` | Rust/PyO3 | 82.62 vs **82.88** (-0.26) | 69.09 vs **85.78** | 0.4736 vs 2.3197 | 5.38 vs 15.78 | 75% vs 98% | **safetensors** / **safetensors** |
| **statbench** | `statbench` | `scipy.stats (C/Fortran)` | C/Fortran | 82.69 vs **69.72** (+12.97) | 68.95 vs **76.76** | 0.945 vs 29.0898 | 5.34 vs 54.92 | 67% vs 98% | Alien / **scipy.stats** |
| **subtitle** | `subtitle` | `pysubs2 (SRT/VTT/ASS)` | Python | 81.85 vs **75.50** (+6.35) | 68.16 vs **75.09** | 1.8188 vs 125.7096 | 5.36 vs 10.97 | 78% vs 95% | Alien / **pysubs2** |
| **tokenizer** | `tokenizer` | `tokenizers (HF Rust)` | Rust/PyO3 | 81.34 vs **81.01** (+0.33) | 67.93 vs **84.03** | 1.406 vs 32.4775 | 3.78 vs 12.08 | 75% vs 98% | Alien / **tokenizers** |
| **wcag** | `wcag` | `colorjs.io (W3C Color 4)` | JS/W3C | 83.98 vs **74.12** (+9.86) | 69.97 vs **75.24** | 0.0278 vs 2.1324 | 1.28 vs 23.24 | 67% vs 98% | Alien / **colorjs.io** |
| **wer** | `wer` | `jiwer + rapidfuzz (C++)` | C++/SIMD | 81.99 vs **76.03** (+5.96) | 68.21 vs **79.58** | 0.76 vs 16.7067 | 5.38 vs 10.03 | 83% vs 94% | Alien / **jiwer** |

## 3. Full 34-Target Brutal Red-Team Leaderboard (24 Alien + 10 Real-World Competitors)

| Rank | Target | Kind | Lang | Score /100 | Grade | Stress /100 | L1 Arch | L2 Perf | L3 Mem | L4 Acc/Spec | L5 Sec | L6 Gate/Eco | Cold ms | Hot us/op | Peak Foot MB | Spec % |
|---:|---|---|---|---:|:---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | **rustfft + realfft (Rust)** | Competitor | Rust/NEON | **90.02** | A+ | 90.58 | 82 | 94.2 | 92.6 | 96.6 | 93.2 | 78.6 | 5.53 | 0.6654 | 1.3 | 88% |
| 2 | **bitwriter** | AIKitLLC | Pure-Alien | **84.40** | A | 70.59 | 80.8 | 76.4 | 94 | 94.2 | 98 | 62.4 | 5.31 | 0.0811 | 1.31 | 71% |
| 3 | **wcag** | AIKitLLC | Pure-Alien | **83.98** | A | 69.97 | 81 | 76.4 | 92.2 | 93.4 | 98 | 62.4 | 5.17 | 0.0278 | 1.28 | 67% |
| 4 | **easing** | AIKitLLC | Pure-Alien | **83.89** | A | 69.93 | 81.2 | 75.4 | 92.6 | 93.4 | 98 | 62.4 | 6.62 | 0.0014 | 1.3 | 67% |
| 5 | **weightedaxes** | AIKitLLC | Pure-Alien | **83.82** | A | 69.87 | 80.8 | 75.8 | 92 | 93.4 | 98 | 62.4 | 5.92 | 0.1031 | 1.28 | 67% |
| 6 | **coreprinciples** | AIKitLLC | Pure-Alien | **83.59** | A | 70.51 | 84.8 | 75.8 | 81.8 | 96.6 | 98 | 62.4 | 5.97 | 1.1965 | 5.36 | 83% |
| 7 | **redact** | AIKitLLC | Pure-Alien | **83.14** | A | 70.00 | 80.6 | 71.4 | 87.4 | 97.2 | 98 | 62.4 | 6.45 | 4.831 | 3.03 | 86% |
| 8 | **safetensors (HF Rust)** | Competitor | Rust/PyO3 | **82.88** | A | 85.78 | 86.4 | 67.6 | 79.2 | 98.6 | 82.4 | 79 | 133.94 | 2.3197 | 15.78 | 98% |
| 9 | **statbench** | AIKitLLC | Pure-Alien | **82.69** | A | 68.95 | 80.6 | 73.2 | 87.8 | 93.4 | 98 | 62.4 | 5.24 | 0.945 | 5.34 | 67% |
| 10 | **safetensors** | AIKitLLC | Pure-Alien | **82.62** | A | 69.09 | 80 | 72.2 | 86.8 | 95 | 98 | 62.4 | 6.34 | 0.4736 | 5.38 | 75% |
| 11 | **topk** | AIKitLLC | Pure-Alien | **82.09** | A | 68.26 | 80.8 | 69.6 | 90 | 92 | 98 | 62.4 | 6.07 | 4.2305 | 1.59 | 60% |
| 12 | **wer** | AIKitLLC | Pure-Alien | **81.99** | A | 68.21 | 80.6 | 70.4 | 81.8 | 96.6 | 98 | 62.4 | 6.32 | 0.76 | 5.38 | 83% |
| 13 | **cropdiff** | AIKitLLC | Pure-Alien | **81.92** | A | 67.55 | 80.8 | 71.6 | 84.4 | 93.4 | 98 | 62.4 | 5.13 | 1.4715 | 1.55 | 67% |
| 14 | **subtitle** | AIKitLLC | Pure-Alien | **81.85** | A | 68.16 | 79.2 | 72.2 | 81.6 | 95.6 | 98 | 62.4 | 6.29 | 1.8188 | 5.36 | 78% |
| 15 | **pose14** | AIKitLLC | Pure-Alien | **81.68** | A | 67.65 | 80.6 | 72.6 | 81.8 | 93.4 | 98 | 62.4 | 5.97 | 2.7905 | 5.39 | 67% |
| 16 | **think** | AIKitLLC | Pure-Alien | **81.57** | A | 67.58 | 79.8 | 71.8 | 87.8 | 90 | 98 | 62.4 | 6.06 | 0.1446 | 3.47 | 50% |
| 17 | **isodiorama** | AIKitLLC | Pure-Alien | **81.48** | A | 67.53 | 80.4 | 71.8 | 81.6 | 93.4 | 98 | 62.4 | 6.88 | 0.086 | 5.3 | 67% |
| 18 | **tokenizer** | AIKitLLC | Pure-Alien | **81.34** | A | 67.93 | 74.4 | 71.6 | 84.6 | 95 | 98 | 62.4 | 4.92 | 1.406 | 3.78 | 75% |
| 19 | **tokenizers (HF Rust)** | Competitor | Rust/PyO3 | **81.01** | A | 84.03 | 79.8 | 72.6 | 74.4 | 98.6 | 75.8 | 78.2 | 64.35 | 32.4775 | 12.08 | 98% |
| 20 | **flowmatch** | AIKitLLC | Pure-Alien | **80.61** | A | 66.22 | 79.4 | 71.8 | 81.8 | 90 | 98 | 62.4 | 5.9 | 0.4067 | 5.3 | 50% |
| 21 | **membudget** | AIKitLLC | Pure-Alien | **80.55** | A | 66.48 | 76.4 | 74 | 81.8 | 90 | 98 | 62.4 | 7.94 | 0.1677 | 5.38 | 50% |
| 22 | **fbank** | AIKitLLC | Pure-Alien | **79.80** | A- | 66.01 | 78.8 | 61.8 | 85.2 | 92.6 | 98 | 62.4 | 10.91 | 3.1145 | 5.34 | 63% |
| 23 | **pitcore** | AIKitLLC | Pure-Alien | **79.68** | A- | 66.85 | 68 | 69.6 | 80 | 96.6 | 98 | 62.4 | 7.71 | 15.39 | 5.48 | 83% |
| 24 | **goap** | AIKitLLC | Pure-Alien | **79.59** | A- | 65.48 | 73.6 | 71 | 81.8 | 90 | 98 | 62.4 | 6.75 | 4.652 | 5.39 | 50% |
| 25 | **gaussian** | AIKitLLC | Pure-Alien | **78.85** | A- | 63.95 | 79.6 | 67.2 | 80.4 | 86.6 | 98 | 62.4 | 6.03 | 28.585 | 4.52 | 33% |
| 26 | **quant** | AIKitLLC | Pure-Alien | **78.80** | A- | 65.76 | 69.2 | 68.6 | 83.4 | 94.2 | 98 | 57 | 6.17 | 8.175 | 2.41 | 71% |
| 27 | **rope** | AIKitLLC | Pure-Alien | **78.43** | A- | 63.63 | 79.4 | 66.2 | 79 | 86.6 | 98 | 62.4 | 7.35 | 42.632 | 5.47 | 33% |
| 28 | **bitstring + bitarray (C)** | Competitor | C/Python | **76.78** | A- | 77.60 | 77 | 51.2 | 79.4 | 98 | 76 | 74.4 | 63.62 | 134.8263 | 10.83 | 95% |
| 29 | **numpy (C/Accelerate)** | Competitor | C/SIMD | **76.62** | A- | 82.23 | 75 | 77.8 | 79 | 77.4 | 70.6 | 78.8 | 86.19 | 27.1 | 15.08 | 92% |
| 30 | **jiwer + rapidfuzz (C++)** | Competitor | C++/SIMD | **76.03** | A- | 79.58 | 81.8 | 73.6 | 77.4 | 77.8 | 70.6 | 74.4 | 52.61 | 16.7067 | 10.03 | 94% |
| 31 | **pysubs2 (SRT/VTT/ASS)** | Competitor | Python | **75.50** | A- | 75.09 | 78.8 | 45.2 | 75.6 | 98 | 77.6 | 73.6 | 77.51 | 125.7096 | 10.97 | 95% |
| 32 | **colorjs.io (W3C Color 4)** | Competitor | JS/W3C | **74.12** | A- | 75.24 | 76 | 48.4 | 60.2 | 98.6 | 80.6 | 75 | 51.85 | 2.1324 | 23.24 | 98% |
| 33 | **scipy.stats (C/Fortran)** | Competitor | C/Fortran | **69.72** | B+ | 76.76 | 68.8 | 55.6 | 65 | 78.6 | 69.6 | 78.8 | 530.35 | 29.0898 | 54.92 | 98% |
| 34 | **detect-secrets (Yelp)** | Competitor | Python | **67.55** | B | 69.97 | 73.4 | 39.8 | 73.4 | 75.8 | 70.8 | 73.6 | 218.71 | 3481.1642 | 20.58 | 84% |

## 4. Brutally Exposed Weaknesses of `AIKitLLC/alien-libs` (SKY Evidence Audit)

1. **Ecosystem & Package Manager (`R6.3 = 15/100`, `R6.4 = 25/100`):** `alien-deps` has **zero release**, zero central registry, zero lockfile, and zero external production battle-testing. Consumers must clone raw git folders with `--lib-dir`.
2. **SIMD / NEON / AVX2 Vectorization (`R2.4 = 18–26/100`):** Live benchmark proves native Rust NEON `rustfft/realfft` runs 512-pt real FFT power spectrum at **`0.6654 us/op`** with **`1.3 MB`** peak footprint — crushing scalar Alien `fbank` (`3.1145 us/op`, `5.34 MB`) on **BOTH speed AND RAM**!
3. **Cross-Language Interop (`R1.5 = 15–35/100`):** Zero published C-ABI headers, PyO3 wheels, Node N-API bindings, or WASM components — only `coreprinciples` exposes an `ade/mcp` CLI bridge.
4. **Remaining Large Leaf Files (`R1.2`):** Major monolith debt was eliminated (`pitcore` max file `5551 → 1327` LOC across 9 files, `tokenizer` `1233 → 701` LOC across 5 files, `wer` `486 → 281` LOC across 5 files; 24-pkg `R1.2` mean jumped `77.4 → 88.8`), though `pitcore/mutators.aln` (`1327` LOC) and `quant/q4.aln` (`1089` LOC) remain >1K LOC leaves.
5. **Remaining Wave-2 Feature Gaps (`R4.4`):** Average real-world spec completeness across the 10 paired Alien packages surged from `36.1%` to **`73.6%`**, yet STILL trails serious incumbents (**`94%`**) by **`-20.4 pp`**. Unresolved Wave-2 gaps: OKLCH/Display-P3/CSS-Color-4 (`wcag`), TTML/MicroDVD/style tracks (`subtitle`), BCa bootstrap & parametric CDFs/ANOVA (`statbench`), ML NER & dynamic custom regex plugins (`redact`), OS `mmap` & FP8 `F8_E4M3`/`F8_E5M2` (`safetensors`), arbitrary mixed-radix SIMD FFT & streaming STFT/ISTFT (`fbank`), FP8/AWQ/GPTQ & SIMD GEMV (`quant`), little-endian & bit-slicing (`bitwriter`), Rayon parallel `encode_batch` & WordPiece/Unigram (`tokenizer`), Myers SIMD (`wer`).
6. **Remaining Pragma Debt (`R6.2`):** All 27 Run #3 PIT survivors are eliminated (**24/24 packages, 89/89 modules, `12,308/12,308 = 100.00%` K=2 `alien-pit`**, **0 pragmas on 88/89 modules**), while 3 pre-existing audited 0-ULP parallel-dispatch pragmas (18 suppressed mutants) remain in untouched `quant/lib/quant/q8.aln`.

## 5. AIKitLLC 7-AXIS Pillar Rollup (24 Alien + 10 Competitors)

| Target | Kind | WHY | GOALS | RULES | GATES | ARCH | SEC | PERF | Composite |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| **rustfft + realfft (Rust)** | Competitor | 95.2 | 95.3 | 80.2 | 80.6 | 90.4 | 91.9 | 91.5 | **90.02** |
| **bitwriter** | AIKitLLC | 67.4 | 91.8 | 99.4 | 67.1 | 80.8 | 98.4 | 85 | **84.40** |
| **wcag** | AIKitLLC | 66.8 | 91.3 | 99.4 | 67.1 | 80.1 | 98.4 | 84.3 | **83.98** |
| **easing** | AIKitLLC | 66.8 | 91.1 | 99.4 | 67.1 | 79.9 | 98.7 | 84 | **83.89** |
| **weightedaxes** | AIKitLLC | 66.8 | 91.2 | 99.4 | 67.1 | 79.8 | 98.3 | 83.8 | **83.82** |
| **coreprinciples** | AIKitLLC | 71.1 | 93.3 | 99.4 | 67.1 | 76.8 | 98.7 | 79.6 | **83.59** |
| **redact** | AIKitLLC | 69.6 | 91.3 | 99.4 | 67.1 | 77.4 | 98.7 | 79.6 | **83.14** |
| **safetensors (HF Rust)** | Competitor | 97.5 | 88.5 | 76.1 | 81.5 | 80.2 | 84.8 | 72.5 | **82.88** |
| **statbench** | AIKitLLC | 66.8 | 89.5 | 99.4 | 67.1 | 78 | 98.4 | 80.7 | **82.69** |
| **safetensors** | AIKitLLC | 68 | 90.3 | 99.4 | 67.1 | 76.9 | 98.7 | 79.5 | **82.62** |
| **topk** | AIKitLLC | 65.8 | 87.6 | 99.4 | 67.1 | 77.9 | 98.7 | 79.9 | **82.09** |
| **wer** | AIKitLLC | 69.2 | 91.2 | 99.4 | 67.1 | 74.1 | 98.7 | 76.8 | **81.99** |
| **cropdiff** | AIKitLLC | 66.8 | 89.5 | 99.4 | 67.1 | 75.6 | 98.7 | 78.5 | **81.92** |
| **subtitle** | AIKitLLC | 68.4 | 90.6 | 98.5 | 67.1 | 74.5 | 98.6 | 77.7 | **81.85** |
| **pose14** | AIKitLLC | 66.8 | 89.4 | 99.4 | 67.1 | 75 | 98.7 | 77.9 | **81.68** |
| **think** | AIKitLLC | 64.4 | 86.9 | 98.7 | 67.1 | 77.1 | 98.7 | 80.2 | **81.57** |
| **isodiorama** | AIKitLLC | 66.8 | 89.3 | 99.4 | 67.1 | 74.6 | 98.6 | 77.3 | **81.48** |
| **tokenizer** | AIKitLLC | 68 | 90.6 | 97.5 | 67.1 | 72.9 | 98.7 | 77.3 | **81.34** |
| **tokenizers (HF Rust)** | Competitor | 97.5 | 89.2 | 71.7 | 79.7 | 77.2 | 80.5 | 71.2 | **81.01** |
| **flowmatch** | AIKitLLC | 64.4 | 86.9 | 98.7 | 67.1 | 74.2 | 98.7 | 77.5 | **80.61** |
| **membudget** | AIKitLLC | 64.4 | 88.1 | 96.9 | 67.1 | 72.9 | 98.7 | 78.7 | **80.55** |
| **fbank** | AIKitLLC | 66.2 | 85.4 | 98.5 | 67.1 | 73.5 | 98.6 | 73.8 | **79.80** |
| **pitcore** | AIKitLLC | 69.2 | 90.4 | 93.3 | 67.1 | 68.2 | 98.7 | 74.9 | **79.68** |
| **goap** | AIKitLLC | 64.4 | 86.4 | 95.5 | 67.1 | 71.8 | 98.7 | 77 | **79.59** |
| **gaussian** | AIKitLLC | 61.9 | 83.4 | 98.7 | 67.1 | 72.8 | 98.1 | 74.7 | **78.85** |
| **quant** | AIKitLLC | 67.4 | 88.9 | 90 | 62.5 | 69.6 | 98.7 | 76.3 | **78.80** |
| **rope** | AIKitLLC | 61.9 | 82.9 | 98.7 | 67.1 | 71.8 | 98.7 | 73.5 | **78.43** |
| **bitstring + bitarray (C)** | Competitor | 93.8 | 79.9 | 68.2 | 76.4 | 75.5 | 80.7 | 65.1 | **76.78** |
| **numpy (C/Accelerate)** | Competitor | 97.2 | 76.5 | 69 | 78.2 | 78.4 | 56.6 | 74.5 | **76.62** |
| **jiwer + rapidfuzz (C++)** | Competitor | 94.9 | 74.1 | 65.8 | 75.5 | 81 | 56.6 | 76.6 | **76.03** |
| **pysubs2 (SRT/VTT/ASS)** | Competitor | 92.8 | 80.9 | 70.6 | 74.9 | 70.5 | 81.7 | 61.1 | **75.50** |
| **colorjs.io (W3C Color 4)** | Competitor | 95.7 | 82.2 | 73.2 | 76.5 | 63.4 | 83.7 | 52.6 | **74.12** |
| **scipy.stats (C/Fortran)** | Competitor | 97.6 | 70.2 | 66.8 | 78.7 | 64.7 | 55.9 | 56.4 | **69.72** |
| **detect-secrets (Yelp)** | Competitor | 76.6 | 64.2 | 65 | 74.6 | 66 | 77.3 | 56.9 | **67.55** |

## 6. 30-Axis Brutal Red-Team Rubric Specification (10,000 bps = 100.00%, `weightedaxes` Cross-Verified)

| Axis | Level | Weight (bps) | 7-AXIS Pillars | Metric & Brutal Red-Team Rationale |
|---|---|---:|---|---|
| `R1.1` | L1 | 300 | ARCH, RULES | Zero-Dep Supply-Chain & Direct Dependency Surface |
| `R1.2` | L1 | 300 | ARCH, RULES | Leaf Modularity & Anti-Monolith Discipline |
| `R1.3` | L1 | 300 | PERF, ARCH | Install / Compiled Footprint & Wire Size (KB) |
| `R1.4` | L1 | 300 | ARCH, RULES | Static Type Soundness & Compile-Time Capability Isolation |
| `R1.5` | L1 | 300 | ARCH, WHY | Cross-Language Interop, C-ABI / FFI / WASM Portability |
| `R2.1` | L2 | 360 | PERF, GOALS | Cold Startup + First-Op Wall Latency (ms) |
| `R2.2` | L2 | 360 | PERF, GOALS | Hot-Path Latency vs Native C/Rust Ceiling (us/op) |
| `R2.3` | L2 | 360 | PERF, GOALS | Sustained Throughput & Batch/Parallel Scaling |
| `R2.4` | L2 | 360 | PERF, ARCH | SIMD / NEON / AVX2 Vectorized Kernel Utilization |
| `R2.5` | L2 | 360 | PERF, ARCH | Cold Tail P95 & Build/JIT Readiness |
| `R3.1` | L3 | 300 | PERF, ARCH | Peak Physical Memory Footprint (MB) |
| `R3.2` | L3 | 300 | PERF, ARCH | Maximum Resident Set Size RSS (MB) |
| `R3.3` | L3 | 300 | PERF, SEC | Tight-GC / Constrained-Heap Survival (64KiB + 16KiB) |
| `R3.4` | L3 | 300 | PERF, ARCH | 10x Workload Allocation Growth Stability (Delta MB) |
| `R3.5` | L3 | 300 | PERF, ARCH | Zero-Copy, Streaming & Memory-Mapped Buffer Support |
| `R4.1` | L4 | 440 | GOALS, WHY | Primary Ground-Truth Oracle Accuracy (%) |
| `R4.2` | L4 | 440 | GOALS, WHY | Boundary, Edge-Case & IEEE-754 Precision (%) |
| `R4.3` | L4 | 440 | GOALS, SEC | Negative-Control & Fail-Closed Rejection (%) |
| `R4.4` | L4 | 440 | GOALS, WHY | Real-World Industry Spec & API Completeness (%) |
| `R4.5` | L4 | 440 | GOALS, WHY | Determinism & Bitwise Cross-GC Repeatability |
| `R5.1` | L5 | 280 | SEC, RULES | Zero-Capability Sandbox Proof (--caps none) |
| `R5.2` | L5 | 280 | SEC, RULES | Hostile, Adversarial & Malformed Input Survival (%) |
| `R5.3` | L5 | 280 | SEC, RULES | Memory Safety & Undefined-Behavior Immunity |
| `R5.4` | L5 | 280 | SEC, RULES | Supply-Chain Hygiene (0 Scripts, 0 Transitive CVEs, 0 Leaks) |
| `R5.5` | L5 | 280 | SEC, GATES | DoS Caps, Overflow Guards & Bounded Allocation |
| `R6.1` | L6 | 320 | GATES, RULES | PIT Mutation Testing Score & K=2 Stability |
| `R6.2` | L6 | 320 | GATES, RULES | Formatter, Zero-Pragma & Clean-Gate Hygiene |
| `R6.3` | L6 | 320 | GATES, WHY | Package Manager, Registry & Lockfile Maturity (alien-deps) |
| `R6.4` | L6 | 320 | GATES, WHY | Production Battle-Testing, Community Scale & Docs |
| `R6.5` | L6 | 320 | GATES, WHY | CI Reproducibility, Golden Vectors & Cross-OS Matrix |
| **TOTAL** | **L1–L6** | **10000** | **7-AXIS** | **30 Multi-Level Weighted Axes (0 bps error vs `weightedaxes.aln`)** |

