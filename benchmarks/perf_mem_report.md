# Performance Speed, OS Peak RSS & Memory-Scaling Report

- **Platform:** `darwin/arm64`
- **Alien Toolchain:** `alien v0.1.2` (native `-O2 --strict-types`)
- **RSS Telemetry:** `/usr/bin/time -l`
- **Runs per binary/size:** `3`
- **Constrained GC:** `--gc-size 65536`
- **Budget File:** `ade-budgets.json` (verified by compiled native `alien-perfguard`)
- **Overall Gate Verdict:** **PASS** (12/12 packages, 13/13 GC-64K, 6/6 scaling probes)

## 1. Per-Package Native `-O2` Speed, OS Peak RSS & Constrained-GC (`--gc-size 65536`)

| Package | Binaries | Compile (ms) | Bin Size (KiB) | Wall Min / Med / P95 (ms) | Peak RSS (MiB) | Foot (MiB) | GC-64K RSS (MiB) | RSS Cap (MiB) | Lat Cap (ms) | Verdict |
|---|---:|---:|---:|---|---:|---:|---:|---:|---:|---|
| `coreprinciples` | 1 | 1730.2 | 147.1 | 13.40 / **31.55** / 316.84 | **5.28** | 4.86 | 5.27 (PASS) | 10 | 250 | **PASS** |
| `cropdiff` | 1 | 3986.0 | 163.3 | 15.87 / **24.51** / 27.34 | **1.86** | 1.41 | 1.86 (PASS) | 6 | 250 | **PASS** |
| `flowmatch`* | 1 | 2799.9 | 130.9 | 22.01 / **105.02** / 146.16 | **1.70** | 1.30 | 1.70 (PASS) | 6 | 250 | **PASS** |
| `isodiorama` | 1 | 3551.5 | 147.0 | 4.37 / **16.92** / 45.82 | **1.73** | 1.30 | 1.73 (PASS) | 6 | 250 | **PASS** |
| `membudget` | 1 | 1997.4 | 114.7 | 16.12 / **16.15** / 96.31 | **1.77** | 1.36 | 1.77 (PASS) | 6 | 250 | **PASS** |
| `perfguard` | 1 | 2740.9 | 114.7 | 15.18 / **19.76** / 77.51 | **1.75** | 1.34 | 1.75 (PASS) | 6 | 250 | **PASS** |
| `pose14` | 1 | 4609.6 | 179.3 | 6.76 / **11.84** / 84.44 | **2.11** | 1.64 | 2.11 (PASS) | 6 | 250 | **PASS** |
| `redact` | 2 | 11452.4 | 391.9 | 25.04 / **36.05** / 43.02 | **2.02** | 1.49 | 2.02 (PASS) | 6 | 350 | **PASS** |
| `rope`* | 1 | 3170.9 | 147.1 | 13.72 / **28.32** / 143.00 | **1.94** | 1.52 | 1.94 (PASS) | 6 | 250 | **PASS** |
| `safetensors` | 1 | 3634.5 | 195.9 | 11.84 / **115.89** / 129.87 | **1.92** | 1.44 | 1.92 (PASS) | 6 | 250 | **PASS** |
| `tokenizer` | 1 | 15537.2 | 600.1 | 11.94 / **24.66** / 32.99 | **3.50** | 2.66 | 3.50 (PASS) | 8 | 250 | **PASS** |
| `weightedaxes` | 1 | 2654.7 | 130.9 | 55.71 / **107.94** / 356.06 | **1.72** | 1.30 | 1.72 (PASS) | 6 | 250 | **PASS** |

> *Compat note: `flowmatch`, `rope` compiled via staged test-only `eq` helper rename under `alien v0.1.2` (upstream `tests/*.aln` untouched; zero `lib/` changes; zero shims needed on Alien v0.1.1 or post-PR #6).*

## 2. 3-Size Rising-Input Memory-Scaling Probes (`n0 < n1 < n2`)

Growth classified by compiled native `alien-perfguard` (`flat`: delta <= max(1 MiB, 5% of p0); `linear`: slope2 <= 1.5x slope1; `superlinear`: slope2 > 1.5x slope1, always fails).

| Package | Input Sizes (`n0 / n1 / n2`) | Unit | Peak RSS `p0 / p1 / p2` (MiB) | Median Wall `t0 / t1 / t2` (ms) | Observed | Expected | RSS Cap (MiB) | Verdict |
|---|---|---|---|---|---|---|---|---|
| `redact` | `4000 / 12000 / 24000` | records (~160B/rec) | 3.27 / 8.42 / 11.97 | 14.47 / 78.04 / 138.11 | `linear` | `linear` | 18 | **PASS** |
| `tokenizer` | `400 / 1000 / 1800` | sentences (~64B/sent) | 4.05 / 7.67 / 8.30 | 14.51 / 17.59 / 50.20 | `linear` | `linear` | 14 | **PASS** |
| `safetensors` | `65536 / 196608 / 393216` | f32 elements (4B/elem) | 2.56 / 4.05 / 6.31 | 5.04 / 13.09 / 10.64 | `linear` | `linear` | 12 | **PASS** |
| `weightedaxes` | `5000 / 20000 / 80000` | 30-axis scorecard evals | 1.67 / 1.67 / 1.67 | 13.32 / 39.49 / 33.53 | `flat` | `flat` | 6 | **PASS** |
| `cropdiff` | `262144 / 589824 / 1048576` | RGBA pixels (side^2) | 3.78 / 6.28 / 9.80 | 41.67 / 57.20 / 25.05 | `linear` | `linear` | 18 | **PASS** |
| `perfguard` | `5000 / 25000 / 100000` | gate evaluations | 1.73 / 1.73 / 1.73 | 16.20 / 69.08 / 23.63 | `flat` | `flat` | 6 | **PASS** |

## 4. Reproduce

```bash
node tools/bench_perf_mem.mjs --check
node tools/bench_perf_mem.mjs --check --write-reports
```
