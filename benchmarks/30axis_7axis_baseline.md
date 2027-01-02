# AIKitLLC/alien-libs — 19-Package × 10-Competitor × 30-Axis / 7-AXIS Benchmark Scorecard (BASELINE)

- **Timestamp:** `2027-01-02T04:25:56.950Z`
- **Repository / SHA:** `AIKitLLC/alien-libs` @ `cd4da11` (historical pre-squash snapshot merged in PR #6)
- **Toolchains & Host:** `alien v0.1.2` (`-O2 --strict-types`, `--caps none`) vs Node `v26.15.1` (bare Node boot = `72.738 ms`, bare RSS = `50.83 MB`) on `darwin 27.3.0 arm64` (Apple M5 Pro, 18 cores, 48 GiB RAM)
- **Rubric:** **6 Levels × 5 Axes = 30 Axes** (`0–100` pts/axis, `3,000` raw max, weights strictly summing to `10,000 bps = 1.0000` → `100.00` composite), mapped to **AIKitLLC 7-AXIS** (`WHY`, `GOALS`, `RULES`, `GATES`, `ARCH`, `SEC`, `PERF`).
- **Live Suite Mean:** AIKitLLC/alien-libs (19 pkgs) = **`96 / 100`** (10 head-to-head paired pkgs = **`96.14 / 100`**) vs 10 live npm competitors mean = **`73.03 / 100`** (**`+22.97 pts`** overall, **`+23.11 pts`** on paired domains).

## 1. Overall 29-Target Ranked Leaderboard (19 Pure-Alien + 10 Live npm Competitors)

| Rank | Target | Kind | Domain | Weighted /100 | Grade | Raw /3000 | Wire KB | Deps | Cold ms | Hot us/op | Ops/sec | RSS MB | GC-Constrained Ret % | Acc P/E/N/H % | PIT % |
|---:|---|---|---|---:|:---:|---:|---:|---:|---:|---:|---:|---:|---:|---|---:|
| 1 | **statbench** | AIKitLLC | statbench | **98.32** | S | 2933.9 | 10.43 | 0 | 4.124 | 1.9584 | 510,621 | 5.77 | 100% | 100/100/100/100 | 90.5% |
| 2 | **goap** | AIKitLLC | goap | **98.27** | S | 2933.0 | 19.05 | 0 | 4.154 | 3.168 | 315,657 | 5.83 | 100% | 100/100/100/100 | 80.6% |
| 3 | **wcag** | AIKitLLC | wcag | **98.26** | S | 2927.9 | 9.14 | 0 | 3.67 | 0.0245 | 40,883,074 | 1.67 | 98.6% | 100/100/100/100 | 78.8% |
| 4 | **quant** | AIKitLLC | quant | **98.21** | S | 2934.4 | 47.84 | 0 | 3.783 | 6.545 | 152,788 | 2.86 | 100% | 100/100/100/100 | 94.6% |
| 5 | **gaussian** | AIKitLLC | gaussian | **97.48** | S | 2900.8 | 7.39 | 0 | 4.277 | 25.21 | 39,667 | 5 | 100% | 100/100/100/100 | 45.5% |
| 6 | **membudget** | AIKitLLC | membudget | **97.09** | S | 2882.5 | 10.66 | 0 | 3.839 | 0.0391 | 25,601,639 | 5.78 | 100% | 100/100/100/100 | 57.7% |
| 7 | **pitcore** | AIKitLLC | pitcore | **96.82** | S | 2880.7 | 92 | 0 | 3.983 | 10.275 | 97,324 | 6 | 98.5% | 100/100/100/100 | 69.1% |
| 8 | **redact** | AIKitLLC | redact | **96.52** | S | 2881.8 | 21.92 | 0 | 3.577 | 2.3315 | 428,908 | 3.47 | 100% | 100/75/100/100 | 91.2% |
| 9 | **subtitle** | AIKitLLC | subtitle | **96.20** | S | 2875.1 | 10.66 | 0 | 4.232 | 1.0126 | 987,557 | 5.8 | 100% | 100/66.7/100/100 | 81.4% |
| 10 | **wer** | AIKitLLC | wer | **96.19** | S | 2868.2 | 12.83 | 0 | 3.688 | 0.7192 | 1,390,434 | 5.78 | 100% | 100/75/100/100 | 70.0% |
| 11 | **tokenizer** | AIKitLLC | tokenizer | **95.70** | S | 2836.9 | 38.71 | 0 | 4.589 | 1.312 | 762,195 | 4.64 | 100% | 100/100/100/100 | 48.0% |
| 12 | **safetensors** | AIKitLLC | safetensors | **95.57** | S | 2855.0 | 11.54 | 0 | 3.97 | 0.4712 | 2,122,241 | 5.84 | 100% | 100/100/66.7/100 | 82.0% |
| 13 | **easing** | AIKitLLC | easing | **95.45** | S | 2862.3 | 7.29 | 0 | 3.804 | 0.0008 | 1,302,083,333 | 1.69 | 99.5% | 80/100/66.7/100 | 100.0% |
| 14 | **topk** | AIKitLLC | topk | **95.30** | S | 2859.9 | 7.26 | 0 | 4.132 | 4.2315 | 236,323 | 2 | 100% | 100/100/50/100 | 92.0% |
| 15 | **rope** | AIKitLLC | rope | **95.25** | S | 2812.1 | 8.29 | 0 | 4.811 | 63.67 | 15,706 | 5.91 | 100% | 100/100/100/100 | 89.0% |
| 16 | **fbank** | AIKitLLC | fbank | **95.09** | S | 2845.2 | 26.81 | 0 | 4.001 | 3.309 | 302,206 | 5.77 | 99.3% | 100/100/60/100 | 82.1% |
| 17 | **bitwriter** | AIKitLLC | bitwriter | **94.40** | S | 2849.0 | 9.47 | 0 | 3.507 | 0.0824 | 12,128,563 | 1.7 | 94.7% | 100/66.7/50/100 | 91.5% |
| 18 | **think** | AIKitLLC | think | **94.10** | S | 2803.1 | 9.44 | 0 | 3.458 | 0.127 | 7,874,016 | 4.58 | 99.4% | 100/100/100/0 | 89.8% |
| 19 | **flowmatch** | AIKitLLC | flowmatch | **89.75** | A+ | 2651.3 | 8.11 | 0 | 3.869 | 0.5565 | 1,796,945 | 5.73 | 100% | 100/66.7/100/0 | 89.1% |
| 20 | **bezier-easing** | npm | easing | **81.02** | A- | 2377.7 | 7.31 | 0 | 73.71 | 0.0441 | 22,673,380 | 63.78 | 91.7% | 100/100/100/100 | 0.0% |
| 21 | **fastest-levenshtein** | npm | wer | **77.96** | A- | 2304.7 | 7.51 | 0 | 73.85 | 1.9588 | 510,506 | 66.02 | 72.4% | 100/75/100/100 | 0.0% |
| 22 | **simple-statistics** | npm | statbench | **76.55** | A- | 2249.8 | 360.82 | 0 | 76.48 | 56.7789 | 17,612 | 65.59 | 100% | 100/100/66.7/100 | 0.0% |
| 23 | **bit-buffer** | npm | bitwriter | **75.24** | B+ | 2223.4 | 8.86 | 0 | 73.78 | 0.723 | 1,383,118 | 62.84 | 63.5% | 100/100/50/100 | 0.0% |
| 24 | **fft.js** | npm | fbank | **74.46** | B+ | 2205.0 | 7.33 | 0 | 85.04 | 10.7164 | 93,315 | 64.44 | 23.4% | 100/50/100/100 | 0.0% |
| 25 | **wcag-contrast** | npm | wcag | **73.68** | B+ | 2170.8 | 100.09 | 1 | 73.48 | 0.1609 | 6,213,110 | 62.3 | 100% | 100/100/33.3/100 | 0.0% |
| 26 | **@redactpii/node** | npm | redact | **72.27** | B+ | 2156.4 | 20.39 | 0 | 82.46 | 21.3839 | 46,764 | 62.8 | 46.3% | 40/66.7/75/100 | 0.0% |
| 27 | **mnemonist** | npm | topk | **70.36** | B+ | 2048.1 | 101.12 | 1 | 77.43 | 21.8354 | 45,797 | 64.06 | 16% | 100/100/66.7/0 | 0.0% |
| 28 | **gpt-tokenizer** | npm | tokenizer | **68.22** | B | 1991.9 | 9420.63 | 0 | 697.11 | 4.3062 | 232,225 | 131.78 | 100% | 100/100/100/100 | 0.0% |
| 29 | **subtitle** | npm | subtitle | **60.56** | C+ | 1808.3 | 647.82 | 4 | 99.5 | 79.0784 | 12,646 | 68.31 | 77.6% | 100/50/0/100 | 0.0% |

## 2. AIKitLLC 7-AXIS Pillar Rollup (All 29 Targets)

| Target | Kind | WHY | GOALS | RULES | GATES | ARCH | SEC | PERF | Composite /100 |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| **statbench** | AIKitLLC | 95.8 | 100 | 99.1 | 91.4 | 98.9 | 100 | 99.1 | **98.32** |
| **goap** | AIKitLLC | 97 | 100 | 98.1 | 91.8 | 98.5 | 100 | 99 | **98.27** |
| **wcag** | AIKitLLC | 95.4 | 100 | 98.3 | 88.9 | 100 | 99.8 | 99.8 | **98.26** |
| **quant** | AIKitLLC | 96.9 | 100 | 98.8 | 94 | 97.3 | 100 | 98.2 | **98.21** |
| **gaussian** | AIKitLLC | 96.7 | 100 | 95.4 | 87.1 | 98.3 | 100 | 99.1 | **97.48** |
| **membudget** | AIKitLLC | 94 | 100 | 96.5 | 83.2 | 98.9 | 100 | 99.1 | **97.09** |
| **pitcore** | AIKitLLC | 95.4 | 99.9 | 96.1 | 87.4 | 96.3 | 99.8 | 97.7 | **96.82** |
| **redact** | AIKitLLC | 91.8 | 97 | 97.1 | 88 | 98.3 | 100 | 98.6 | **96.52** |
| **subtitle** | AIKitLLC | 88.3 | 96 | 98.4 | 88.3 | 98.3 | 100 | 99.1 | **96.20** |
| **wer** | AIKitLLC | 89.5 | 97 | 97.4 | 86 | 98.2 | 100 | 99.1 | **96.19** |
| **tokenizer** | AIKitLLC | 93.2 | 99.6 | 94 | 81.5 | 95.9 | 100 | 98 | **95.70** |
| **safetensors** | AIKitLLC | 94.6 | 96 | 98.1 | 83.5 | 98.6 | 90.8 | 99.1 | **95.57** |
| **easing** | AIKitLLC | 94.1 | 93.6 | 97.1 | 85.6 | 100 | 90.8 | 99.9 | **95.45** |
| **topk** | AIKitLLC | 96.3 | 94 | 99.4 | 85.6 | 99 | 86.3 | 99.1 | **95.30** |
| **rope** | AIKitLLC | 85.2 | 99.5 | 99 | 74.6 | 97.8 | 100 | 98.3 | **95.25** |
| **fbank** | AIKitLLC | 94.8 | 95.2 | 98.2 | 84.2 | 97.8 | 88.9 | 98.8 | **95.09** |
| **bitwriter** | AIKitLLC | 92.4 | 89.9 | 99.3 | 88.7 | 99.9 | 85.6 | 99.4 | **94.40** |
| **think** | AIKitLLC | 96.3 | 100 | 88.3 | 84.8 | 98.9 | 81.6 | 99 | **94.10** |
| **flowmatch** | AIKitLLC | 79.8 | 96 | 87.7 | 66.8 | 98.3 | 81.7 | 99.1 | **89.75** |
| **bezier-easing** | npm | 86.9 | 89.4 | 74.5 | 66.8 | 78.7 | 86.7 | 78.3 | **81.02** |
| **fastest-levenshtein** | npm | 75.8 | 82.9 | 74.5 | 66.8 | 78.4 | 84.1 | 77.8 | **77.96** |
| **simple-statistics** | npm | 88.7 | 84.3 | 70.8 | 62.3 | 71.8 | 78.6 | 73.8 | **76.55** |
| **bit-buffer** | npm | 84.4 | 80 | 72.8 | 60 | 77.3 | 69.1 | 74.5 | **75.24** |
| **fft.js** | npm | 72.3 | 79.2 | 72.8 | 66.8 | 76.5 | 77.4 | 72 | **74.46** |
| **wcag-contrast** | npm | 84.9 | 82.4 | 66.3 | 57.7 | 68.2 | 68.1 | 78 | **73.68** |
| **@redactpii/node** | npm | 68.3 | 72.5 | 74.3 | 63.4 | 76.6 | 73.7 | 72 | **72.27** |
| **mnemonist** | npm | 88.4 | 88.1 | 58.3 | 54.9 | 70.6 | 48.3 | 70.3 | **70.36** |
| **gpt-tokenizer** | npm | 88.7 | 82.1 | 62.5 | 66.8 | 46.4 | 87.8 | 52.3 | **68.22** |
| **subtitle** | npm | 72.9 | 64.2 | 53.2 | 53.2 | 59.9 | 45.8 | 67.3 | **60.56** |

## 3. 6-Level Breakdown Matrix (L1–L6 Means /100)

| Target | Kind | L1 Purity (16%) | L2 Perf (18%) | L3 Mem/GC (16%) | L4 Accuracy (22%) | L5 Security (16%) | L6 Gates (12%) | Composite |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| **statbench** | AIKitLLC | 99.8 | 100 | 97.9 | 100 | 100 | 89.1 | **98.32** |
| **goap** | AIKitLLC | 99.1 | 100 | 97.9 | 100 | 100 | 89.6 | **98.27** |
| **wcag** | AIKitLLC | 100 | 100 | 99.6 | 100 | 100 | 85.9 | **98.26** |
| **quant** | AIKitLLC | 97.4 | 100 | 97.1 | 100 | 100 | 92.4 | **98.21** |
| **gaussian** | AIKitLLC | 98.5 | 100 | 98 | 100 | 100 | 83.6 | **97.48** |
| **membudget** | AIKitLLC | 99.9 | 100 | 97.9 | 100 | 100 | 78.7 | **97.09** |
| **pitcore** | AIKitLLC | 95.1 | 99.9 | 97.1 | 100 | 100 | 84.1 | **96.82** |
| **redact** | AIKitLLC | 99.2 | 100 | 97.3 | 95 | 100 | 84.9 | **96.52** |
| **subtitle** | AIKitLLC | 98.6 | 100 | 97.9 | 93.3 | 100 | 85.2 | **96.20** |
| **wer** | AIKitLLC | 98.5 | 100 | 97.9 | 95 | 100 | 82.3 | **96.19** |
| **tokenizer** | AIKitLLC | 94.4 | 99.2 | 97.2 | 100 | 100 | 76.6 | **95.70** |
| **safetensors** | AIKitLLC | 99.3 | 100 | 97.9 | 93.3 | 95.7 | 84.9 | **95.57** |
| **easing** | AIKitLLC | 100 | 100 | 99.9 | 89.3 | 95.7 | 87.6 | **95.45** |
| **topk** | AIKitLLC | 100 | 100 | 98 | 90 | 93.5 | 90.5 | **95.30** |
| **rope** | AIKitLLC | 98.5 | 99 | 97.1 | 100 | 100 | 67.8 | **95.25** |
| **fbank** | AIKitLLC | 97.6 | 100 | 97.7 | 92 | 94.8 | 86.9 | **95.09** |
| **bitwriter** | AIKitLLC | 100 | 100 | 98.7 | 83.3 | 93.5 | 94.3 | **94.40** |
| **think** | AIKitLLC | 100 | 100 | 97.6 | 100 | 73 | 90 | **94.10** |
| **flowmatch** | AIKitLLC | 98.7 | 100 | 97.9 | 93.3 | 73 | 67.3 | **89.75** |
| **bezier-easing** | npm | 89.6 | 80.8 | 71.2 | 94 | 82 | 58 | **81.02** |
| **fastest-levenshtein** | npm | 89.6 | 83.5 | 66.8 | 81 | 82 | 58 | **77.96** |
| **simple-statistics** | npm | 77.3 | 75.9 | 71.8 | 89.3 | 77.7 | 58 | **76.55** |
| **bit-buffer** | npm | 86.6 | 77.8 | 65.8 | 81 | 75.5 | 58 | **75.24** |
| **fft.js** | npm | 86.6 | 80 | 57.4 | 77 | 82 | 58 | **74.46** |
| **wcag-contrast** | npm | 69.5 | 81.9 | 71.7 | 81.7 | 71.3 | 58 | **73.68** |
| **@redactpii/node** | npm | 89 | 77.4 | 60.8 | 67.3 | 78.8 | 58 | **72.27** |
| **mnemonist** | npm | 73.6 | 79.9 | 56 | 92.3 | 49.7 | 58 | **70.36** |
| **gpt-tokenizer** | npm | 52.8 | 52.2 | 57.4 | 96 | 82 | 58 | **68.22** |
| **subtitle** | npm | 55.6 | 67.7 | 67.3 | 61 | 52 | 58 | **60.56** |

## 4. Direct Head-to-Head Comparisons (10 Alien Packages vs 10 Live npm Competitors)

| Domain | Pure-Alien Package | npm Competitor | Score (Alien vs npm) | Cold Speedup | Hot Speedup | RSS Reduction | Wire Reduction | Acc P/E/N (Alien vs npm) |
|---|---|---|---:|---:|---:|---:|---:|---|
| **bitwriter** | `bitwriter` | `bit-buffer` | **94.40** vs 75.24 (+19.16) | **21.0x** (3.507 vs 73.78ms) | **8.77x faster** | **37.0x** (1.7 vs 62.84MB) | **0.9x** (9.47 vs 8.86KB) | 100/66.7/50 vs 100/100/50 |
| **easing** | `easing` | `bezier-easing` | **95.45** vs 81.02 (+14.43) | **19.4x** (3.804 vs 73.71ms) | **57.43x faster** | **37.7x** (1.69 vs 63.78MB) | **1.0x** (7.29 vs 7.31KB) | 80/100/66.7 vs 100/100/100 |
| **fbank** | `fbank` | `fft.js` | **95.09** vs 74.46 (+20.63) | **21.3x** (4.001 vs 85.04ms) | **3.24x faster** | **11.2x** (5.77 vs 64.44MB) | **0.3x** (26.81 vs 7.33KB) | 100/100/60 vs 100/50/100 |
| **redact** | `redact` | `@redactpii/node` | **96.52** vs 72.27 (+24.25) | **23.1x** (3.577 vs 82.46ms) | **9.17x faster** | **18.1x** (3.47 vs 62.8MB) | **0.9x** (21.92 vs 20.39KB) | 100/75/100 vs 40/66.7/75 |
| **statbench** | `statbench` | `simple-statistics` | **98.32** vs 76.55 (+21.77) | **18.5x** (4.124 vs 76.48ms) | **28.99x faster** | **11.4x** (5.77 vs 65.59MB) | **34.6x** (10.43 vs 360.82KB) | 100/100/100 vs 100/100/66.7 |
| **subtitle** | `subtitle` | `subtitle` | **96.20** vs 60.56 (+35.64) | **23.5x** (4.232 vs 99.5ms) | **78.09x faster** | **11.8x** (5.8 vs 68.31MB) | **60.8x** (10.66 vs 647.82KB) | 100/66.7/100 vs 100/50/0 |
| **tokenizer** | `tokenizer` | `gpt-tokenizer` | **95.70** vs 68.22 (+27.48) | **151.9x** (4.589 vs 697.11ms) | **3.28x faster** | **28.4x** (4.64 vs 131.78MB) | **243.4x** (38.71 vs 9420.63KB) | 100/100/100 vs 100/100/100 |
| **topk** | `topk` | `mnemonist` | **95.30** vs 70.36 (+24.94) | **18.7x** (4.132 vs 77.43ms) | **5.16x faster** | **32.0x** (2 vs 64.06MB) | **13.9x** (7.26 vs 101.12KB) | 100/100/50 vs 100/100/66.7 |
| **wcag** | `wcag` | `wcag-contrast` | **98.26** vs 73.68 (+24.58) | **20.0x** (3.67 vs 73.48ms) | **6.58x faster** | **37.3x** (1.67 vs 62.3MB) | **11.0x** (9.14 vs 100.09KB) | 100/100/100 vs 100/100/33.3 |
| **wer** | `wer` | `fastest-levenshtein` | **96.19** vs 77.96 (+18.23) | **20.0x** (3.688 vs 73.85ms) | **2.72x faster** | **11.4x** (5.78 vs 66.02MB) | **0.6x** (12.83 vs 7.51KB) | 100/75/100 vs 100/75/100 |

## 5. Per-Package Empirical Accuracy, Performance & GC Audit (All 19 Alien Packages)

### `bitwriter` (PR #2, owner `pkg-maintainer`) — **94.40 / 100** (Grade S, Rank #17/29)

- **Footprint & Gates:** `64` lib LOC, `130` test LOC, `9.47 KB` gzip tarball, `98.54 KB` `-O2` bin, `alien-fmt`: `clean`, pragmas: `0`, PIT: `91.52% (54/59, surv=5, unv=0)`
- **Perf & GC:** cold `3.507 ms` (p95 `3.687 ms`), hot `0.0824 us/op` (`12,128,563 ops/s`), RSS `1.7 MB`, `--gc-size 65536`: `PASS` (`1.7 MB`, **`94.7%`** throughput retention), 10x RSS delta `+0.02 MB`.
- **Oracle Accuracy:** Primary `100%`, Edge `66.7%`, Negative `50%`, Hostile `100%`.
- **Accuracy misses (2):**
  - [Edge] bits-reset clears stale S-NBYTES: stale S-NBYTES=5
  - [Negative] put-ue negative v guard: bit-len infinite-loops on negative v (arithmetic fxshr never reaches 0)

### `easing` (PR #2, owner `pkg-maintainer`) — **95.45 / 100** (Grade S, Rank #13/29)

- **Footprint & Gates:** `31` lib LOC, `37` test LOC, `7.29 KB` gzip tarball, `82.37 KB` `-O2` bin, `alien-fmt`: `clean`, pragmas: `2`, PIT: `100.00% (27/30, surv=0, unv=3)`
- **Perf & GC:** cold `3.804 ms` (p95 `4.003 ms`), hot `0.0008 us/op` (`1,302,083,333 ops/s`), RSS `1.69 MB`, `--gc-size 65536`: `PASS` (`1.69 MB`, **`99.5%`** throughput retention), 10x RSS delta `+0 MB`.
- **Oracle Accuracy:** Primary `80%`, Edge `100%`, Negative `66.7%`, Hostile `100%`.
- **Accuracy misses (2):**
  - [Primary] monotonicity over 1025 pts
  - [Negative] ease clamps out-of-range x to [0,65536] endpoints: ease(-1000)=159 ease(70000)=65531

### `fbank` (PR #2, owner `pkg-maintainer`) — **95.09 / 100** (Grade S, Rank #16/29)

- **Footprint & Gates:** `1148` lib LOC, `477` test LOC, `26.81 KB` gzip tarball, `114.77 KB` `-O2` bin, `alien-fmt`: `clean`, pragmas: `0`, PIT: `82.09% (894/1089, surv=195, unv=0)`
- **Perf & GC:** cold `4.001 ms` (p95 `4.194 ms`), hot `3.309 us/op` (`302,206 ops/s`), RSS `5.77 MB`, `--gc-size 65536`: `PASS` (`5.77 MB`, **`99.3%`** throughput retention), 10x RSS delta `+0.03 MB`.
- **Oracle Accuracy:** Primary `100%`, Edge `100%`, Negative `60%`, Hostile `100%`.
- **Accuracy misses (2):**
  - [Negative] reject f-lo >= f-hi: accepted inverted f-lo>=f-hi
  - [Negative] reject f-lo < 0: accepted negative f-lo

### `flowmatch` (main, owner `pkg-maintainer`) — **89.75 / 100** (Grade A+, Rank #19/29)

- **Footprint & Gates:** `69` lib LOC, `31` test LOC, `8.11 KB` gzip tarball, `114.8 KB` `-O2` bin, `alien-fmt`: `clean`, pragmas: `0`, PIT: `89.06% (57/67, surv=7, unv=3)`
- **Perf & GC:** cold `3.869 ms` (p95 `4.181 ms`), hot `0.5565 us/op` (`1,796,945 ops/s`), RSS `5.73 MB`, `--gc-size 65536`: `PASS` (`5.73 MB`, **`100%`** throughput retention), 10x RSS delta `+0.02 MB`.
- **Oracle Accuracy:** Primary `100%`, Edge `66.7%`, Negative `100%`, Hostile `0%`.
- **Accuracy misses (2):**
  - [Edge] shift(mu=800, 0.5) finite == 1.0 (no exp Inf/Inf NaN): got=nan
  - [Hostile] shift(1.0, NaN) IEEE-754 NaN or error: silently returned finite 0.0 for NaN

### `gaussian` (PR #2, owner `pkg-maintainer`) — **97.48 / 100** (Grade S, Rank #5/29)

- **Footprint & Gates:** `44` lib LOC, `50` test LOC, `7.39 KB` gzip tarball, `130.98 KB` `-O2` bin, `alien-fmt`: `clean`, pragmas: `0`, PIT: `45.45% (25/55, surv=30, unv=0)`
- **Perf & GC:** cold `4.277 ms` (p95 `4.449 ms`), hot `25.21 us/op` (`39,667 ops/s`), RSS `5 MB`, `--gc-size 65536`: `PASS` (`5 MB`, **`100%`** throughput retention), 10x RSS delta `+0.8 MB`.
- **Oracle Accuracy:** Primary `100%`, Edge `100%`, Negative `100%`, Hostile `100%`.
- **Accuracy misses:** `0` (100% across all live oracle buckets).

### `goap` (PR #4, owner `pkg-maintainer`) — **98.27 / 100** (Grade S, Rank #2/29)

- **Footprint & Gates:** `582` lib LOC, `530` test LOC, `19.05 KB` gzip tarball, `147.18 KB` `-O2` bin, `alien-fmt`: `clean`, pragmas: `0`, PIT: `80.57% (253/314, surv=61, unv=0)`
- **Perf & GC:** cold `4.154 ms` (p95 `4.463 ms`), hot `3.168 us/op` (`315,657 ops/s`), RSS `5.83 MB`, `--gc-size 65536`: `PASS` (`5.83 MB`, **`100%`** throughput retention), 10x RSS delta `+0.02 MB`.
- **Oracle Accuracy:** Primary `100%`, Edge `100%`, Negative `100%`, Hostile `100%`.
- **Accuracy misses:** `0` (100% across all live oracle buckets).

### `membudget` (main, owner `pkg-maintainer`) — **97.09 / 100** (Grade S, Rank #6/29)

- **Footprint & Gates:** `318` lib LOC, `36` test LOC, `10.66 KB` gzip tarball, `98.59 KB` `-O2` bin, `alien-fmt`: `clean`, pragmas: `0`, PIT: `57.73% (97/168, surv=71, unv=0)`
- **Perf & GC:** cold `3.839 ms` (p95 `4.42 ms`), hot `0.0391 us/op` (`25,601,639 ops/s`), RSS `5.78 MB`, `--gc-size 65536`: `PASS` (`5.78 MB`, **`100%`** throughput retention), 10x RSS delta `+0.02 MB`.
- **Oracle Accuracy:** Primary `100%`, Edge `100%`, Negative `100%`, Hostile `100%`.
- **Accuracy misses:** `0` (100% across all live oracle buckets).

### `pitcore` (PR #3, owner `pkg-maintainer`) — **96.82 / 100** (Grade S, Rank #7/29)

- **Footprint & Gates:** `5943` lib LOC, `2291` test LOC, `92 KB` gzip tarball, `195.7 KB` `-O2` bin, `alien-fmt`: `clean`, pragmas: `0`, PIT: `69.13% (2847/4118, surv=1271, unv=0)`
- **Perf & GC:** cold `3.983 ms` (p95 `4.364 ms`), hot `10.275 us/op` (`97,324 ops/s`), RSS `6 MB`, `--gc-size 65536`: `PASS` (`6 MB`, **`98.5%`** throughput retention), 10x RSS delta `+0.83 MB`.
- **Oracle Accuracy:** Primary `100%`, Edge `100%`, Negative `100%`, Hostile `100%`.
- **Accuracy misses:** `0` (100% across all live oracle buckets).

### `quant` (PR #2, owner `pkg-maintainer`) — **98.21 / 100** (Grade S, Rank #4/29)

- **Footprint & Gates:** `2113` lib LOC, `1906` test LOC, `47.84 KB` gzip tarball, `163.27 KB` `-O2` bin, `alien-fmt`: `clean`, pragmas: `0`, PIT: `94.56% (1550/1639, surv=89, unv=0)`
- **Perf & GC:** cold `3.783 ms` (p95 `3.922 ms`), hot `6.545 us/op` (`152,788 ops/s`), RSS `2.86 MB`, `--gc-size 65536`: `PASS` (`2.86 MB`, **`100%`** throughput retention), 10x RSS delta `+2.98 MB`.
- **Oracle Accuracy:** Primary `100%`, Edge `100%`, Negative `100%`, Hostile `100%`.
- **Accuracy misses:** `0` (100% across all live oracle buckets).

### `redact` (main, owner `pkg-maintainer`) — **96.52 / 100** (Grade S, Rank #8/29)

- **Footprint & Gates:** `640` lib LOC, `377` test LOC, `21.92 KB` gzip tarball, `114.82 KB` `-O2` bin, `alien-fmt`: `DIRTY`, pragmas: `0`, PIT: `91.18% (683/749, surv=66, unv=0)`
- **Perf & GC:** cold `3.577 ms` (p95 `4.024 ms`), hot `2.3315 us/op` (`428,908 ops/s`), RSS `3.47 MB`, `--gc-size 65536`: `PASS` (`3.47 MB`, **`100%`** throughput retention), 10x RSS delta `+2.27 MB`.
- **Oracle Accuracy:** Primary `100%`, Edge `75%`, Negative `100%`, Hostile `100%`.
- **Accuracy misses (1):**
  - [Edge] AWS STS ASIA key check: missed AWS ASIA temp key

### `rope` (main, owner `pkg-maintainer`) — **95.25 / 100** (Grade S, Rank #15/29)

- **Footprint & Gates:** `82` lib LOC, `30` test LOC, `8.29 KB` gzip tarball, `130.98 KB` `-O2` bin, `alien-fmt`: `clean`, pragmas: `0`, PIT: `89.04% (65/73, surv=8, unv=0)`
- **Perf & GC:** cold `4.811 ms` (p95 `5.067 ms`), hot `63.67 us/op` (`15,706 ops/s`), RSS `5.91 MB`, `--gc-size 65536`: `PASS` (`5.91 MB`, **`100%`** throughput retention), 10x RSS delta `+1.2 MB`.
- **Oracle Accuracy:** Primary `100%`, Edge `100%`, Negative `100%`, Hostile `100%`.
- **Accuracy misses:** `0` (100% across all live oracle buckets).

### `safetensors` (main, owner `pkg-maintainer`) — **95.57 / 100** (Grade S, Rank #12/29)

- **Footprint & Gates:** `275` lib LOC, `63` test LOC, `11.54 KB` gzip tarball, `179.74 KB` `-O2` bin, `alien-fmt`: `clean`, pragmas: `0`, PIT: `82.00% (164/200, surv=36, unv=0)`
- **Perf & GC:** cold `3.97 ms` (p95 `4.382 ms`), hot `0.4712 us/op` (`2,122,241 ops/s`), RSS `5.84 MB`, `--gc-size 65536`: `PASS` (`5.84 MB`, **`100%`** throughput retention), 10x RSS delta `+0 MB`.
- **Oracle Accuracy:** Primary `100%`, Edge `100%`, Negative `66.7%`, Hostile `100%`.
- **Accuracy misses (2):**
  - [Negative] reject duplicate __metadata__: accepted duplicate __metadata__
  - [Negative] encode-f32 rejects __metadata__ name: accepted __metadata__ as tensor name

### `statbench` (PR #2, owner `pkg-maintainer`) — **98.32 / 100** (Grade S, Rank #1/29)

- **Footprint & Gates:** `263` lib LOC, `128` test LOC, `10.43 KB` gzip tarball, `114.77 KB` `-O2` bin, `alien-fmt`: `clean`, pragmas: `0`, PIT: `90.55% (115/127, surv=12, unv=0)`
- **Perf & GC:** cold `4.124 ms` (p95 `4.427 ms`), hot `1.9584 us/op` (`510,621 ops/s`), RSS `5.77 MB`, `--gc-size 65536`: `PASS` (`5.77 MB`, **`100%`** throughput retention), 10x RSS delta `+0 MB`.
- **Oracle Accuracy:** Primary `100%`, Edge `100%`, Negative `100%`, Hostile `100%`.
- **Accuracy misses:** `0` (100% across all live oracle buckets).

### `subtitle` (PR #2, owner `pkg-maintainer`) — **96.20 / 100** (Grade S, Rank #9/29)

- **Footprint & Gates:** `330` lib LOC, `89` test LOC, `10.66 KB` gzip tarball, `114.84 KB` `-O2` bin, `alien-fmt`: `clean`, pragmas: `0`, PIT: `81.38% (153/188, surv=35, unv=0)`
- **Perf & GC:** cold `4.232 ms` (p95 `4.584 ms`), hot `1.0126 us/op` (`987,557 ops/s`), RSS `5.8 MB`, `--gc-size 65536`: `PASS` (`5.8 MB`, **`100%`** throughput retention), 10x RSS delta `+0.03 MB`.
- **Oracle Accuracy:** Primary `100%`, Edge `66.7%`, Negative `100%`, Hostile `100%`.
- **Accuracy misses (2):**
  - [Edge] WebVTT escapes --> in cue payload: unescaped --> in WebVTT cue body
  - [Edge] SRT sanitizes blank line inside cue: raw blank line splits SRT cue

### `think` (PR #2, owner `pkg-maintainer`) — **94.10 / 100** (Grade S, Rank #18/29)

- **Footprint & Gates:** `172` lib LOC, `113` test LOC, `9.44 KB` gzip tarball, `98.59 KB` `-O2` bin, `alien-fmt`: `clean`, pragmas: `0`, PIT: `89.79% (44/49, surv=5, unv=0)`
- **Perf & GC:** cold `3.458 ms` (p95 `3.703 ms`), hot `0.127 us/op` (`7,874,016 ops/s`), RSS `4.58 MB`, `--gc-size 65536`: `PASS` (`4.58 MB`, **`99.4%`** throughput retention), 10x RSS delta `+1.2 MB`.
- **Oracle Accuracy:** Primary `100%`, Edge `100%`, Negative `100%`, Hostile `0%`.
- **Accuracy misses (1):**
  - [Hostile] tp-check-context 61-bit overflow no negative wrap: total wrapped to -305843009213693952

### `tokenizer` (main, owner `pkg-maintainer`) — **95.70 / 100** (Grade S, Rank #11/29)

- **Footprint & Gates:** `1464` lib LOC, `47` test LOC, `38.71 KB` gzip tarball, `583.96 KB` `-O2` bin, `alien-fmt`: `clean`, pragmas: `0`, PIT: `48.03% (452/941, surv=489, unv=0)`
- **Perf & GC:** cold `4.589 ms` (p95 `4.731 ms`), hot `1.312 us/op` (`762,195 ops/s`), RSS `4.64 MB`, `--gc-size 65536`: `PASS` (`4.64 MB`, **`100%`** throughput retention), 10x RSS delta `+1.67 MB`.
- **Oracle Accuracy:** Primary `100%`, Edge `100%`, Negative `100%`, Hostile `100%`.
- **Accuracy misses:** `0` (100% across all live oracle buckets).

### `topk` (PR #2, owner `pkg-maintainer`) — **95.30 / 100** (Grade S, Rank #14/29)

- **Footprint & Gates:** `61` lib LOC, `40` test LOC, `7.26 KB` gzip tarball, `98.57 KB` `-O2` bin, `alien-fmt`: `clean`, pragmas: `0`, PIT: `92.00% (46/50, surv=4, unv=0)`
- **Perf & GC:** cold `4.132 ms` (p95 `4.344 ms`), hot `4.2315 us/op` (`236,323 ops/s`), RSS `2 MB`, `--gc-size 65536`: `PASS` (`2 MB`, **`100%`** throughput retention), 10x RSS delta `+2.48 MB`.
- **Oracle Accuracy:** Primary `100%`, Edge `100%`, Negative `50%`, Hostile `100%`.
- **Accuracy misses (1):**
  - [Negative] NaN at idx 0 does not poison top-2: got=1,0 (NaN poisoned heap!)

### `wcag` (PR #2, owner `pkg-maintainer`) — **98.26 / 100** (Grade S, Rank #3/29)

- **Footprint & Gates:** `121` lib LOC, `46` test LOC, `9.14 KB` gzip tarball, `82.37 KB` `-O2` bin, `alien-fmt`: `clean`, pragmas: `0`, PIT: `78.84% (123/156, surv=33, unv=0)`
- **Perf & GC:** cold `3.67 ms` (p95 `3.947 ms`), hot `0.0245 us/op` (`40,883,074 ops/s`), RSS `1.67 MB`, `--gc-size 65536`: `PASS` (`1.67 MB`, **`98.6%`** throughput retention), 10x RSS delta `+0.03 MB`.
- **Oracle Accuracy:** Primary `100%`, Edge `100%`, Negative `100%`, Hostile `100%`.
- **Accuracy misses:** `0` (100% across all live oracle buckets).

### `wer` (PR #2, owner `pkg-maintainer`) — **96.19 / 100** (Grade S, Rank #10/29)

- **Footprint & Gates:** `523` lib LOC, `110` test LOC, `12.83 KB` gzip tarball, `114.88 KB` `-O2` bin, `alien-fmt`: `clean`, pragmas: `0`, PIT: `70.00% (266/380, surv=114, unv=0)`
- **Perf & GC:** cold `3.688 ms` (p95 `3.936 ms`), hot `0.7192 us/op` (`1,390,434 ops/s`), RSS `5.78 MB`, `--gc-size 65536`: `PASS` (`5.78 MB`, **`100%`** throughput retention), 10x RSS delta `+0.02 MB`.
- **Oracle Accuracy:** Primary `100%`, Edge `75%`, Negative `100%`, Hostile `100%`.
- **Accuracy misses (1):**
  - [Edge] timestamp RMSE large-magnitude sqrt accuracy (1e18): got=1.164e+26 want=7.071e+17 (32-iter Newton under-converges!)

## 6. 30-Axis Multi-Level Weighted Rubric Specification (10,000 bps = 1.0000)

| Axis | Level | Weight (bps) | Weight (%) | 7-AXIS Pillars | Metric Description |
|---|---|---:|---:|---|---|
| `A1.1` | L1 | 320 | 3.20% | ARCH, RULES | Direct Runtime Dependencies |
| `A1.2` | L1 | 320 | 3.20% | ARCH, RULES | Install / Compiled Artifact Footprint (KB) |
| `A1.3` | L1 | 320 | 3.20% | PERF, ARCH | Wire / Tarball Distribution Size (KB) |
| `A1.4` | L1 | 320 | 3.20% | ARCH, RULES | Static Capability Isolation & Strict Typing |
| `A1.5` | L1 | 320 | 3.20% | ARCH, WHY | Self-Contained Composability & Leaf Isolation |
| `A2.1` | L2 | 360 | 3.60% | PERF, GOALS | Cold Startup + First-Op Latency (ms, 7-run median) |
| `A2.2` | L2 | 360 | 3.60% | PERF, ARCH | Cold Startup Tail Latency P95 (ms) |
| `A2.3` | L2 | 360 | 3.60% | PERF, GOALS | Hot-Path Mean Latency (us/op, domain workload) |
| `A2.4` | L2 | 360 | 3.60% | PERF, GOALS | Sustained Domain Throughput (ops/sec) |
| `A2.5` | L2 | 360 | 3.60% | PERF, GOALS | Zero-Warmup Native Readiness & Build/Load Cost |
| `A3.1` | L3 | 320 | 3.20% | PERF, ARCH | Peak Resident Set Size RSS (MB, default GC) |
| `A3.2` | L3 | 320 | 3.20% | PERF, ARCH | Constrained-GC Survival & RSS (64KiB Alien / 64MiB Node) |
| `A3.3` | L3 | 320 | 3.20% | PERF, SEC | Constrained-GC Throughput Retention (%) |
| `A3.4` | L3 | 320 | 3.20% | PERF, ARCH | Steady-State 10x Workload RSS Stability (Delta MB) |
| `A3.5` | L3 | 320 | 3.20% | PERF, ARCH | Data Representation & Unboxed Allocation Efficiency |
| `A4.1` | L4 | 440 | 4.40% | GOALS, WHY | Primary Ground-Truth Oracle Accuracy (%) |
| `A4.2` | L4 | 440 | 4.40% | GOALS, WHY | Boundary, Edge-Case & Numerical Precision (%) |
| `A4.3` | L4 | 440 | 4.40% | GOALS, SEC | Negative-Control & Fail-Closed Rejection (%) |
| `A4.4` | L4 | 440 | 4.40% | GOALS, WHY | Determinism & Cross-GC Bitwise Repeatability |
| `A4.5` | L4 | 440 | 4.40% | GOALS, WHY | Domain Feature Completeness vs Spec (%) |
| `A5.1` | L5 | 320 | 3.20% | SEC, RULES | Compile-Time Capability Sandbox (--caps none) |
| `A5.2` | L5 | 320 | 3.20% | SEC, RULES | Hostile, Malformed & Adversarial Input Survival (%) |
| `A5.3` | L5 | 320 | 3.20% | SEC, RULES | Immutability & Shared-State Isolation |
| `A5.4` | L5 | 320 | 3.20% | SEC, RULES | Supply-Chain Hygiene (0 Scripts, 0 Transitive Deps, 0 Leaks) |
| `A5.5` | L5 | 320 | 3.20% | SEC, GATES | Overflow, Bounds & Resource Exhaustion Guards |
| `A6.1` | L6 | 240 | 2.40% | GATES, RULES | Dual-License & Package Manifest Hygiene |
| `A6.2` | L6 | 240 | 2.40% | GATES, WHY | Reproducible Offline Build & Dual-GC Test Suite |
| `A6.3` | L6 | 240 | 2.40% | GATES, RULES | Formatter & Zero-Pragma Static Gate Hygiene |
| `A6.4` | L6 | 240 | 2.40% | GATES, RULES | PIT Mutation Testing Score & Stability Gate |
| `A6.5` | L6 | 240 | 2.40% | GATES, WHY | Test Coverage Depth, Golden Vectors & Ecosystem Maturity |
| **TOTAL** | **L1–L6** | **10000** | **100.00%** | **7-AXIS** | **30 Weighted Axes** |

