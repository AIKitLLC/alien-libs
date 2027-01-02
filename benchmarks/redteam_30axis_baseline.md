# AIKitLLC/alien-libs — Brutal Red-Team 30-Axis / 7-AXIS Scorecard (BASELINE)

> **Doctrine Anchor:** Strictly obeys [Core Principles v1.0/v1.1 (AIKitLLC/lumilink-be#8033)](https://github.com/AIKitLLC/lumilink-be/issues/8033) — **Root WHY First · SKY (Sống thật · Không tô màu · Yên tâm khi sự thật lên tiếng) · First Principle · Multi-Options · Score = I × C ÷ E**.

- **Evidence:** All 24 Pure-Alien packages & 10 serious real-world competitors executed live (`/usr/bin/time -l` RSS & Peak Memory Footprint, Triple-GC, independent oracle checks); 30-axis weights & ranks verified with `0 bps` mismatch by compiling and running `weightedaxes/lib/weightedaxes.aln`.
- **WHY:** Replace the earlier inflated JS-only `98.57 / 100` score with a brutally honest Core Principles `#8033` SKY assessment.
- **Repository / Ref:** `AIKitLLC/alien-libs` @ `04ad6eb`
- **Packages Audited:** **24 Pure-Alien packages** (19 core + 5 Run #3: `coreprinciples`, `cropdiff`, `isodiorama`, `pose14`, `weightedaxes`) vs **10 Serious Real-World Competitors** (Native Rust NEON `rustfft/realfft`, HF Rust `tokenizers` & `safetensors`, C/Accelerate `numpy`, C/Fortran `scipy.stats`, C++ SIMD `jiwer/rapidfuzz`, W3C Color 4 `colorjs.io`, `pysubs2`, Yelp `detect-secrets`, C-backed `bitstring/bitarray`).
- **Rubric:** **6 Levels × 5 Axes = 30 Axes** (`0–100` pts/axis, exact `10,000 bps = 100.00%`), mapped to **AIKitLLC 7-AXIS** and **independently cross-verified with 0 bps error by executing `weightedaxes/lib/weightedaxes.aln`**.

## 0. SKY Truth Statement — Why the Prior `98.57 / 100` Score Was Invalid

- **Prior Non-Red-Team Score (Torn Down):** `98.57 / 100` (tested ONLY against weak single-threaded pure-JS npm libraries where Node boot = 73 ms & RSS = 63 MB, scored every package `100/100` against its own minimal API subset, and ignored unreleased `alien-deps`, zero SIMD, zero FFI/WASM, and 5.5K/1.2K monoliths).
- **Honest Brutal Red-Team Mean (24 Alien Packages):** **`80.14 / 100`** (**`-18.43 pts`** correction vs inflated `98.57`).
- **10 Paired Domains (Alien vs 10 Serious Competitors):** Alien **`79.66 / 100`** vs Real-World Competitors **`77.02 / 100`** (**`+2.64 pts`**).
- **Incumbent-Stress Sensitivity Profile** (heavy weight on Ecosystem, FFI, SIMD, Spec Breadth): Alien **`65.81 / 100`** vs Competitors **`79.69 / 100`** (**`-13.88 pts`** — competitors **DECISIVELY BEAT** `alien-libs` on real-world ecosystem/SIMD/FFI maturity!).

## 1. Direct Head-to-Head Showdown (10 Alien Packages vs 10 Serious Real-World Competitors)

| Domain | Alien Package | Serious Competitor | Lang | Red-Team Score (Alien vs Comp) | Incumbent-Stress (Alien vs Comp) | Hot us/op (Alien vs Comp) | Peak Foot MB (Alien vs Comp) | Spec % (Alien vs Comp) | Winner (Red-Team / Stress) |
|---|---|---|---|---:|---:|---:|---:|---:|---|
| **bitwriter** | `bitwriter` | `bitstring + bitarray (C)` | C/Python | 82.63 vs **76.78** (+5.85) | 67.93 vs **77.60** | 0.0886 vs 134.8263 | 1.31 vs 10.83 | 43% vs 95% | Alien / **bitstring** |
| **fbank** | `fbank` | `rustfft + realfft (Rust)` | Rust/NEON | 78.90 vs **90.02** (-11.12) | 64.08 vs **90.58** | 3.2255 vs 0.6654 | 5.34 vs 1.3 | 38% vs 88% | **rustfft** / **rustfft** |
| **quant** | `quant` | `numpy (C/Accelerate)` | C/SIMD | 77.61 vs **76.62** (+0.99) | 63.80 vs **82.23** | 8.55 vs 27.1 | 2.41 vs 15.08 | 43% vs 92% | Alien / **numpy** |
| **redact** | `redact` | `detect-secrets (Yelp)` | Python | 79.70 vs **67.55** (+12.15) | 64.77 vs **69.97** | 5.2065 vs 3481.1642 | 3.03 vs 20.58 | 29% vs 84% | Alien / **detect-secrets** |
| **safetensors** | `safetensors` | `safetensors (HF Rust)` | Rust/PyO3 | 79.77 vs **82.88** (-3.11) | 65.30 vs **85.78** | 0.4462 vs 2.3197 | 5.38 vs 15.78 | 38% vs 98% | **safetensors** / **safetensors** |
| **statbench** | `statbench` | `scipy.stats (C/Fortran)` | C/Fortran | 79.61 vs **69.72** (+9.89) | 64.91 vs **76.76** | 1.0488 vs 29.0898 | 5.34 vs 54.92 | 33% vs 98% | Alien / **scipy.stats** |
| **subtitle** | `subtitle` | `pysubs2 (SRT/VTT/ASS)` | Python | 79.30 vs **75.50** (+3.80) | 64.63 vs **75.09** | 2.0482 vs 125.7096 | 5.36 vs 10.97 | 33% vs 95% | Alien / **pysubs2** |
| **tokenizer** | `tokenizer` | `tokenizers (HF Rust)` | Rust/PyO3 | 77.82 vs **81.01** (-3.19) | 63.68 vs **84.03** | 1.762 vs 32.4775 | 3.8 vs 12.08 | 38% vs 98% | **tokenizers** / **tokenizers** |
| **wcag** | `wcag` | `colorjs.io (W3C Color 4)` | JS/W3C | 82.36 vs **74.12** (+8.24) | 67.49 vs **75.24** | 0.0325 vs 2.1324 | 1.28 vs 23.24 | 33% vs 98% | Alien / **colorjs.io** |
| **wer** | `wer` | `jiwer + rapidfuzz (C++)` | C++/SIMD | 78.88 vs **76.03** (+2.85) | 64.11 vs **79.58** | 0.6924 vs 16.7067 | 5.38 vs 10.03 | 33% vs 94% | Alien / **jiwer** |

## 2. Full 34-Target Brutal Red-Team Leaderboard (24 Alien + 10 Real-World Competitors)

| Rank | Target | Kind | Lang | Score /100 | Grade | Stress /100 | L1 Arch | L2 Perf | L3 Mem | L4 Acc/Spec | L5 Sec | L6 Gate/Eco | Cold ms | Hot us/op | Peak Foot MB | Spec % |
|---:|---|---|---|---:|:---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | **rustfft + realfft (Rust)** | Competitor | Rust/NEON | **90.02** | A+ | 90.58 | 82 | 94.2 | 92.6 | 96.6 | 93.2 | 78.6 | 5.53 | 0.6654 | 1.3 | 88% |
| 2 | **weightedaxes** | AIKitLLC | Pure-Alien | **83.48** | A | 69.52 | 80 | 76.4 | 92.6 | 93.4 | 98 | 59.8 | 5.35 | 0.1626 | 1.28 | 67% |
| 3 | **safetensors (HF Rust)** | Competitor | Rust/PyO3 | **82.88** | A | 85.78 | 86.4 | 67.6 | 79.2 | 98.6 | 82.4 | 79 | 133.94 | 2.3197 | 15.78 | 98% |
| 4 | **bitwriter** | AIKitLLC | Pure-Alien | **82.63** | A | 67.93 | 79.8 | 76.6 | 91.2 | 88.6 | 98 | 62.4 | 4.5 | 0.0886 | 1.31 | 43% |
| 5 | **coreprinciples** | AIKitLLC | Pure-Alien | **82.51** | A | 69.58 | 80.4 | 75.8 | 81.8 | 96.6 | 98 | 59.8 | 4.41 | 3.6395 | 5.36 | 83% |
| 6 | **easing** | AIKitLLC | Pure-Alien | **82.44** | A | 67.55 | 80 | 76.8 | 92.4 | 86.6 | 98 | 62.4 | 4.59 | 0.0011 | 1.3 | 33% |
| 7 | **wcag** | AIKitLLC | Pure-Alien | **82.36** | A | 67.49 | 80 | 76.2 | 92.6 | 86.6 | 98 | 62.4 | 5.33 | 0.0325 | 1.28 | 33% |
| 8 | **think** | AIKitLLC | Pure-Alien | **81.68** | A | 67.64 | 79.8 | 72.4 | 87.8 | 90 | 98 | 62.4 | 5.54 | 0.1392 | 3.47 | 50% |
| 9 | **tokenizers (HF Rust)** | Competitor | Rust/PyO3 | **81.01** | A | 84.03 | 79.8 | 72.6 | 74.4 | 98.6 | 75.8 | 78.2 | 64.35 | 32.4775 | 12.08 | 98% |
| 10 | **membudget** | AIKitLLC | Pure-Alien | **80.78** | A | 66.60 | 76.4 | 75.4 | 81.6 | 90 | 98 | 62.4 | 5.38 | 0.1744 | 5.38 | 50% |
| 11 | **flowmatch** | AIKitLLC | Pure-Alien | **80.54** | A | 66.14 | 79.4 | 71.4 | 81.8 | 90 | 98 | 62.4 | 6.92 | 0.468 | 5.3 | 50% |
| 12 | **pose14** | AIKitLLC | Pure-Alien | **80.15** | A | 66.42 | 76.2 | 72.2 | 81.8 | 93.4 | 98 | 57.4 | 7.21 | 5.7685 | 5.38 | 67% |
| 13 | **isodiorama** | AIKitLLC | Pure-Alien | **80.00** | A | 66.33 | 76.4 | 71.4 | 81.8 | 93.4 | 98 | 57.2 | 8.92 | 0.184 | 5.31 | 67% |
| 14 | **cropdiff** | AIKitLLC | Pure-Alien | **79.93** | A- | 65.98 | 76.4 | 71.2 | 82.2 | 93.4 | 98 | 56.6 | 5.57 | 1.752 | 1.66 | 67% |
| 15 | **safetensors** | AIKitLLC | Pure-Alien | **79.77** | A- | 65.30 | 75.6 | 72.4 | 82.8 | 87.6 | 98 | 62.4 | 5.74 | 0.4462 | 5.38 | 38% |
| 16 | **redact** | AIKitLLC | Pure-Alien | **79.70** | A- | 64.77 | 80.6 | 71.2 | 81.4 | 85.8 | 98 | 62.4 | 6.49 | 5.2065 | 3.03 | 29% |
| 17 | **statbench** | AIKitLLC | Pure-Alien | **79.61** | A- | 64.91 | 76.4 | 72.6 | 82.2 | 86.6 | 98 | 62.4 | 5.8 | 1.0488 | 5.34 | 33% |
| 18 | **goap** | AIKitLLC | Pure-Alien | **79.56** | A- | 65.44 | 73.6 | 70.8 | 81.8 | 90 | 98 | 62.4 | 6.59 | 4.83 | 5.39 | 50% |
| 19 | **topk** | AIKitLLC | Pure-Alien | **79.45** | A- | 64.20 | 79.6 | 71.2 | 83.4 | 84 | 98 | 62.4 | 5.69 | 4.288 | 1.59 | 20% |
| 20 | **subtitle** | AIKitLLC | Pure-Alien | **79.30** | A- | 64.63 | 76.4 | 71.2 | 81.8 | 86.6 | 98 | 62.4 | 7.31 | 2.0482 | 5.36 | 33% |
| 21 | **gaussian** | AIKitLLC | Pure-Alien | **78.97** | A- | 63.97 | 79.6 | 67.2 | 81.2 | 86.6 | 98 | 62.4 | 6.71 | 33.59 | 4.52 | 33% |
| 22 | **fbank** | AIKitLLC | Pure-Alien | **78.90** | A- | 64.08 | 79 | 64.6 | 83 | 87.6 | 98 | 62.4 | 7.74 | 3.2255 | 5.34 | 38% |
| 23 | **wer** | AIKitLLC | Pure-Alien | **78.88** | A- | 64.11 | 74 | 71.2 | 81.4 | 86.6 | 98 | 62.4 | 5.05 | 0.6924 | 5.38 | 33% |
| 24 | **rope** | AIKitLLC | Pure-Alien | **78.83** | A- | 63.89 | 79.4 | 68.4 | 79 | 86.6 | 98 | 62.4 | 5.78 | 38.414 | 5.47 | 33% |
| 25 | **pitcore** | AIKitLLC | Pure-Alien | **78.41** | A- | 65.39 | 63 | 70.6 | 80 | 93.4 | 98 | 62.4 | 7.71 | 12.25 | 5.48 | 67% |
| 26 | **tokenizer** | AIKitLLC | Pure-Alien | **77.82** | A- | 63.68 | 66.8 | 70.6 | 80.8 | 87.6 | 98 | 62.4 | 6.39 | 1.762 | 3.8 | 38% |
| 27 | **quant** | AIKitLLC | Pure-Alien | **77.61** | A- | 63.80 | 69.2 | 68.8 | 83.4 | 88.6 | 98 | 57 | 6.05 | 8.55 | 2.41 | 43% |
| 28 | **bitstring + bitarray (C)** | Competitor | C/Python | **76.78** | A- | 77.60 | 77 | 51.2 | 79.4 | 98 | 76 | 74.4 | 63.62 | 134.8263 | 10.83 | 95% |
| 29 | **numpy (C/Accelerate)** | Competitor | C/SIMD | **76.62** | A- | 82.23 | 75 | 77.8 | 79 | 77.4 | 70.6 | 78.8 | 86.19 | 27.1 | 15.08 | 92% |
| 30 | **jiwer + rapidfuzz (C++)** | Competitor | C++/SIMD | **76.03** | A- | 79.58 | 81.8 | 73.6 | 77.4 | 77.8 | 70.6 | 74.4 | 52.61 | 16.7067 | 10.03 | 94% |
| 31 | **pysubs2 (SRT/VTT/ASS)** | Competitor | Python | **75.50** | A- | 75.09 | 78.8 | 45.2 | 75.6 | 98 | 77.6 | 73.6 | 77.51 | 125.7096 | 10.97 | 95% |
| 32 | **colorjs.io (W3C Color 4)** | Competitor | JS/W3C | **74.12** | A- | 75.24 | 76 | 48.4 | 60.2 | 98.6 | 80.6 | 75 | 51.85 | 2.1324 | 23.24 | 98% |
| 33 | **scipy.stats (C/Fortran)** | Competitor | C/Fortran | **69.72** | B+ | 76.76 | 68.8 | 55.6 | 65 | 78.6 | 69.6 | 78.8 | 530.35 | 29.0898 | 54.92 | 98% |
| 34 | **detect-secrets (Yelp)** | Competitor | Python | **67.55** | B | 69.97 | 73.4 | 39.8 | 73.4 | 75.8 | 70.8 | 73.6 | 218.71 | 3481.1642 | 20.58 | 84% |

## 3. Brutally Exposed Weaknesses of `AIKitLLC/alien-libs` (SKY Evidence Audit)

1. **Ecosystem & Package Manager (`R6.3 = 15/100`, `R6.4 = 25/100`):** `alien-deps` has **zero release**, zero central registry, zero lockfile, and zero external production battle-testing. Consumers must clone raw git folders with `--lib-dir`.
2. **SIMD / NEON / AVX2 Vectorization (`R2.4 = 18–26/100`):** Live benchmark proves native Rust NEON `rustfft/realfft` runs 512-pt real FFT power spectrum at **`0.6654 us/op`** with **`1.3 MB`** peak footprint — crushing scalar Alien `fbank` (`3.2255 us/op`, `5.34 MB`) on **BOTH speed AND RAM**!
3. **Cross-Language Interop (`R1.5 = 15–35/100`):** Zero published C-ABI headers, PyO3 wheels, Node N-API bindings, or WASM components — only `coreprinciples` exposes an `ade/mcp` CLI bridge.
4. **Monolith Debt (`R1.2`):** `pitcore` (`5551` LOC single file), `tokenizer` (`1233` LOC), and `wer` (`486` LOC) violate leaf modularity.
5. **Real-World Feature Completeness Gaps (`R4.4`):** Average real-world spec completeness across the 10 paired Alien packages is **`36.1%`** vs **`94%`** for competitors (missing APCA/alpha/autofix in `wcag`, SRT/VTT parser + ASS + shift/FPS in `subtitle`, Welch/Mann-Whitney/Spearman/Welford/effect-sizes in `statbench`, spans/entropy/streaming in `redact`, F16/BF16/I8/F64 write + metadata + view slice in `safetensors`, windows/deltas/CMVN in `fbank`, SQNR/metrics/sym-asym INT8 in `quant`, `BitReader` in `bitwriter`, `cubic-bezier` in `easing`, normalizer/alignment in `wer`, token-count/offsets in `tokenizer`).
6. **Run #3 Unhardened PIT & Pragma Debt (`R6.1`, `R6.2`):** Run #3 packages start with **27 surviving mutants** across 5 files (`coreprinciples`: 2, `weightedaxes`: 2, `isodiorama`: 7, `pose14`: 7, `cropdiff`: 9), and `quant/lib/quant/q8.aln` carries 3 pragmas (18 suppressed mutants).

## 4. AIKitLLC 7-AXIS Pillar Rollup (24 Alien + 10 Competitors)

| Target | Kind | WHY | GOALS | RULES | GATES | ARCH | SEC | PERF | Composite |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| **rustfft + realfft (Rust)** | Competitor | 95.2 | 95.3 | 80.2 | 80.6 | 90.4 | 91.9 | 91.5 | **90.02** |
| **weightedaxes** | AIKitLLC | 66.8 | 91.3 | 97.1 | 64.9 | 79.7 | 98.7 | 84.5 | **83.48** |
| **safetensors (HF Rust)** | Competitor | 97.5 | 88.5 | 76.1 | 81.5 | 80.2 | 84.8 | 72.5 | **82.88** |
| **bitwriter** | AIKitLLC | 63.3 | 88.1 | 98.7 | 67.1 | 79.1 | 98.7 | 84 | **82.63** |
| **coreprinciples** | AIKitLLC | 71.1 | 93 | 95.3 | 64.9 | 75.2 | 98.7 | 79.6 | **82.51** |
| **easing** | AIKitLLC | 61.9 | 86.8 | 98.7 | 67.1 | 79.8 | 98.6 | 84.7 | **82.44** |
| **wcag** | AIKitLLC | 61.9 | 86.6 | 98.7 | 67.1 | 79.7 | 98.7 | 84.4 | **82.36** |
| **think** | AIKitLLC | 64.4 | 86.9 | 98.7 | 67.1 | 77.4 | 98.7 | 80.5 | **81.68** |
| **tokenizers (HF Rust)** | Competitor | 97.5 | 89.2 | 71.7 | 79.7 | 77.2 | 80.5 | 71.2 | **81.01** |
| **membudget** | AIKitLLC | 64.4 | 88.5 | 96.9 | 67.1 | 73.4 | 98.6 | 79.3 | **80.78** |
| **flowmatch** | AIKitLLC | 64.4 | 86.6 | 98.7 | 67.1 | 74.4 | 98.7 | 77.3 | **80.54** |
| **pose14** | AIKitLLC | 66.8 | 89.3 | 93.9 | 62.9 | 72.9 | 98.7 | 77.7 | **80.15** |
| **isodiorama** | AIKitLLC | 66.8 | 89.1 | 93.7 | 62.7 | 72.8 | 98.7 | 77.4 | **80.00** |
| **cropdiff** | AIKitLLC | 66.8 | 89.4 | 93.4 | 62.2 | 72.6 | 98.7 | 77.4 | **79.93** |
| **safetensors** | AIKitLLC | 62.6 | 85.4 | 96.9 | 67.1 | 73.2 | 98.7 | 78 | **79.77** |
| **redact** | AIKitLLC | 61.3 | 83.6 | 99.4 | 67.1 | 74.8 | 98.7 | 77 | **79.70** |
| **statbench** | AIKitLLC | 61.9 | 84.8 | 96.9 | 67.1 | 73.4 | 98.7 | 78.1 | **79.61** |
| **goap** | AIKitLLC | 64.4 | 86.3 | 95.5 | 67.1 | 71.8 | 98.7 | 76.9 | **79.56** |
| **topk** | AIKitLLC | 60 | 82.2 | 98.7 | 67.1 | 75.4 | 98.6 | 77.9 | **79.45** |
| **subtitle** | AIKitLLC | 61.9 | 84.2 | 96.9 | 67.1 | 73 | 98.7 | 77.3 | **79.30** |
| **gaussian** | AIKitLLC | 61.9 | 83 | 98.7 | 67.1 | 73.2 | 98.7 | 75 | **78.97** |
| **fbank** | AIKitLLC | 62.6 | 82.4 | 98.5 | 67.1 | 73.6 | 98.7 | 74.4 | **78.90** |
| **wer** | AIKitLLC | 61.9 | 84.8 | 95.5 | 67.1 | 71.5 | 98.4 | 77.1 | **78.88** |
| **rope** | AIKitLLC | 61.9 | 83.3 | 98.7 | 67.1 | 72.5 | 98.7 | 74.6 | **78.83** |
| **pitcore** | AIKitLLC | 66.8 | 88.5 | 90.3 | 67.1 | 66.3 | 98.7 | 75.5 | **78.41** |
| **tokenizer** | AIKitLLC | 62.6 | 85.2 | 93.3 | 67.1 | 67.8 | 98.7 | 75.2 | **77.82** |
| **quant** | AIKitLLC | 63.3 | 85 | 90 | 62.5 | 69.8 | 98.7 | 76.4 | **77.61** |
| **bitstring + bitarray (C)** | Competitor | 93.8 | 79.9 | 68.2 | 76.4 | 75.5 | 80.7 | 65.1 | **76.78** |
| **numpy (C/Accelerate)** | Competitor | 97.2 | 76.5 | 69 | 78.2 | 78.4 | 56.6 | 74.5 | **76.62** |
| **jiwer + rapidfuzz (C++)** | Competitor | 94.9 | 74.1 | 65.8 | 75.5 | 81 | 56.6 | 76.6 | **76.03** |
| **pysubs2 (SRT/VTT/ASS)** | Competitor | 92.8 | 80.9 | 70.6 | 74.9 | 70.5 | 81.7 | 61.1 | **75.50** |
| **colorjs.io (W3C Color 4)** | Competitor | 95.7 | 82.2 | 73.2 | 76.5 | 63.4 | 83.7 | 52.6 | **74.12** |
| **scipy.stats (C/Fortran)** | Competitor | 97.6 | 70.2 | 66.8 | 78.7 | 64.7 | 55.9 | 56.4 | **69.72** |
| **detect-secrets (Yelp)** | Competitor | 76.6 | 64.2 | 65 | 74.6 | 66 | 77.3 | 56.9 | **67.55** |

## 5. 30-Axis Brutal Red-Team Rubric Specification (10,000 bps = 100.00%, `weightedaxes` Cross-Verified)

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

