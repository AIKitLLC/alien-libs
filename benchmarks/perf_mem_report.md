# Performance Speed, OS Peak RSS & Memory-Scaling Report

- **Platform:** `darwin/arm64`
- **Alien Toolchain:** `alien v0.1.2` (native `-O2 --strict-types`)
- **RSS Telemetry:** `/usr/bin/time -l`
- **Runs per binary/size:** `3`
- **Constrained GC:** `--gc-size 65536`
- **Budget File:** `ade-budgets.json` (verified by compiled native `alien-perfguard`)
- **Overall Gate Verdict:** **PASS** (18/18 packages, 19/19 GC-64K, 6/6 scaling probes)

## 1. Per-Package Native `-O2` Speed, OS Peak RSS & Constrained-GC (`--gc-size 65536`)

| Package | Binaries | Compile (ms) | Bin Size (KiB) | Wall Min / Med / P95 (ms) | Peak RSS (MiB) | Foot (MiB) | GC-64K RSS (MiB) | RSS Cap (MiB) | Lat Cap (ms) | Verdict |
|---|---:|---:|---:|---|---:|---:|---:|---:|---:|---|
| `coreprinciples` | 1 | 2170.0 | 147.1 | 10.90 / **12.49** / 26.46 | **5.28** | 4.86 | 5.27 (PASS) | 10 | 250 | **PASS** |
| `cropdiff` | 1 | 4525.4 | 163.3 | 9.56 / **9.98** / 26.35 | **1.88** | 1.42 | 1.86 (PASS) | 6 | 250 | **PASS** |
| `flowmatch`* | 1 | 2555.8 | 130.9 | 8.73 / **8.95** / 22.38 | **1.72** | 1.31 | 1.70 (PASS) | 6 | 250 | **PASS** |
| `hybridbridge` | 1 | 2530.4 | 130.8 | 9.36 / **40.06** / 55.26 | **2.05** | 1.63 | 2.05 (PASS) | 6 | 250 | **PASS** |
| `isodiorama` | 1 | 4135.0 | 147.0 | 5.75 / **14.72** / 18.23 | **1.73** | 1.30 | 1.73 (PASS) | 6 | 250 | **PASS** |
| `membudget` | 1 | 1961.4 | 114.7 | 13.33 / **24.89** / 30.83 | **1.77** | 1.36 | 1.77 (PASS) | 6 | 250 | **PASS** |
| `perfguard` | 1 | 1822.6 | 114.7 | 11.29 / **11.77** / 20.81 | **1.75** | 1.34 | 1.75 (PASS) | 6 | 250 | **PASS** |
| `pose14` | 1 | 4219.6 | 179.3 | 7.58 / **14.42** / 14.87 | **2.11** | 1.64 | 2.11 (PASS) | 6 | 250 | **PASS** |
| `redact` | 2 | 9105.8 | 391.9 | 21.52 / **31.32** / 54.57 | **2.02** | 1.49 | 2.02 (PASS) | 6 | 350 | **PASS** |
| `regcheck` | 1 | 1533.0 | 114.7 | 8.82 / **9.90** / 29.66 | **1.80** | 1.39 | 1.80 (PASS) | 6 | 250 | **PASS** |
| `rope`* | 1 | 2765.0 | 147.1 | 11.89 / **31.28** / 50.94 | **1.94** | 1.52 | 1.94 (PASS) | 6 | 250 | **PASS** |
| `safetensors` | 1 | 2767.7 | 195.9 | 6.92 / **8.90** / 46.82 | **1.92** | 1.44 | 1.92 (PASS) | 6 | 250 | **PASS** |
| `springpolicy` | 1 | 4264.7 | 163.2 | 6.25 / **8.71** / 19.53 | **2.88** | 2.42 | 2.88 (PASS) | 6 | 250 | **PASS** |
| `statemachine` | 1 | 1893.5 | 114.7 | 3.12 / **7.29** / 8.90 | **1.73** | 1.33 | 1.72 (PASS) | 6 | 250 | **PASS** |
| `temporalflicker` | 1 | 3678.2 | 147.0 | 3.45 / **12.80** / 39.41 | **1.84** | 1.42 | 1.83 (PASS) | 6 | 250 | **PASS** |
| `tilelod` | 1 | 1732.2 | 114.7 | 16.96 / **22.61** / 32.15 | **1.70** | 1.30 | 1.70 (PASS) | 6 | 250 | **PASS** |
| `tokenizer` | 1 | 11741.1 | 600.1 | 6.99 / **10.89** / 12.04 | **3.52** | 2.67 | 3.50 (PASS) | 8 | 250 | **PASS** |
| `weightedaxes` | 1 | 1464.6 | 130.9 | 11.31 / **12.95** / 13.05 | **1.72** | 1.30 | 1.72 (PASS) | 6 | 250 | **PASS** |

> *Compat note: `flowmatch`, `rope` compiled via staged test-only `eq` helper rename under `alien v0.1.2` (upstream `tests/*.aln` untouched; zero `lib/` changes; zero shims needed on Alien v0.1.1 or post-PR #6).*

## 2. 3-Size Rising-Input Memory-Scaling Probes (`n0 < n1 < n2`)

Growth classified by compiled native `alien-perfguard` (`flat`: delta <= max(1 MiB, 5% of p0); `linear`: slope2 <= 1.5x slope1; `superlinear`: slope2 > 1.5x slope1, always fails).

| Package | Input Sizes (`n0 / n1 / n2`) | Unit | Peak RSS `p0 / p1 / p2` (MiB) | Median Wall `t0 / t1 / t2` (ms) | Observed | Expected | RSS Cap (MiB) | Verdict |
|---|---|---|---|---|---|---|---|---|
| `redact` | `4000 / 12000 / 24000` | records (~160B/rec) | 3.27 / 8.42 / 11.97 | 12.85 / 54.77 / 99.31 | `linear` | `linear` | 18 | **PASS** |
| `tokenizer` | `400 / 1000 / 1800` | sentences (~64B/sent) | 4.05 / 7.67 / 8.30 | 9.36 / 13.82 / 11.43 | `linear` | `linear` | 14 | **PASS** |
| `safetensors` | `65536 / 196608 / 393216` | f32 elements (4B/elem) | 2.55 / 4.05 / 6.31 | 10.52 / 7.45 / 15.47 | `linear` | `linear` | 12 | **PASS** |
| `weightedaxes` | `5000 / 20000 / 80000` | 30-axis scorecard evals | 1.67 / 1.67 / 1.67 | 5.16 / 9.76 / 32.81 | `flat` | `flat` | 6 | **PASS** |
| `cropdiff` | `262144 / 589824 / 1048576` | RGBA pixels (side^2) | 3.78 / 6.28 / 9.78 | 14.57 / 16.89 / 28.16 | `linear` | `linear` | 18 | **PASS** |
| `perfguard` | `5000 / 25000 / 100000` | gate evaluations | 1.73 / 1.73 / 1.73 | 4.69 / 9.44 / 36.28 | `flat` | `flat` | 6 | **PASS** |

## 4. Reproduce

```bash
node tools/bench_perf_mem.mjs --check
node tools/bench_perf_mem.mjs --check --write-reports
```
