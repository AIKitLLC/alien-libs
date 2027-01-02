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
| `coreprinciples` | 1 | 2800.9 | 147.1 | 13.28 / **74.50** / 301.91 | **5.28** | 4.86 | 5.27 (PASS) | 10 | 250 | **PASS** |
| `cropdiff` | 1 | 4625.2 | 163.3 | 30.76 / **38.95** / 157.81 | **1.86** | 1.41 | 1.86 (PASS) | 6 | 250 | **PASS** |
| `flowmatch`* | 1 | 4631.5 | 130.9 | 27.24 / **37.42** / 204.26 | **1.70** | 1.30 | 1.70 (PASS) | 6 | 250 | **PASS** |
| `isodiorama` | 1 | 5717.7 | 147.0 | 25.29 / **29.57** / 84.96 | **1.73** | 1.30 | 1.73 (PASS) | 6 | 250 | **PASS** |
| `membudget` | 1 | 2872.0 | 114.7 | 13.64 / **27.09** / 100.79 | **1.77** | 1.36 | 1.77 (PASS) | 6 | 250 | **PASS** |
| `perfguard` | 1 | 2803.6 | 114.7 | 24.22 / **43.00** / 52.37 | **1.75** | 1.34 | 1.75 (PASS) | 6 | 250 | **PASS** |
| `pose14` | 1 | 4445.2 | 179.3 | 9.83 / **15.67** / 43.71 | **2.11** | 1.64 | 2.11 (PASS) | 6 | 250 | **PASS** |
| `redact` | 2 | 9766.2 | 391.9 | 13.62 / **24.18** / 85.86 | **2.02** | 1.49 | 2.02 (PASS) | 6 | 350 | **PASS** |
| `rope`* | 1 | 4938.9 | 147.1 | 6.44 / **10.79** / 11.06 | **1.94** | 1.52 | 1.94 (PASS) | 6 | 250 | **PASS** |
| `safetensors` | 1 | 3465.2 | 195.9 | 7.77 / **8.36** / 13.20 | **1.92** | 1.44 | 1.92 (PASS) | 6 | 250 | **PASS** |
| `tokenizer` | 1 | 16273.7 | 600.1 | 9.68 / **14.64** / 37.90 | **3.50** | 2.66 | 3.50 (PASS) | 8 | 250 | **PASS** |
| `weightedaxes` | 1 | 3844.5 | 130.9 | 27.90 / **109.51** / 133.80 | **1.72** | 1.30 | 1.72 (PASS) | 6 | 250 | **PASS** |

> *Compat note: `flowmatch`, `rope` compiled via staged test-only `eq` helper rename under `alien v0.1.2` (upstream `tests/*.aln` untouched; zero `lib/` changes; zero shims needed on Alien v0.1.1 or post-PR #6).*

## 2. 3-Size Rising-Input Memory-Scaling Probes (`n0 < n1 < n2`)

Growth classified by compiled native `alien-perfguard` (`flat`: delta <= max(1 MiB, 5% of p0); `linear`: slope2 <= 1.5x slope1; `superlinear`: slope2 > 1.5x slope1, always fails).

| Package | Input Sizes (`n0 / n1 / n2`) | Unit | Peak RSS `p0 / p1 / p2` (MiB) | Median Wall `t0 / t1 / t2` (ms) | Observed | Expected | RSS Cap (MiB) | Verdict |
|---|---|---|---|---|---|---|---|---|
| `redact` | `4000 / 12000 / 24000` | records (~160B/rec) | 3.25 / 8.42 / 11.97 | 17.28 / 142.33 / 283.21 | `linear` | `linear` | 18 | **PASS** |
| `tokenizer` | `400 / 1000 / 1800` | sentences (~64B/sent) | 4.05 / 7.67 / 8.30 | 10.28 / 10.99 / 44.51 | `linear` | `linear` | 12 | **PASS** |
| `safetensors` | `65536 / 196608 / 393216` | f32 elements (4B/elem) | 2.55 / 4.05 / 6.31 | 55.30 / 24.73 / 9.92 | `linear` | `linear` | 12 | **PASS** |
| `weightedaxes` | `5000 / 20000 / 80000` | 30-axis scorecard evals | 1.67 / 1.67 / 1.67 | 21.89 / 18.09 / 84.50 | `flat` | `flat` | 6 | **PASS** |
| `cropdiff` | `65536 / 147456 / 262144` | RGBA pixels (side^2) | 2.27 / 2.89 / 3.77 | 12.75 / 62.83 / 28.13 | `linear` | `linear` | 8 | **PASS** |
| `perfguard` | `5000 / 25000 / 100000` | gate evaluations | 1.73 / 1.73 / 1.73 | 25.00 / 13.73 / 47.79 | `flat` | `flat` | 6 | **PASS** |

## 4. Reproduce

```bash
node tools/bench_perf_mem.mjs --check
node tools/bench_perf_mem.mjs --check --write-reports
```
