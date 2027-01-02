# AIKitLLC/alien-libs — 19-Package × 10-Competitor × 30-Axis / 7-AXIS Benchmark Scorecard (FINAL)

- **Timestamp:** `2027-01-02T04:26:15.955Z`
- **Repository / SHA:** `AIKitLLC/alien-libs` @ `cd4da11` (historical pre-squash snapshot merged in PR #6)
- **Toolchains & Host:** `alien v0.1.2` (`-O2 --strict-types`, `--caps none`) vs Node `v26.15.1` (bare Node boot = `72.738 ms`, bare RSS = `50.83 MB`) on `darwin 27.3.0 arm64` (Apple M5 Pro, 18 cores, 48 GiB RAM)
- **Rubric:** **6 Levels × 5 Axes = 30 Axes** (`0–100` pts/axis, `3,000` raw max, weights strictly summing to `10,000 bps = 1.0000` → `100.00` composite), mapped to **AIKitLLC 7-AXIS** (`WHY`, `GOALS`, `RULES`, `GATES`, `ARCH`, `SEC`, `PERF`).
- **Live Suite Mean:** AIKitLLC/alien-libs (19 pkgs) = **`98.57 / 100`** (10 head-to-head paired pkgs = **`98.69 / 100`**) vs 10 live npm competitors mean = **`73.03 / 100`** (**`+25.54 pts`** overall, **`+25.66 pts`** on paired domains).
- **Before → After Suite Improvement:** `96` → **`98.57`** (**`+2.57 pts`**).

## 0. Before vs After Improvement Summary (All 19 AIKitLLC/alien-libs Packages)

| Package | Score (B → A) | Cold ms (B → A) | Hot us/op (B → A) | Peak RSS MB (B → A) | GC-64KiB Ret % (B → A) | Acc P/E/N/H % (B → A) | PIT % (B → A) |
|---|---:|---:|---:|---:|---:|---|---|
| **bitwriter** | 94.40 → **99.52** (+5.12) | 3.507 → **3.8** | 0.0824 → **0.0712** | 1.7 → **1.72** | 94.7% → **100%** | 100/66.7/50/100 → **100/100/100/100** | 91.52% → **100.00%** |
| **easing** | 95.45 → **99.38** (+3.93) | 3.804 → **3.315** | 0.0008 → **0.0008** | 1.69 → **1.69** | 99.5% → **100%** | 80/100/66.7/100 → **100/100/100/100** | 100.00% → **100.00%** |
| **fbank** | 95.09 → **98.37** (+3.28) | 4.001 → **3.972** | 3.309 → **2.2055** | 5.77 → **5.77** | 99.3% → **100%** | 100/100/60/100 → **100/100/100/100** | 82.09% → **100.00%** |
| **flowmatch** | 89.75 → **98.67** (+8.92) | 3.869 → **4.399** | 0.5565 → **0.3093** | 5.73 → **5.72** | 100% → **100%** | 100/66.7/100/0 → **100/100/100/100** | 89.06% → **100.00%** |
| **gaussian** | 97.48 → **98.93** (+1.45) | 4.277 → **3.785** | 25.21 → **22.985** | 5 → **4.94** | 100% → **99.4%** | 100/100/100/100 → **100/100/100/100** | 45.45% → **100.00%** |
| **goap** | 98.27 → **98.88** (+0.61) | 4.154 → **4.297** | 3.168 → **3.24** | 5.83 → **5.84** | 100% → **100%** | 100/100/100/100 → **100/100/100/100** | 80.57% → **100.00%** |
| **membudget** | 97.09 → **98.45** (+1.36) | 3.839 → **4.178** | 0.0391 → **0.1308** | 5.78 → **5.78** | 100% → **97.6%** | 100/100/100/100 → **100/100/100/100** | 57.73% → **100.00%** |
| **pitcore** | 96.82 → **97.83** (+1.01) | 3.983 → **4.447** | 10.275 → **8.67** | 6 → **5.97** | 98.5% → **100%** | 100/100/100/100 → **100/100/100/100** | 69.13% → **100.00%** |
| **quant** | 98.21 → **97.52** (-0.69) | 3.783 → **4.137** | 6.545 → **6.77** | 2.86 → **2.86** | 100% → **100%** | 100/100/100/100 → **100/100/100/100** | 94.56% → **100.00%** |
| **redact** | 96.52 → **98.45** (+1.93) | 3.577 → **4.074** | 2.3315 → **3.9485** | 3.47 → **3.45** | 100% → **100%** | 100/75/100/100 → **100/100/100/100** | 91.18% → **100.00%** |
| **rope** | 95.25 → **98.37** (+3.12) | 4.811 → **4.529** | 63.67 → **26.088** | 5.91 → **5.91** | 100% → **98.7%** | 100/100/100/100 → **100/100/100/100** | 89.04% → **100.00%** |
| **safetensors** | 95.57 → **98.48** (+2.91) | 3.97 → **3.552** | 0.4712 → **0.3658** | 5.84 → **5.86** | 100% → **100%** | 100/100/66.7/100 → **100/100/100/100** | 82.00% → **100.00%** |
| **statbench** | 98.32 → **98.79** (+0.47) | 4.124 → **3.834** | 1.9584 → **0.844** | 5.77 → **5.77** | 100% → **99.1%** | 100/100/100/100 → **100/100/100/100** | 90.55% → **100.00%** |
| **subtitle** | 96.20 → **98.31** (+2.11) | 4.232 → **3.941** | 1.0126 → **1.3734** | 5.8 → **5.77** | 100% → **98%** | 100/66.7/100/100 → **100/100/100/100** | 81.38% → **100.00%** |
| **think** | 94.10 → **98.81** (+4.71) | 3.458 → **3.671** | 0.127 → **0.1058** | 4.58 → **3.88** | 99.4% → **100%** | 100/100/100/0 → **100/100/100/100** | 89.79% → **100.00%** |
| **tokenizer** | 95.70 → **97.34** (+1.64) | 4.589 → **3.734** | 1.312 → **1.262** | 4.64 → **4.53** | 100% → **100%** | 100/100/100/100 → **100/100/100/100** | 48.03% → **100.00%** |
| **topk** | 95.30 → **99.07** (+3.77) | 4.132 → **4.551** | 4.2315 → **3.4335** | 2 → **2.02** | 100% → **99.6%** | 100/100/50/100 → **100/100/100/100** | 92.00% → **100.00%** |
| **wcag** | 98.26 → **99.27** (+1.01) | 3.67 → **3.626** | 0.0245 → **0.0248** | 1.67 → **1.69** | 98.6% → **100%** | 100/100/100/100 → **100/100/100/100** | 78.84% → **100.00%** |
| **wer** | 96.19 → **98.41** (+2.22) | 3.688 → **3.844** | 0.7192 → **0.566** | 5.78 → **5.8** | 100% → **99.8%** | 100/75/100/100 → **100/100/100/100** | 70.00% → **100.00%** |

## 1. Overall 29-Target Ranked Leaderboard (19 Pure-Alien + 10 Live npm Competitors)

| Rank | Target | Kind | Domain | Weighted /100 | Grade | Raw /3000 | Wire KB | Deps | Cold ms | Hot us/op | Ops/sec | RSS MB | GC-Constrained Ret % | Acc P/E/N/H % | PIT % |
|---:|---|---|---|---:|:---:|---:|---:|---:|---:|---:|---:|---:|---:|---|---:|
| 1 | **bitwriter** | AIKitLLC | bitwriter | **99.52** | S | 2979.9 | 9.97 | 0 | 3.8 | 0.0712 | 14,054,814 | 1.72 | 100% | 100/100/100/100 | 100.0% |
| 2 | **easing** | AIKitLLC | easing | **99.38** | S | 2974.0 | 7.75 | 0 | 3.315 | 0.0008 | 1,272,264,631 | 1.69 | 100% | 100/100/100/100 | 100.0% |
| 3 | **wcag** | AIKitLLC | wcag | **99.27** | S | 2969.7 | 10.16 | 0 | 3.626 | 0.0248 | 40,387,722 | 1.69 | 100% | 100/100/100/100 | 100.0% |
| 4 | **topk** | AIKitLLC | topk | **99.07** | S | 2964.9 | 8.51 | 0 | 4.551 | 3.4335 | 291,248 | 2.02 | 99.6% | 100/100/100/100 | 100.0% |
| 5 | **gaussian** | AIKitLLC | gaussian | **98.93** | S | 2961.0 | 8 | 0 | 3.785 | 22.985 | 43,507 | 4.94 | 99.4% | 100/100/100/100 | 100.0% |
| 6 | **goap** | AIKitLLC | goap | **98.88** | S | 2958.8 | 22.41 | 0 | 4.297 | 3.24 | 308,642 | 5.84 | 100% | 100/100/100/100 | 100.0% |
| 7 | **think** | AIKitLLC | think | **98.81** | S | 2955.0 | 9.81 | 0 | 3.671 | 0.1058 | 9,451,796 | 3.88 | 100% | 100/100/100/100 | 100.0% |
| 8 | **statbench** | AIKitLLC | statbench | **98.79** | S | 2953.6 | 11.54 | 0 | 3.834 | 0.844 | 1,184,834 | 5.77 | 99.1% | 100/100/100/100 | 100.0% |
| 9 | **flowmatch** | AIKitLLC | flowmatch | **98.67** | S | 2950.5 | 8.9 | 0 | 4.399 | 0.3093 | 3,233,107 | 5.72 | 100% | 100/100/100/100 | 100.0% |
| 10 | **safetensors** | AIKitLLC | safetensors | **98.48** | S | 2941.5 | 12.71 | 0 | 3.552 | 0.3658 | 2,733,734 | 5.86 | 100% | 100/100/100/100 | 100.0% |
| 11 | **membudget** | AIKitLLC | membudget | **98.45** | S | 2940.5 | 12.42 | 0 | 4.178 | 0.1308 | 7,643,507 | 5.78 | 97.6% | 100/100/100/100 | 100.0% |
| 12 | **redact** | AIKitLLC | redact | **98.45** | S | 2941.3 | 22.22 | 0 | 4.074 | 3.9485 | 253,261 | 3.45 | 100% | 100/100/100/100 | 100.0% |
| 13 | **wer** | AIKitLLC | wer | **98.41** | S | 2939.8 | 14.64 | 0 | 3.844 | 0.566 | 1,766,785 | 5.8 | 99.8% | 100/100/100/100 | 100.0% |
| 14 | **fbank** | AIKitLLC | fbank | **98.37** | S | 2940.1 | 32.82 | 0 | 3.972 | 2.2055 | 453,412 | 5.77 | 100% | 100/100/100/100 | 100.0% |
| 15 | **rope** | AIKitLLC | rope | **98.37** | S | 2940.1 | 9.16 | 0 | 4.529 | 26.088 | 38,332 | 5.91 | 98.7% | 100/100/100/100 | 100.0% |
| 16 | **subtitle** | AIKitLLC | subtitle | **98.31** | S | 2936.3 | 12.3 | 0 | 3.941 | 1.3734 | 728,120 | 5.77 | 98% | 100/100/100/100 | 100.0% |
| 17 | **pitcore** | AIKitLLC | pitcore | **97.83** | S | 2922.2 | 106.48 | 0 | 4.447 | 8.67 | 115,340 | 5.97 | 100% | 100/100/100/100 | 100.0% |
| 18 | **quant** | AIKitLLC | quant | **97.52** | S | 2905.9 | 50.51 | 0 | 4.137 | 6.77 | 147,711 | 2.86 | 100% | 100/100/100/100 | 100.0% |
| 19 | **tokenizer** | AIKitLLC | tokenizer | **97.34** | S | 2905.5 | 47.29 | 0 | 3.734 | 1.262 | 792,393 | 4.53 | 100% | 100/100/100/100 | 100.0% |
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
| **bitwriter** | AIKitLLC | 98.1 | 100 | 100 | 96.8 | 100 | 100 | 100 | **99.52** |
| **easing** | AIKitLLC | 97.6 | 100 | 100 | 95.9 | 100 | 100 | 100 | **99.38** |
| **wcag** | AIKitLLC | 97.2 | 100 | 100 | 95.2 | 100 | 100 | 100 | **99.27** |
| **topk** | AIKitLLC | 97.8 | 100 | 99.9 | 96.2 | 98.9 | 99.9 | 99.1 | **99.07** |
| **gaussian** | AIKitLLC | 97.2 | 100 | 99.9 | 96.6 | 98.4 | 99.9 | 99.1 | **98.93** |
| **goap** | AIKitLLC | 97.6 | 100 | 99.7 | 96 | 98.4 | 100 | 98.9 | **98.88** |
| **think** | AIKitLLC | 97 | 100 | 100 | 95 | 98.7 | 100 | 98.9 | **98.81** |
| **statbench** | AIKitLLC | 96.8 | 100 | 99.9 | 94.6 | 98.9 | 99.9 | 99 | **98.79** |
| **flowmatch** | AIKitLLC | 96.3 | 100 | 99.8 | 95 | 98.2 | 100 | 99.1 | **98.67** |
| **safetensors** | AIKitLLC | 95.9 | 100 | 99.6 | 93.1 | 98.6 | 100 | 99.1 | **98.48** |
| **membudget** | AIKitLLC | 95.8 | 99.9 | 99.9 | 93 | 98.9 | 99.7 | 98.8 | **98.45** |
| **redact** | AIKitLLC | 96.1 | 100 | 99.8 | 93.5 | 98.3 | 100 | 98.6 | **98.45** |
| **wer** | AIKitLLC | 95.4 | 100 | 99.8 | 93.4 | 98.2 | 100 | 99 | **98.41** |
| **fbank** | AIKitLLC | 95.9 | 100 | 99.7 | 94.3 | 97.7 | 100 | 98.7 | **98.37** |
| **rope** | AIKitLLC | 95.9 | 100 | 99.8 | 94.3 | 97.8 | 99.8 | 98.6 | **98.37** |
| **subtitle** | AIKitLLC | 95.1 | 100 | 99.9 | 93 | 98.3 | 99.7 | 98.9 | **98.31** |
| **pitcore** | AIKitLLC | 96.2 | 99.9 | 98.6 | 93.7 | 96.3 | 100 | 97.8 | **97.83** |
| **quant** | AIKitLLC | 97 | 100 | 96.5 | 89.5 | 97.3 | 100 | 98.2 | **97.52** |
| **tokenizer** | AIKitLLC | 94.8 | 99.6 | 98.2 | 92.5 | 95.8 | 100 | 97.9 | **97.34** |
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
| **bitwriter** | AIKitLLC | 100 | 100 | 100 | 100 | 100 | 96 | **99.52** |
| **easing** | AIKitLLC | 100 | 100 | 100 | 100 | 100 | 94.8 | **99.38** |
| **wcag** | AIKitLLC | 100 | 100 | 100 | 100 | 100 | 93.9 | **99.27** |
| **topk** | AIKitLLC | 99.9 | 100 | 97.9 | 100 | 100 | 95.2 | **99.07** |
| **gaussian** | AIKitLLC | 98.7 | 100 | 97.9 | 100 | 100 | 95.6 | **98.93** |
| **goap** | AIKitLLC | 99 | 100 | 97.9 | 100 | 100 | 94.9 | **98.88** |
| **think** | AIKitLLC | 100 | 100 | 97.4 | 100 | 100 | 93.7 | **98.81** |
| **statbench** | AIKitLLC | 99.8 | 100 | 97.7 | 100 | 100 | 93.2 | **98.79** |
| **flowmatch** | AIKitLLC | 98.5 | 100 | 97.9 | 100 | 100 | 93.7 | **98.67** |
| **safetensors** | AIKitLLC | 99.2 | 100 | 97.9 | 100 | 100 | 91.2 | **98.48** |
| **membudget** | AIKitLLC | 99.9 | 99.8 | 97.3 | 100 | 100 | 91.1 | **98.45** |
| **redact** | AIKitLLC | 99.2 | 100 | 97.3 | 100 | 100 | 91.7 | **98.45** |
| **wer** | AIKitLLC | 98.4 | 100 | 97.9 | 100 | 100 | 91.7 | **98.41** |
| **fbank** | AIKitLLC | 97.3 | 100 | 97.9 | 100 | 100 | 92.8 | **98.37** |
| **rope** | AIKitLLC | 98.5 | 99.9 | 96.8 | 100 | 100 | 92.8 | **98.37** |
| **subtitle** | AIKitLLC | 98.7 | 100 | 97.4 | 100 | 100 | 91.2 | **98.31** |
| **pitcore** | AIKitLLC | 95 | 99.9 | 97.6 | 100 | 100 | 92 | **97.83** |
| **quant** | AIKitLLC | 97.4 | 100 | 97.1 | 100 | 100 | 86.7 | **97.52** |
| **tokenizer** | AIKitLLC | 94.2 | 99.2 | 97.2 | 100 | 100 | 90.5 | **97.34** |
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
| **bitwriter** | `bitwriter` | `bit-buffer` | **99.52** vs 75.24 (+24.28) | **19.4x** (3.8 vs 73.78ms) | **10.16x faster** | **36.5x** (1.72 vs 62.84MB) | **0.9x** (9.97 vs 8.86KB) | 100/100/100 vs 100/100/50 |
| **easing** | `easing` | `bezier-easing` | **99.38** vs 81.02 (+18.36) | **22.2x** (3.315 vs 73.71ms) | **56.11x faster** | **37.7x** (1.69 vs 63.78MB) | **0.9x** (7.75 vs 7.31KB) | 100/100/100 vs 100/100/100 |
| **fbank** | `fbank` | `fft.js` | **98.37** vs 74.46 (+23.91) | **21.4x** (3.972 vs 85.04ms) | **4.86x faster** | **11.2x** (5.77 vs 64.44MB) | **0.2x** (32.82 vs 7.33KB) | 100/100/100 vs 100/50/100 |
| **redact** | `redact` | `@redactpii/node` | **98.45** vs 72.27 (+26.18) | **20.2x** (4.074 vs 82.46ms) | **5.42x faster** | **18.2x** (3.45 vs 62.8MB) | **0.9x** (22.22 vs 20.39KB) | 100/100/100 vs 40/66.7/75 |
| **statbench** | `statbench` | `simple-statistics` | **98.79** vs 76.55 (+22.24) | **19.9x** (3.834 vs 76.48ms) | **67.27x faster** | **11.4x** (5.77 vs 65.59MB) | **31.3x** (11.54 vs 360.82KB) | 100/100/100 vs 100/100/66.7 |
| **subtitle** | `subtitle` | `subtitle` | **98.31** vs 60.56 (+37.75) | **25.2x** (3.941 vs 99.5ms) | **57.58x faster** | **11.8x** (5.77 vs 68.31MB) | **52.7x** (12.3 vs 647.82KB) | 100/100/100 vs 100/50/0 |
| **tokenizer** | `tokenizer` | `gpt-tokenizer` | **97.34** vs 68.22 (+29.12) | **186.7x** (3.734 vs 697.11ms) | **3.41x faster** | **29.1x** (4.53 vs 131.78MB) | **199.2x** (47.29 vs 9420.63KB) | 100/100/100 vs 100/100/100 |
| **topk** | `topk` | `mnemonist` | **99.07** vs 70.36 (+28.71) | **17.0x** (4.551 vs 77.43ms) | **6.36x faster** | **31.7x** (2.02 vs 64.06MB) | **11.9x** (8.51 vs 101.12KB) | 100/100/100 vs 100/100/66.7 |
| **wcag** | `wcag` | `wcag-contrast` | **99.27** vs 73.68 (+25.59) | **20.3x** (3.626 vs 73.48ms) | **6.50x faster** | **36.9x** (1.69 vs 62.3MB) | **9.9x** (10.16 vs 100.09KB) | 100/100/100 vs 100/100/33.3 |
| **wer** | `wer` | `fastest-levenshtein` | **98.41** vs 77.96 (+20.45) | **19.2x** (3.844 vs 73.85ms) | **3.46x faster** | **11.4x** (5.8 vs 66.02MB) | **0.5x** (14.64 vs 7.51KB) | 100/100/100 vs 100/75/100 |

## 5. Per-Package Empirical Accuracy, Performance & GC Audit (All 19 Alien Packages)

### `bitwriter` (PR #2, owner `pkg-maintainer`) — **99.52 / 100** (Grade S, Rank #1/29)

- **Footprint & Gates:** `66` lib LOC, `171` test LOC, `9.97 KB` gzip tarball, `98.54 KB` `-O2` bin, `alien-fmt`: `clean`, pragmas: `0`, PIT: `100.00% (60/60, surv=0, unv=0, K=2)`
- **Perf & GC:** cold `3.8 ms` (p95 `4.39 ms`), hot `0.0712 us/op` (`14,054,814 ops/s`), RSS `1.72 MB`, `--gc-size 65536`: `PASS` (`1.72 MB`, **`100%`** throughput retention), 10x RSS delta `+0 MB`.
- **Oracle Accuracy:** Primary `100%`, Edge `100%`, Negative `100%`, Hostile `100%`.
- **Accuracy misses:** `0` (100% across all live oracle buckets).

### `easing` (PR #2, owner `pkg-maintainer`) — **99.38 / 100** (Grade S, Rank #2/29)

- **Footprint & Gates:** `44` lib LOC, `53` test LOC, `7.75 KB` gzip tarball, `82.37 KB` `-O2` bin, `alien-fmt`: `clean`, pragmas: `0`, PIT: `100.00% (51/51, surv=0, unv=0, K=2)`
- **Perf & GC:** cold `3.315 ms` (p95 `3.515 ms`), hot `0.0008 us/op` (`1,272,264,631 ops/s`), RSS `1.69 MB`, `--gc-size 65536`: `PASS` (`1.69 MB`, **`100%`** throughput retention), 10x RSS delta `+0 MB`.
- **Oracle Accuracy:** Primary `100%`, Edge `100%`, Negative `100%`, Hostile `100%`.
- **Accuracy misses:** `0` (100% across all live oracle buckets).

### `fbank` (PR #2, owner `pkg-maintainer`) — **98.37 / 100** (Grade S, Rank #14/29)

- **Footprint & Gates:** `1087` lib LOC, `829` test LOC, `32.82 KB` gzip tarball, `114.77 KB` `-O2` bin, `alien-fmt`: `clean`, pragmas: `0`, PIT: `100.00% (1006/1006, surv=0, unv=0, K=2)`
- **Perf & GC:** cold `3.972 ms` (p95 `4.286 ms`), hot `2.2055 us/op` (`453,412 ops/s`), RSS `5.77 MB`, `--gc-size 65536`: `PASS` (`5.77 MB`, **`100%`** throughput retention), 10x RSS delta `+0.02 MB`.
- **Oracle Accuracy:** Primary `100%`, Edge `100%`, Negative `100%`, Hostile `100%`.
- **Accuracy misses:** `0` (100% across all live oracle buckets).

### `flowmatch` (main, owner `pkg-maintainer`) — **98.67 / 100** (Grade S, Rank #9/29)

- **Footprint & Gates:** `76` lib LOC, `72` test LOC, `8.9 KB` gzip tarball, `130.93 KB` `-O2` bin, `alien-fmt`: `clean`, pragmas: `0`, PIT: `100.00% (66/66, surv=0, unv=0, K=2)`
- **Perf & GC:** cold `4.399 ms` (p95 `5.026 ms`), hot `0.3093 us/op` (`3,233,107 ops/s`), RSS `5.72 MB`, `--gc-size 65536`: `PASS` (`5.72 MB`, **`100%`** throughput retention), 10x RSS delta `+0.03 MB`.
- **Oracle Accuracy:** Primary `100%`, Edge `100%`, Negative `100%`, Hostile `100%`.
- **Accuracy misses:** `0` (100% across all live oracle buckets).

### `gaussian` (PR #2, owner `pkg-maintainer`) — **98.93 / 100** (Grade S, Rank #5/29)

- **Footprint & Gates:** `45` lib LOC, `79` test LOC, `8 KB` gzip tarball, `114.71 KB` `-O2` bin, `alien-fmt`: `clean`, pragmas: `0`, PIT: `100.00% (63/63, surv=0, unv=0, K=2)`
- **Perf & GC:** cold `3.785 ms` (p95 `3.904 ms`), hot `22.985 us/op` (`43,507 ops/s`), RSS `4.94 MB`, `--gc-size 65536`: `PASS` (`4.94 MB`, **`99.4%`** throughput retention), 10x RSS delta `+0.77 MB`.
- **Oracle Accuracy:** Primary `100%`, Edge `100%`, Negative `100%`, Hostile `100%`.
- **Accuracy misses:** `0` (100% across all live oracle buckets).

### `goap` (PR #4, owner `pkg-maintainer`) — **98.88 / 100** (Grade S, Rank #6/29)

- **Footprint & Gates:** `559` lib LOC, `715` test LOC, `22.41 KB` gzip tarball, `147.18 KB` `-O2` bin, `alien-fmt`: `clean`, pragmas: `0`, PIT: `100.00% (272/272, surv=0, unv=0, K=2)`
- **Perf & GC:** cold `4.297 ms` (p95 `5.291 ms`), hot `3.24 us/op` (`308,642 ops/s`), RSS `5.84 MB`, `--gc-size 65536`: `PASS` (`5.84 MB`, **`100%`** throughput retention), 10x RSS delta `+0 MB`.
- **Oracle Accuracy:** Primary `100%`, Edge `100%`, Negative `100%`, Hostile `100%`.
- **Accuracy misses:** `0` (100% across all live oracle buckets).

### `membudget` (main, owner `pkg-maintainer`) — **98.45 / 100** (Grade S, Rank #11/29)

- **Footprint & Gates:** `315` lib LOC, `159` test LOC, `12.42 KB` gzip tarball, `98.57 KB` `-O2` bin, `alien-fmt`: `clean`, pragmas: `0`, PIT: `100.00% (128/128, surv=0, unv=0, K=2)`
- **Perf & GC:** cold `4.178 ms` (p95 `4.486 ms`), hot `0.1308 us/op` (`7,643,507 ops/s`), RSS `5.78 MB`, `--gc-size 65536`: `PASS` (`5.8 MB`, **`97.6%`** throughput retention), 10x RSS delta `+0 MB`.
- **Oracle Accuracy:** Primary `100%`, Edge `100%`, Negative `100%`, Hostile `100%`.
- **Accuracy misses:** `0` (100% across all live oracle buckets).

### `pitcore` (PR #3, owner `pkg-maintainer`) — **97.83 / 100** (Grade S, Rank #17/29)

- **Footprint & Gates:** `5551` lib LOC, `3554` test LOC, `106.48 KB` gzip tarball, `195.68 KB` `-O2` bin, `alien-fmt`: `clean`, pragmas: `0`, PIT: `100.00% (2555/2555, surv=0, unv=0, K=2)`
- **Perf & GC:** cold `4.447 ms` (p95 `4.532 ms`), hot `8.67 us/op` (`115,340 ops/s`), RSS `5.97 MB`, `--gc-size 65536`: `PASS` (`5.97 MB`, **`100%`** throughput retention), 10x RSS delta `+0.66 MB`.
- **Oracle Accuracy:** Primary `100%`, Edge `100%`, Negative `100%`, Hostile `100%`.
- **Accuracy misses:** `0` (100% across all live oracle buckets).

### `quant` (PR #2, owner `pkg-maintainer`) — **97.52 / 100** (Grade S, Rank #18/29)

- **Footprint & Gates:** `2161` lib LOC, `2044` test LOC, `50.51 KB` gzip tarball, `147.15 KB` `-O2` bin, `alien-fmt`: `clean`, pragmas: `3`, PIT: `100.00% (1528/1528, surv=0, unv=0, K=2)`
- **Perf & GC:** cold `4.137 ms` (p95 `4.697 ms`), hot `6.77 us/op` (`147,711 ops/s`), RSS `2.86 MB`, `--gc-size 65536`: `PASS` (`2.86 MB`, **`100%`** throughput retention), 10x RSS delta `+2.98 MB`.
- **Oracle Accuracy:** Primary `100%`, Edge `100%`, Negative `100%`, Hostile `100%`.
- **Accuracy misses:** `0` (100% across all live oracle buckets).

### `redact` (main, owner `pkg-maintainer`) — **98.45 / 100** (Grade S, Rank #12/29)

- **Footprint & Gates:** `638` lib LOC, `387` test LOC, `22.22 KB` gzip tarball, `114.8 KB` `-O2` bin, `alien-fmt`: `clean`, pragmas: `0`, PIT: `100.00% (630/630, surv=0, unv=0, K=2)`
- **Perf & GC:** cold `4.074 ms` (p95 `4.432 ms`), hot `3.9485 us/op` (`253,261 ops/s`), RSS `3.45 MB`, `--gc-size 65536`: `PASS` (`3.45 MB`, **`100%`** throughput retention), 10x RSS delta `+2.28 MB`.
- **Oracle Accuracy:** Primary `100%`, Edge `100%`, Negative `100%`, Hostile `100%`.
- **Accuracy misses:** `0` (100% across all live oracle buckets).

### `rope` (main, owner `pkg-maintainer`) — **98.37 / 100** (Grade S, Rank #15/29)

- **Footprint & Gates:** `94` lib LOC, `72` test LOC, `9.16 KB` gzip tarball, `130.98 KB` `-O2` bin, `alien-fmt`: `clean`, pragmas: `0`, PIT: `100.00% (79/79, surv=0, unv=0, K=2)`
- **Perf & GC:** cold `4.529 ms` (p95 `4.749 ms`), hot `26.088 us/op` (`38,332 ops/s`), RSS `5.91 MB`, `--gc-size 65536`: `PASS` (`5.91 MB`, **`98.7%`** throughput retention), 10x RSS delta `+1.2 MB`.
- **Oracle Accuracy:** Primary `100%`, Edge `100%`, Negative `100%`, Hostile `100%`.
- **Accuracy misses:** `0` (100% across all live oracle buckets).

### `safetensors` (main, owner `pkg-maintainer`) — **98.48 / 100** (Grade S, Rank #10/29)

- **Footprint & Gates:** `287` lib LOC, `150` test LOC, `12.71 KB` gzip tarball, `179.76 KB` `-O2` bin, `alien-fmt`: `clean`, pragmas: `0`, PIT: `100.00% (193/193, surv=0, unv=0, K=2)`
- **Perf & GC:** cold `3.552 ms` (p95 `3.768 ms`), hot `0.3658 us/op` (`2,733,734 ops/s`), RSS `5.86 MB`, `--gc-size 65536`: `PASS` (`5.86 MB`, **`100%`** throughput retention), 10x RSS delta `+0 MB`.
- **Oracle Accuracy:** Primary `100%`, Edge `100%`, Negative `100%`, Hostile `100%`.
- **Accuracy misses:** `0` (100% across all live oracle buckets).

### `statbench` (PR #2, owner `pkg-maintainer`) — **98.79 / 100** (Grade S, Rank #8/29)

- **Footprint & Gates:** `255` lib LOC, `216` test LOC, `11.54 KB` gzip tarball, `114.8 KB` `-O2` bin, `alien-fmt`: `clean`, pragmas: `0`, PIT: `100.00% (109/109, surv=0, unv=0, K=2)`
- **Perf & GC:** cold `3.834 ms` (p95 `3.918 ms`), hot `0.844 us/op` (`1,184,834 ops/s`), RSS `5.77 MB`, `--gc-size 65536`: `PASS` (`5.77 MB`, **`99.1%`** throughput retention), 10x RSS delta `+0 MB`.
- **Oracle Accuracy:** Primary `100%`, Edge `100%`, Negative `100%`, Hostile `100%`.
- **Accuracy misses:** `0` (100% across all live oracle buckets).

### `subtitle` (PR #2, owner `pkg-maintainer`) — **98.31 / 100** (Grade S, Rank #16/29)

- **Footprint & Gates:** `357` lib LOC, `186` test LOC, `12.3 KB` gzip tarball, `98.65 KB` `-O2` bin, `alien-fmt`: `clean`, pragmas: `0`, PIT: `100.00% (198/198, surv=0, unv=0, K=2)`
- **Perf & GC:** cold `3.941 ms` (p95 `3.956 ms`), hot `1.3734 us/op` (`728,120 ops/s`), RSS `5.77 MB`, `--gc-size 65536`: `PASS` (`5.77 MB`, **`98%`** throughput retention), 10x RSS delta `+0.06 MB`.
- **Oracle Accuracy:** Primary `100%`, Edge `100%`, Negative `100%`, Hostile `100%`.
- **Accuracy misses:** `0` (100% across all live oracle buckets).

### `think` (PR #2, owner `pkg-maintainer`) — **98.81 / 100** (Grade S, Rank #7/29)

- **Footprint & Gates:** `165` lib LOC, `156` test LOC, `9.81 KB` gzip tarball, `98.6 KB` `-O2` bin, `alien-fmt`: `clean`, pragmas: `0`, PIT: `100.00% (38/38, surv=0, unv=0, K=2)`
- **Perf & GC:** cold `3.671 ms` (p95 `4.061 ms`), hot `0.1058 us/op` (`9,451,796 ops/s`), RSS `3.88 MB`, `--gc-size 65536`: `PASS` (`3.88 MB`, **`100%`** throughput retention), 10x RSS delta `+1.91 MB`.
- **Oracle Accuracy:** Primary `100%`, Edge `100%`, Negative `100%`, Hostile `100%`.
- **Accuracy misses:** `0` (100% across all live oracle buckets).

### `tokenizer` (main, owner `pkg-maintainer`) — **97.34 / 100** (Grade S, Rank #19/29)

- **Footprint & Gates:** `1233` lib LOC, `508` test LOC, `47.29 KB` gzip tarball, `583.93 KB` `-O2` bin, `alien-fmt`: `clean`, pragmas: `0`, PIT: `100.00% (639/639, surv=0, unv=0, K=2)`
- **Perf & GC:** cold `3.734 ms` (p95 `3.977 ms`), hot `1.262 us/op` (`792,393 ops/s`), RSS `4.53 MB`, `--gc-size 65536`: `PASS` (`4.53 MB`, **`100%`** throughput retention), 10x RSS delta `+1.73 MB`.
- **Oracle Accuracy:** Primary `100%`, Edge `100%`, Negative `100%`, Hostile `100%`.
- **Accuracy misses:** `0` (100% across all live oracle buckets).

### `topk` (PR #2, owner `pkg-maintainer`) — **99.07 / 100** (Grade S, Rank #4/29)

- **Footprint & Gates:** `79` lib LOC, `116` test LOC, `8.51 KB` gzip tarball, `114.76 KB` `-O2` bin, `alien-fmt`: `clean`, pragmas: `0`, PIT: `100.00% (60/60, surv=0, unv=0, K=2)`
- **Perf & GC:** cold `4.551 ms` (p95 `4.808 ms`), hot `3.4335 us/op` (`291,248 ops/s`), RSS `2.02 MB`, `--gc-size 65536`: `PASS` (`2.02 MB`, **`99.6%`** throughput retention), 10x RSS delta `+2.48 MB`.
- **Oracle Accuracy:** Primary `100%`, Edge `100%`, Negative `100%`, Hostile `100%`.
- **Accuracy misses:** `0` (100% across all live oracle buckets).

### `wcag` (PR #2, owner `pkg-maintainer`) — **99.27 / 100** (Grade S, Rank #3/29)

- **Footprint & Gates:** `123` lib LOC, `124` test LOC, `10.16 KB` gzip tarball, `82.37 KB` `-O2` bin, `alien-fmt`: `clean`, pragmas: `0`, PIT: `100.00% (151/151, surv=0, unv=0, K=2)`
- **Perf & GC:** cold `3.626 ms` (p95 `4.007 ms`), hot `0.0248 us/op` (`40,387,722 ops/s`), RSS `1.69 MB`, `--gc-size 65536`: `PASS` (`1.69 MB`, **`100%`** throughput retention), 10x RSS delta `+0.02 MB`.
- **Oracle Accuracy:** Primary `100%`, Edge `100%`, Negative `100%`, Hostile `100%`.
- **Accuracy misses:** `0` (100% across all live oracle buckets).

### `wer` (PR #2, owner `pkg-maintainer`) — **98.41 / 100** (Grade S, Rank #13/29)

- **Footprint & Gates:** `486` lib LOC, `291` test LOC, `14.64 KB` gzip tarball, `114.87 KB` `-O2` bin, `alien-fmt`: `clean`, pragmas: `0`, PIT: `100.00% (340/340, surv=0, unv=0, K=2)`
- **Perf & GC:** cold `3.844 ms` (p95 `3.98 ms`), hot `0.566 us/op` (`1,766,785 ops/s`), RSS `5.8 MB`, `--gc-size 65536`: `PASS` (`5.8 MB`, **`99.8%`** throughput retention), 10x RSS delta `+0 MB`.
- **Oracle Accuracy:** Primary `100%`, Edge `100%`, Negative `100%`, Hostile `100%`.
- **Accuracy misses:** `0` (100% across all live oracle buckets).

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

