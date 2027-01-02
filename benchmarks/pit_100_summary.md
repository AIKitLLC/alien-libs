# AIKitLLC/alien-libs — Official K=2 100.00% Alien-PIT Verification Summary

- **Generated**: 2027-01-02T04:21:55.503Z
- **Base Ref**: `merged (cd4da11)` (historical pre-squash snapshot merged in PR #6)
- **Toolchain**: `alien v0.1.1/v0.1.2` | `alien-pit v0.3.0` (`--kinds all`, `--min-score 10000`, `K=2` independent runs per module, non-schemata parallel-stage)
- **Packages Verified**: **19/19** PASS (**30/30** `.aln` library modules)
- **Baseline -> Final Mutation Score**: **7915/10452 (75.77%, 7577 bps, 2531 survived, 6 unviable)** -> **8166/8166 (100.00%, 10,000 bps, 0 survived, 0 unviable, 0 flaky — `KILLED_CONFIRMED`)** (**+24.23% / +2423 bps**, **2531** survivors & **6** unviable mutants eliminated)
- **Pragma Audit**: **0 pragmas across 18/19 packages (29/30 library files)**; 3 independently audited, approved 0-ULP bit-identical `par-min-macs` performance-dispatch lines in `quant/lib/quant/q8.aln` (L344, L387, L389 — 18 suppressed; 0 suppressed in all kernel bodies).
- **Repo-Wide Quality Gates**:
  - `make -j8 test`: **PASS (19/19)**
  - `alien-fmt --check`: **PASS (all `.aln` lib & test files)**
  - Standalone leaf purity (`alien --check-only --caps none --strict-types`): **PASS (19/19)**
  - Dual-GC (`-O2` compiled test binaries under default GC AND `--gc-size 65536`): **PASS (23/23 test binaries)**
  - Hygiene (0 cross-folder imports, 0 host path leaks, `LICENSE-MIT`/`LICENSE-APACHE`/`alien.sexp`/`README.md`/`Makefile` present): **PASS (19/19)**

## Package-Level Before vs. After (K=2 Confirmed)

| Package | Lib Files | Baseline Killed/Total (bps) | Final K=2 Killed+TO/Total (bps) | Surv | Unv | Sup | Flaky | Dual-GC | Gate | Status |
|---|---:|---:|---:|---:|---:|---:|---:|---|---|---|
| `bitwriter` | 1 | 54/59 (9152) | **60/60 (10000)** | 0 | 0 | 0 | 0 | PASS | PASS | KILLED_CONFIRMED |
| `easing` | 1 | 27/30 (10000) | **51/51 (10000)** | 0 | 0 | 0 | 0 | PASS | PASS | KILLED_CONFIRMED |
| `fbank` | 5 | 894/1089 (8209) | **1006/1006 (10000)** | 0 | 0 | 0 | 0 | PASS | PASS | KILLED_CONFIRMED |
| `flowmatch` | 1 | 57/67 (8906) | **66/66 (10000)** | 0 | 0 | 0 | 0 | PASS | PASS | KILLED_CONFIRMED |
| `gaussian` | 1 | 25/55 (4545) | **63/63 (10000)** | 0 | 0 | 0 | 0 | PASS | PASS | KILLED_CONFIRMED |
| `goap` | 1 | 253/314 (8057) | **272/272 (10000)** | 0 | 0 | 0 | 0 | PASS | PASS | KILLED_CONFIRMED |
| `membudget` | 1 | 97/168 (5773) | **128/128 (10000)** | 0 | 0 | 0 | 0 | PASS | PASS | KILLED_CONFIRMED |
| `pitcore` | 1 | 2847/4118 (6913) | **2555/2555 (10000)** | 0 | 0 | 0 | 0 | PASS | PASS | KILLED_CONFIRMED |
| `quant` | 4 | 1550/1639 (9456) | **1528/1528 (10000)** | 0 | 0 | 18 | 0 | PASS | PASS | KILLED_CONFIRMED |
| `redact` | 5 | 683/749 (9118) | **630/630 (10000)** | 0 | 0 | 0 | 0 | PASS | PASS | KILLED_CONFIRMED |
| `rope` | 1 | 65/73 (8904) | **79/79 (10000)** | 0 | 0 | 0 | 0 | PASS | PASS | KILLED_CONFIRMED |
| `safetensors` | 1 | 164/200 (8200) | **193/193 (10000)** | 0 | 0 | 0 | 0 | PASS | PASS | KILLED_CONFIRMED |
| `statbench` | 1 | 115/127 (9055) | **109/109 (10000)** | 0 | 0 | 0 | 0 | PASS | PASS | KILLED_CONFIRMED |
| `subtitle` | 1 | 153/188 (8138) | **198/198 (10000)** | 0 | 0 | 0 | 0 | PASS | PASS | KILLED_CONFIRMED |
| `think` | 1 | 44/49 (8979) | **38/38 (10000)** | 0 | 0 | 0 | 0 | PASS | PASS | KILLED_CONFIRMED |
| `tokenizer` | 1 | 452/941 (4803) | **639/639 (10000)** | 0 | 0 | 0 | 0 | PASS | PASS | KILLED_CONFIRMED |
| `topk` | 1 | 46/50 (9200) | **60/60 (10000)** | 0 | 0 | 0 | 0 | PASS | PASS | KILLED_CONFIRMED |
| `wcag` | 1 | 123/156 (7884) | **151/151 (10000)** | 0 | 0 | 0 | 0 | PASS | PASS | KILLED_CONFIRMED |
| `wer` | 1 | 266/380 (7000) | **340/340 (10000)** | 0 | 0 | 0 | 0 | PASS | PASS | KILLED_CONFIRMED |
| **Total (19/19)** | **30** | **7915/10452 (7577)** | **8166/8166 (10000)** | **0** | **0** | **18*** | **0** | **PASS** | **PASS** | **KILLED_CONFIRMED** |

## Per-File K=2 Mutation Breakdown (All 30 Library Modules)

| Package | File | Baseline (bps) | K=2 Final Killed+TO / Total | Killed | Timeout | Surv | Unv | Sup | Flaky | Score (bps) | Status |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|
| `bitwriter` | `lib/bitwriter.aln` | 54/59 (9152) | **60/60** | 55 | 5 | 0 | 0 | 0 | 0 | 10000 (100.00%) | KILLED_CONFIRMED |
| `easing` | `lib/easing.aln` | 27/30 (10000) | **51/51** | 51 | 0 | 0 | 0 | 0 | 0 | 10000 (100.00%) | KILLED_CONFIRMED |
| `fbank` | `lib/fbank.aln` | 275/379 (7255) | **308/308** | 307 | 1 | 0 | 0 | 0 | 0 | 10000 (100.00%) | KILLED_CONFIRMED |
| `fbank` | `lib/fbank/fft.aln` | 337/354 (9519) | **424/424** | 421 | 3 | 0 | 0 | 0 | 0 | 10000 (100.00%) | KILLED_CONFIRMED |
| `fbank` | `lib/fbank/math.aln` | 51/67 (7611) | **65/65** | 65 | 0 | 0 | 0 | 0 | 0 | 10000 (100.00%) | KILLED_CONFIRMED |
| `fbank` | `lib/fbank/resample.aln` | 142/164 (8658) | **103/103** | 103 | 0 | 0 | 0 | 0 | 0 | 10000 (100.00%) | KILLED_CONFIRMED |
| `fbank` | `lib/fbank/vad.aln` | 89/125 (7120) | **106/106** | 103 | 3 | 0 | 0 | 0 | 0 | 10000 (100.00%) | KILLED_CONFIRMED |
| `flowmatch` | `lib/flowmatch.aln` | 57/67 (8906) | **66/66** | 66 | 0 | 0 | 0 | 0 | 0 | 10000 (100.00%) | KILLED_CONFIRMED |
| `gaussian` | `lib/gaussian.aln` | 25/55 (4545) | **63/63** | 63 | 0 | 0 | 0 | 0 | 0 | 10000 (100.00%) | KILLED_CONFIRMED |
| `goap` | `lib/goap.aln` | 253/314 (8057) | **272/272** | 258 | 14 | 0 | 0 | 0 | 0 | 10000 (100.00%) | KILLED_CONFIRMED |
| `membudget` | `lib/membudget.aln` | 97/168 (5773) | **128/128** | 124 | 4 | 0 | 0 | 0 | 0 | 10000 (100.00%) | KILLED_CONFIRMED |
| `pitcore` | `lib/pitcore.aln` | 2847/4118 (6913) | **2555/2555** | 2386 | 169 | 0 | 0 | 0 | 0 | 10000 (100.00%) | KILLED_CONFIRMED |
| `quant` | `lib/quant.aln` | 0/0 (10000) | **0/0** | 0 | 0 | 0 | 0 | 0 | 0 | 10000 (100.00%) | KILLED_CONFIRMED |
| `quant` | `lib/quant/nf4.aln` | 337/359 (9387) | **350/350** | 350 | 0 | 0 | 0 | 0 | 0 | 10000 (100.00%) | KILLED_CONFIRMED |
| `quant` | `lib/quant/q4.aln` | 815/846 (9633) | **792/792** | 792 | 0 | 0 | 0 | 0 | 0 | 10000 (100.00%) | KILLED_CONFIRMED |
| `quant` | `lib/quant/q8.aln` | 398/434 (9170) | **386/386** | 385 | 1 | 0 | 0 | 18 | 0 | 10000 (100.00%) | KILLED_CONFIRMED |
| `redact` | `lib/redact.aln` | 35/55 (6363) | **25/25** | 21 | 4 | 0 | 0 | 0 | 0 | 10000 (100.00%) | KILLED_CONFIRMED |
| `redact` | `lib/redact/ip_text.aln` | 135/147 (9183) | **124/124** | 114 | 10 | 0 | 0 | 0 | 0 | 10000 (100.00%) | KILLED_CONFIRMED |
| `redact` | `lib/redact/pan_luhn.aln` | 77/77 (10000) | **78/78** | 77 | 1 | 0 | 0 | 0 | 0 | 10000 (100.00%) | KILLED_CONFIRMED |
| `redact` | `lib/redact/pii_scan.aln` | 200/216 (9259) | **183/183** | 176 | 7 | 0 | 0 | 0 | 0 | 10000 (100.00%) | KILLED_CONFIRMED |
| `redact` | `lib/redact/secret_scan.aln` | 236/254 (9291) | **220/220** | 202 | 18 | 0 | 0 | 0 | 0 | 10000 (100.00%) | KILLED_CONFIRMED |
| `rope` | `lib/rope.aln` | 65/73 (8904) | **79/79** | 79 | 0 | 0 | 0 | 0 | 0 | 10000 (100.00%) | KILLED_CONFIRMED |
| `safetensors` | `lib/safetensors.aln` | 164/200 (8200) | **193/193** | 191 | 2 | 0 | 0 | 0 | 0 | 10000 (100.00%) | KILLED_CONFIRMED |
| `statbench` | `lib/statbench.aln` | 115/127 (9055) | **109/109** | 103 | 6 | 0 | 0 | 0 | 0 | 10000 (100.00%) | KILLED_CONFIRMED |
| `subtitle` | `lib/subtitle.aln` | 153/188 (8138) | **198/198** | 192 | 6 | 0 | 0 | 0 | 0 | 10000 (100.00%) | KILLED_CONFIRMED |
| `think` | `lib/think.aln` | 44/49 (8979) | **38/38** | 36 | 2 | 0 | 0 | 0 | 0 | 10000 (100.00%) | KILLED_CONFIRMED |
| `tokenizer` | `lib/tokenizer.aln` | 452/941 (4803) | **639/639** | 594 | 45 | 0 | 0 | 0 | 0 | 10000 (100.00%) | KILLED_CONFIRMED |
| `topk` | `lib/topk.aln` | 46/50 (9200) | **60/60** | 58 | 2 | 0 | 0 | 0 | 0 | 10000 (100.00%) | KILLED_CONFIRMED |
| `wcag` | `lib/wcag.aln` | 123/156 (7884) | **151/151** | 151 | 0 | 0 | 0 | 0 | 0 | 10000 (100.00%) | KILLED_CONFIRMED |
| `wer` | `lib/wer.aln` | 266/380 (7000) | **340/340** | 324 | 16 | 0 | 0 | 0 | 0 | 10000 (100.00%) | KILLED_CONFIRMED |

## Reproducibility

```bash
# Full 19-package verification gate (alien-fmt, standalone --caps none --strict-types, make test, Dual-GC, hygiene, K=2 100.00% alien-pit):
node tools/run_alien_pit_all.mjs --full-gate --k-runs 2 --min-score 10000 --jobs 6 --timeout 20

# Single-package fast verification:
node tools/run_alien_pit_all.mjs --pkg topk --full-gate --k-runs 2 --min-score 10000 --jobs 6
```
