# AIKitLLC/alien-libs — Official 24-Package K=2 100.00% Alien-PIT & Leaf Purity Verification Summary

- **Generated**: 2027-01-02T09:58:04.274Z
- **Base Ref -> Current**: `04ad6eb` -> `merged@cd4da11` (historical pre-squash snapshot merged in PR #6)
- **Toolchain**: `alien v0.1.2` | `alien-pit 0.3.0` (`--kinds all`, `--min-score 10000`, `K=2` independent runs per module, non-schemata parallel-stage)
- **Packages Verified**: **24/24** PASS (**89/89** `.aln` library modules: **58** standalone zero-import leaves, **5** stdlib-only leaves, **26** facades/internal; **20,808** total lib LOC)
- **K=2 Verification Coverage**: **72** newly created/modified modules freshly K=2 verified in this drive + **17** `git diff 04ad6eb` byte-identical untouched modules verified K=2 at `04ad6eb`
- **04ad6eb Baseline -> Final K=2 Mutation Score**: **9280/9307 (99.70%, 9970 bps, 27 survived)** -> **12308/12308 (100.00%, 10,000 bps, 0 survived, 0 unviable, 0 flaky — `KILLED_CONFIRMED`)**
- **Pragma Audit**: **0 pragmas on ALL 88/89 modules (and 0 pragmas on all new/split/Run-3/Wave-1 code)**; only the 3 pre-existing audited 0-ULP `par-min-macs` dispatch lines in untouched `quant/lib/quant/q8.aln` (18 suppressed).
- **Repo-Wide Quality Gates (24/24 PASS)**:
  - `tools/verify_leaves.mjs`: **24/24 PASS** (`alien-fmt --check` 24/24, isolated `--caps none --strict-types` leaf purity 24/24, `make check && make test` 24/24)
  - **Triple-GC (`-O2` binaries)**: `default` **24/24**, `--gc-size 65536` **24/24**, `--gc-size 16384` **24/24**
  - **Hygiene**: **0** cross-folder imports, **0** host-home path leaks, all package metadata files present

## Package-Level Summary (24/24 K=2 Confirmed)

| Package | Libs (0-imp/std/fac) | LOC | 04ad6eb Base (bps) | Final K=2 Killed+TO/Total (bps) | Surv | Unv | Sup | Flaky | Triple-GC | Purity | Status |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---|---|---|
| `bitwriter` | 2 (1/0/1) | 259 | 60/60 (10000) | **184/184 (10000)** | 0 | 0 | 0 | 0 | PASS (def/64K/16K) | PASS | KILLED_CONFIRMED |
| `coreprinciples` | 5 (4/0/1) | 484 | 173/175 (9885) | **206/206 (10000)** | 0 | 0 | 0 | 0 | PASS (def/64K/16K) | PASS | KILLED_CONFIRMED |
| `cropdiff` | 5 (4/0/1) | 615 | 297/306 (9705) | **331/331 (10000)** | 0 | 0 | 0 | 0 | PASS (def/64K/16K) | PASS | KILLED_CONFIRMED |
| `easing` | 2 (1/0/1) | 198 | 51/51 (10000) | **146/146 (10000)** | 0 | 0 | 0 | 0 | PASS (def/64K/16K) | PASS | KILLED_CONFIRMED |
| `fbank` | 7 (3/1/3) | 1337 | 1006/1006 (10000) | **1125/1125 (10000)** | 0 | 0 | 0 | 0 | PASS (def/64K/16K) | PASS | KILLED_CONFIRMED |
| `flowmatch` | 1 (0/1/0) | 75 | 66/66 (10000) | **66/66 (10000)** | 0 | 0 | 0 | 0 | PASS (def/64K/16K) | PASS | KILLED_CONFIRMED |
| `gaussian` | 1 (0/1/0) | 44 | 63/63 (10000) | **63/63 (10000)** | 0 | 0 | 0 | 0 | PASS (def/64K/16K) | PASS | KILLED_CONFIRMED |
| `goap` | 1 (1/0/0) | 558 | 272/272 (10000) | **272/272 (10000)** | 0 | 0 | 0 | 0 | PASS (def/64K/16K) | PASS | KILLED_CONFIRMED |
| `isodiorama` | 5 (4/0/1) | 444 | 184/191 (9633) | **279/279 (10000)** | 0 | 0 | 0 | 0 | PASS (def/64K/16K) | PASS | KILLED_CONFIRMED |
| `membudget` | 1 (1/0/0) | 314 | 128/128 (10000) | **128/128 (10000)** | 0 | 0 | 0 | 0 | PASS (def/64K/16K) | PASS | KILLED_CONFIRMED |
| `pitcore` | 9 (2/0/7) | 5867 | 2555/2555 (10000) | **2576/2576 (10000)** | 0 | 0 | 0 | 0 | PASS (def/64K/16K) | PASS | KILLED_CONFIRMED |
| `pose14` | 4 (3/0/1) | 511 | 268/275 (9745) | **375/375 (10000)** | 0 | 0 | 0 | 0 | PASS (def/64K/16K) | PASS | KILLED_CONFIRMED |
| `quant` | 5 (4/0/1) | 2411 | 1528/1528 (10000) | **1610/1610 (10000)** | 0 | 0 | 18 | 0 | PASS (def/64K/16K) | PASS | KILLED_CONFIRMED |
| `redact` | 8 (7/0/1) | 1144 | 630/630 (10000) | **882/882 (10000)** | 0 | 0 | 0 | 0 | PASS (def/64K/16K) | PASS | KILLED_CONFIRMED |
| `rope` | 1 (0/1/0) | 93 | 79/79 (10000) | **79/79 (10000)** | 0 | 0 | 0 | 0 | PASS (def/64K/16K) | PASS | KILLED_CONFIRMED |
| `safetensors` | 3 (2/0/1) | 829 | 193/193 (10000) | **468/468 (10000)** | 0 | 0 | 0 | 0 | PASS (def/64K/16K) | PASS | KILLED_CONFIRMED |
| `statbench` | 4 (3/0/1) | 839 | 109/109 (10000) | **517/517 (10000)** | 0 | 0 | 0 | 0 | PASS (def/64K/16K) | PASS | KILLED_CONFIRMED |
| `subtitle` | 4 (3/0/1) | 903 | 198/198 (10000) | **512/512 (10000)** | 0 | 0 | 0 | 0 | PASS (def/64K/16K) | PASS | KILLED_CONFIRMED |
| `think` | 1 (1/0/0) | 164 | 38/38 (10000) | **38/38 (10000)** | 0 | 0 | 0 | 0 | PASS (def/64K/16K) | PASS | KILLED_CONFIRMED |
| `tokenizer` | 5 (3/1/1) | 1634 | 639/639 (10000) | **861/861 (10000)** | 0 | 0 | 0 | 0 | PASS (def/64K/16K) | PASS | KILLED_CONFIRMED |
| `topk` | 2 (1/0/1) | 299 | 60/60 (10000) | **154/154 (10000)** | 0 | 0 | 0 | 0 | PASS (def/64K/16K) | PASS | KILLED_CONFIRMED |
| `wcag` | 4 (3/0/1) | 527 | 151/151 (10000) | **570/570 (10000)** | 0 | 0 | 0 | 0 | PASS (def/64K/16K) | PASS | KILLED_CONFIRMED |
| `weightedaxes` | 4 (3/0/1) | 329 | 192/194 (9896) | **255/255 (10000)** | 0 | 0 | 0 | 0 | PASS (def/64K/16K) | PASS | KILLED_CONFIRMED |
| `wer` | 5 (4/0/1) | 930 | 340/340 (10000) | **611/611 (10000)** | 0 | 0 | 0 | 0 | PASS (def/64K/16K) | PASS | KILLED_CONFIRMED |
| **Total (24/24)** | **89 (58/5/26)** | **20808** | **9280/9307 (9970)** | **12308/12308 (10000)** | **0** | **0** | **18*** | **0** | **24/24/24 PASS** | **24/24 PASS** | **KILLED_CONFIRMED** |

## Per-File K=2 Mutation Breakdown (All 89 Library Modules)

| Package | File | Kind | LOC | K=2 Killed+TO / Total | Killed | Timeout | Surv | Unv | Sup | Flaky | Score (bps) | Origin | Status |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|---|
| `bitwriter` | `lib/bitwriter.aln` | package-facade | 107 | **60/60** | 56 | 4 | 0 | 0 | 0 | 0 | 10000 (100.00%) | fresh-K2 | KILLED_CONFIRMED |
| `bitwriter` | `lib/bitwriter/bitreader.aln` | zero-import-leaf | 152 | **124/124** | 124 | 0 | 0 | 0 | 0 | 0 | 10000 (100.00%) | fresh-K2 | KILLED_CONFIRMED |
| `coreprinciples` | `lib/coreprinciples.aln` | package-facade | 130 | **8/8** | 8 | 0 | 0 | 0 | 0 | 0 | 10000 (100.00%) | fresh-K2 | KILLED_CONFIRMED |
| `coreprinciples` | `lib/coreprinciples/doctrine.aln` | zero-import-leaf | 79 | **41/41** | 41 | 0 | 0 | 0 | 0 | 0 | 10000 (100.00%) | fresh-K2 | KILLED_CONFIRMED |
| `coreprinciples` | `lib/coreprinciples/envelope.aln` | zero-import-leaf | 78 | **15/15** | 15 | 0 | 0 | 0 | 0 | 0 | 10000 (100.00%) | fresh-K2 | KILLED_CONFIRMED |
| `coreprinciples` | `lib/coreprinciples/gate.aln` | zero-import-leaf | 124 | **93/93** | 93 | 0 | 0 | 0 | 0 | 0 | 10000 (100.00%) | fresh-K2 | KILLED_CONFIRMED |
| `coreprinciples` | `lib/coreprinciples/hash.aln` | zero-import-leaf | 73 | **49/49** | 49 | 0 | 0 | 0 | 0 | 0 | 10000 (100.00%) | fresh-K2 | KILLED_CONFIRMED |
| `cropdiff` | `lib/cropdiff.aln` | package-facade | 151 | **2/2** | 2 | 0 | 0 | 0 | 0 | 0 | 10000 (100.00%) | fresh-K2 | KILLED_CONFIRMED |
| `cropdiff` | `lib/cropdiff/guards.aln` | zero-import-leaf | 84 | **72/72** | 69 | 3 | 0 | 0 | 0 | 0 | 10000 (100.00%) | fresh-K2 | KILLED_CONFIRMED |
| `cropdiff` | `lib/cropdiff/metrics.aln` | zero-import-leaf | 200 | **203/203** | 200 | 3 | 0 | 0 | 0 | 0 | 10000 (100.00%) | fresh-K2 | KILLED_CONFIRMED |
| `cropdiff` | `lib/cropdiff/svg.aln` | zero-import-leaf | 80 | **20/20** | 20 | 0 | 0 | 0 | 0 | 0 | 10000 (100.00%) | fresh-K2 | KILLED_CONFIRMED |
| `cropdiff` | `lib/cropdiff/verdict.aln` | zero-import-leaf | 100 | **34/34** | 34 | 0 | 0 | 0 | 0 | 0 | 10000 (100.00%) | fresh-K2 | KILLED_CONFIRMED |
| `easing` | `lib/easing.aln` | package-facade | 76 | **51/51** | 51 | 0 | 0 | 0 | 0 | 0 | 10000 (100.00%) | fresh-K2 | KILLED_CONFIRMED |
| `easing` | `lib/easing/bezier.aln` | zero-import-leaf | 122 | **95/95** | 93 | 2 | 0 | 0 | 0 | 0 | 10000 (100.00%) | fresh-K2 | KILLED_CONFIRMED |
| `fbank` | `lib/fbank.aln` | package-facade | 358 | **308/308** | 307 | 1 | 0 | 0 | 0 | 0 | 10000 (100.00%) | fresh-K2 | KILLED_CONFIRMED |
| `fbank` | `lib/fbank/deltas.aln` | zero-import-leaf | 156 | **92/92** | 90 | 2 | 0 | 0 | 0 | 0 | 10000 (100.00%) | fresh-K2 | KILLED_CONFIRMED |
| `fbank` | `lib/fbank/fft.aln` | internal-composed | 394 | **424/424** | 421 | 3 | 0 | 0 | 0 | 0 | 10000 (100.00%) | 04ad6eb-K2 | KILLED_CONFIRMED |
| `fbank` | `lib/fbank/math.aln` | stdlib-only-leaf | 128 | **65/65** | 65 | 0 | 0 | 0 | 0 | 0 | 10000 (100.00%) | 04ad6eb-K2 | KILLED_CONFIRMED |
| `fbank` | `lib/fbank/resample.aln` | internal-composed | 121 | **103/103** | 103 | 0 | 0 | 0 | 0 | 0 | 10000 (100.00%) | 04ad6eb-K2 | KILLED_CONFIRMED |
| `fbank` | `lib/fbank/vad.aln` | zero-import-leaf | 107 | **106/106** | 103 | 3 | 0 | 0 | 0 | 0 | 10000 (100.00%) | 04ad6eb-K2 | KILLED_CONFIRMED |
| `fbank` | `lib/fbank/windows.aln` | zero-import-leaf | 73 | **27/27** | 27 | 0 | 0 | 0 | 0 | 0 | 10000 (100.00%) | fresh-K2 | KILLED_CONFIRMED |
| `flowmatch` | `lib/flowmatch.aln` | stdlib-only-leaf | 75 | **66/66** | 66 | 0 | 0 | 0 | 0 | 0 | 10000 (100.00%) | 04ad6eb-K2 | KILLED_CONFIRMED |
| `gaussian` | `lib/gaussian.aln` | stdlib-only-leaf | 44 | **63/63** | 63 | 0 | 0 | 0 | 0 | 0 | 10000 (100.00%) | 04ad6eb-K2 | KILLED_CONFIRMED |
| `goap` | `lib/goap.aln` | zero-import-leaf | 558 | **272/272** | 258 | 14 | 0 | 0 | 0 | 0 | 10000 (100.00%) | 04ad6eb-K2 | KILLED_CONFIRMED |
| `isodiorama` | `lib/isodiorama.aln` | package-facade | 124 | **0/0** | 0 | 0 | 0 | 0 | 0 | 0 | 10000 (100.00%) | fresh-K2 | KILLED_CONFIRMED |
| `isodiorama` | `lib/isodiorama/camera.aln` | zero-import-leaf | 82 | **93/93** | 93 | 0 | 0 | 0 | 0 | 0 | 10000 (100.00%) | fresh-K2 | KILLED_CONFIRMED |
| `isodiorama` | `lib/isodiorama/cull.aln` | zero-import-leaf | 79 | **49/49** | 49 | 0 | 0 | 0 | 0 | 0 | 10000 (100.00%) | fresh-K2 | KILLED_CONFIRMED |
| `isodiorama` | `lib/isodiorama/picking.aln` | zero-import-leaf | 79 | **78/78** | 78 | 0 | 0 | 0 | 0 | 0 | 10000 (100.00%) | fresh-K2 | KILLED_CONFIRMED |
| `isodiorama` | `lib/isodiorama/vec3.aln` | zero-import-leaf | 80 | **59/59** | 59 | 0 | 0 | 0 | 0 | 0 | 10000 (100.00%) | fresh-K2 | KILLED_CONFIRMED |
| `membudget` | `lib/membudget.aln` | zero-import-leaf | 314 | **128/128** | 124 | 4 | 0 | 0 | 0 | 0 | 10000 (100.00%) | 04ad6eb-K2 | KILLED_CONFIRMED |
| `pitcore` | `lib/pitcore.aln` | package-facade | 271 | **0/0** | 0 | 0 | 0 | 0 | 0 | 0 | 10000 (100.00%) | fresh-K2 | KILLED_CONFIRMED |
| `pitcore` | `lib/pitcore/diff.aln` | internal-composed | 825 | **533/533** | 512 | 21 | 0 | 0 | 0 | 0 | 10000 (100.00%) | fresh-K2 | KILLED_CONFIRMED |
| `pitcore` | `lib/pitcore/hotspot.aln` | zero-import-leaf | 65 | **21/21** | 21 | 0 | 0 | 0 | 0 | 0 | 10000 (100.00%) | fresh-K2 | KILLED_CONFIRMED |
| `pitcore` | `lib/pitcore/mutators.aln` | internal-composed | 1326 | **590/590** | 551 | 39 | 0 | 0 | 0 | 0 | 10000 (100.00%) | fresh-K2 | KILLED_CONFIRMED |
| `pitcore` | `lib/pitcore/report.aln` | internal-composed | 1078 | **425/425** | 398 | 27 | 0 | 0 | 0 | 0 | 10000 (100.00%) | fresh-K2 | KILLED_CONFIRMED |
| `pitcore` | `lib/pitcore/report_fmt.aln` | internal-composed | 569 | **223/223** | 218 | 5 | 0 | 0 | 0 | 0 | 10000 (100.00%) | fresh-K2 | KILLED_CONFIRMED |
| `pitcore` | `lib/pitcore/schemata.aln` | internal-composed | 237 | **82/82** | 80 | 2 | 0 | 0 | 0 | 0 | 10000 (100.00%) | fresh-K2 | KILLED_CONFIRMED |
| `pitcore` | `lib/pitcore/sexpr.aln` | internal-composed | 956 | **506/506** | 441 | 65 | 0 | 0 | 0 | 0 | 10000 (100.00%) | fresh-K2 | KILLED_CONFIRMED |
| `pitcore` | `lib/pitcore/types.aln` | zero-import-leaf | 540 | **196/196** | 186 | 10 | 0 | 0 | 0 | 0 | 10000 (100.00%) | fresh-K2 | KILLED_CONFIRMED |
| `pose14` | `lib/pose14.aln` | package-facade | 254 | **190/190** | 188 | 2 | 0 | 0 | 0 | 0 | 10000 (100.00%) | fresh-K2 | KILLED_CONFIRMED |
| `pose14` | `lib/pose14/audit.aln` | zero-import-leaf | 68 | **36/36** | 36 | 0 | 0 | 0 | 0 | 0 | 10000 (100.00%) | fresh-K2 | KILLED_CONFIRMED |
| `pose14` | `lib/pose14/geom.aln` | zero-import-leaf | 102 | **99/99** | 99 | 0 | 0 | 0 | 0 | 0 | 10000 (100.00%) | fresh-K2 | KILLED_CONFIRMED |
| `pose14` | `lib/pose14/rom.aln` | zero-import-leaf | 87 | **50/50** | 50 | 0 | 0 | 0 | 0 | 0 | 10000 (100.00%) | fresh-K2 | KILLED_CONFIRMED |
| `quant` | `lib/quant.aln` | package-facade | 40 | **0/0** | 0 | 0 | 0 | 0 | 0 | 0 | 10000 (100.00%) | fresh-K2 | KILLED_CONFIRMED |
| `quant` | `lib/quant/metrics.aln` | zero-import-leaf | 233 | **82/82** | 82 | 0 | 0 | 0 | 0 | 0 | 10000 (100.00%) | fresh-K2 | KILLED_CONFIRMED |
| `quant` | `lib/quant/nf4.aln` | zero-import-leaf | 613 | **350/350** | 350 | 0 | 0 | 0 | 0 | 0 | 10000 (100.00%) | 04ad6eb-K2 | KILLED_CONFIRMED |
| `quant` | `lib/quant/q4.aln` | zero-import-leaf | 1088 | **792/792** | 792 | 0 | 0 | 0 | 0 | 0 | 10000 (100.00%) | 04ad6eb-K2 | KILLED_CONFIRMED |
| `quant` | `lib/quant/q8.aln` | zero-import-leaf | 437 | **386/386** | 385 | 1 | 0 | 0 | 18 | 0 | 10000 (100.00%) | 04ad6eb-K2 | KILLED_CONFIRMED |
| `redact` | `lib/redact.aln` | package-facade | 205 | **52/52** | 31 | 21 | 0 | 0 | 0 | 0 | 10000 (100.00%) | fresh-K2 | KILLED_CONFIRMED |
| `redact` | `lib/redact/entropy.aln` | zero-import-leaf | 159 | **141/141** | 138 | 3 | 0 | 0 | 0 | 0 | 10000 (100.00%) | fresh-K2 | KILLED_CONFIRMED |
| `redact` | `lib/redact/ip_text.aln` | zero-import-leaf | 104 | **124/124** | 114 | 10 | 0 | 0 | 0 | 0 | 10000 (100.00%) | 04ad6eb-K2 | KILLED_CONFIRMED |
| `redact` | `lib/redact/pan_luhn.aln` | zero-import-leaf | 63 | **78/78** | 77 | 1 | 0 | 0 | 0 | 0 | 10000 (100.00%) | 04ad6eb-K2 | KILLED_CONFIRMED |
| `redact` | `lib/redact/pii_scan.aln` | zero-import-leaf | 157 | **183/183** | 176 | 7 | 0 | 0 | 0 | 0 | 10000 (100.00%) | 04ad6eb-K2 | KILLED_CONFIRMED |
| `redact` | `lib/redact/secret_scan.aln` | zero-import-leaf | 236 | **220/220** | 202 | 18 | 0 | 0 | 0 | 0 | 10000 (100.00%) | 04ad6eb-K2 | KILLED_CONFIRMED |
| `redact` | `lib/redact/spans.aln` | zero-import-leaf | 126 | **45/45** | 45 | 0 | 0 | 0 | 0 | 0 | 10000 (100.00%) | fresh-K2 | KILLED_CONFIRMED |
| `redact` | `lib/redact/stream.aln` | zero-import-leaf | 94 | **39/39** | 39 | 0 | 0 | 0 | 0 | 0 | 10000 (100.00%) | fresh-K2 | KILLED_CONFIRMED |
| `rope` | `lib/rope.aln` | stdlib-only-leaf | 93 | **79/79** | 79 | 0 | 0 | 0 | 0 | 0 | 10000 (100.00%) | 04ad6eb-K2 | KILLED_CONFIRMED |
| `safetensors` | `lib/safetensors.aln` | package-facade | 339 | **193/193** | 191 | 2 | 0 | 0 | 0 | 0 | 10000 (100.00%) | fresh-K2 | KILLED_CONFIRMED |
| `safetensors` | `lib/safetensors/dtypes.aln` | zero-import-leaf | 209 | **128/128** | 128 | 0 | 0 | 0 | 0 | 0 | 10000 (100.00%) | fresh-K2 | KILLED_CONFIRMED |
| `safetensors` | `lib/safetensors/metadata.aln` | zero-import-leaf | 281 | **147/147** | 143 | 4 | 0 | 0 | 0 | 0 | 10000 (100.00%) | fresh-K2 | KILLED_CONFIRMED |
| `statbench` | `lib/statbench.aln` | package-facade | 309 | **109/109** | 103 | 6 | 0 | 0 | 0 | 0 | 10000 (100.00%) | fresh-K2 | KILLED_CONFIRMED |
| `statbench` | `lib/statbench/effect.aln` | zero-import-leaf | 162 | **143/143** | 137 | 6 | 0 | 0 | 0 | 0 | 10000 (100.00%) | fresh-K2 | KILLED_CONFIRMED |
| `statbench` | `lib/statbench/ranks.aln` | zero-import-leaf | 178 | **129/129** | 124 | 5 | 0 | 0 | 0 | 0 | 10000 (100.00%) | fresh-K2 | KILLED_CONFIRMED |
| `statbench` | `lib/statbench/welford.aln` | zero-import-leaf | 190 | **136/136** | 132 | 4 | 0 | 0 | 0 | 0 | 10000 (100.00%) | fresh-K2 | KILLED_CONFIRMED |
| `subtitle` | `lib/subtitle.aln` | package-facade | 458 | **214/214** | 208 | 6 | 0 | 0 | 0 | 0 | 10000 (100.00%) | fresh-K2 | KILLED_CONFIRMED |
| `subtitle` | `lib/subtitle/ass.aln` | zero-import-leaf | 114 | **52/52** | 51 | 1 | 0 | 0 | 0 | 0 | 10000 (100.00%) | fresh-K2 | KILLED_CONFIRMED |
| `subtitle` | `lib/subtitle/parser.aln` | zero-import-leaf | 206 | **175/175** | 164 | 11 | 0 | 0 | 0 | 0 | 10000 (100.00%) | fresh-K2 | KILLED_CONFIRMED |
| `subtitle` | `lib/subtitle/sync.aln` | zero-import-leaf | 125 | **71/71** | 69 | 2 | 0 | 0 | 0 | 0 | 10000 (100.00%) | fresh-K2 | KILLED_CONFIRMED |
| `think` | `lib/think.aln` | zero-import-leaf | 164 | **38/38** | 36 | 2 | 0 | 0 | 0 | 0 | 10000 (100.00%) | 04ad6eb-K2 | KILLED_CONFIRMED |
| `tokenizer` | `lib/tokenizer.aln` | package-facade | 700 | **261/261** | 248 | 13 | 0 | 0 | 0 | 0 | 10000 (100.00%) | fresh-K2 | KILLED_CONFIRMED |
| `tokenizer` | `lib/tokenizer/bpe.aln` | zero-import-leaf | 429 | **307/307** | 283 | 24 | 0 | 0 | 0 | 0 | 10000 (100.00%) | fresh-K2 | KILLED_CONFIRMED |
| `tokenizer` | `lib/tokenizer/chat.aln` | zero-import-leaf | 45 | **4/4** | 4 | 0 | 0 | 0 | 0 | 0 | 10000 (100.00%) | fresh-K2 | KILLED_CONFIRMED |
| `tokenizer` | `lib/tokenizer/trie.aln` | zero-import-leaf | 187 | **80/80** | 75 | 5 | 0 | 0 | 0 | 0 | 10000 (100.00%) | fresh-K2 | KILLED_CONFIRMED |
| `tokenizer` | `lib/tokenizer/utf8_cls.aln` | stdlib-only-leaf | 273 | **209/209** | 192 | 17 | 0 | 0 | 0 | 0 | 10000 (100.00%) | fresh-K2 | KILLED_CONFIRMED |
| `topk` | `lib/topk.aln` | package-facade | 96 | **60/60** | 57 | 3 | 0 | 0 | 0 | 0 | 10000 (100.00%) | fresh-K2 | KILLED_CONFIRMED |
| `topk` | `lib/topk/streaming.aln` | zero-import-leaf | 203 | **94/94** | 90 | 4 | 0 | 0 | 0 | 0 | 10000 (100.00%) | fresh-K2 | KILLED_CONFIRMED |
| `wcag` | `lib/wcag.aln` | package-facade | 174 | **151/151** | 151 | 0 | 0 | 0 | 0 | 0 | 10000 (100.00%) | fresh-K2 | KILLED_CONFIRMED |
| `wcag` | `lib/wcag/alpha.aln` | zero-import-leaf | 111 | **171/171** | 171 | 0 | 0 | 0 | 0 | 0 | 10000 (100.00%) | fresh-K2 | KILLED_CONFIRMED |
| `wcag` | `lib/wcag/apca.aln` | zero-import-leaf | 145 | **111/111** | 111 | 0 | 0 | 0 | 0 | 0 | 10000 (100.00%) | fresh-K2 | KILLED_CONFIRMED |
| `wcag` | `lib/wcag/autofix.aln` | zero-import-leaf | 97 | **137/137** | 133 | 4 | 0 | 0 | 0 | 0 | 10000 (100.00%) | fresh-K2 | KILLED_CONFIRMED |
| `weightedaxes` | `lib/weightedaxes.aln` | package-facade | 66 | **0/0** | 0 | 0 | 0 | 0 | 0 | 0 | 10000 (100.00%) | fresh-K2 | KILLED_CONFIRMED |
| `weightedaxes` | `lib/weightedaxes/profiles.aln` | zero-import-leaf | 87 | **46/46** | 46 | 0 | 0 | 0 | 0 | 0 | 10000 (100.00%) | fresh-K2 | KILLED_CONFIRMED |
| `weightedaxes` | `lib/weightedaxes/ranking.aln` | zero-import-leaf | 60 | **62/62** | 62 | 0 | 0 | 0 | 0 | 0 | 10000 (100.00%) | fresh-K2 | KILLED_CONFIRMED |
| `weightedaxes` | `lib/weightedaxes/scoring.aln` | zero-import-leaf | 116 | **147/147** | 147 | 0 | 0 | 0 | 0 | 0 | 10000 (100.00%) | fresh-K2 | KILLED_CONFIRMED |
| `wer` | `lib/wer.aln` | package-facade | 280 | **66/66** | 66 | 0 | 0 | 0 | 0 | 0 | 10000 (100.00%) | fresh-K2 | KILLED_CONFIRMED |
| `wer` | `lib/wer/levenshtein.aln` | zero-import-leaf | 268 | **233/233** | 232 | 1 | 0 | 0 | 0 | 0 | 10000 (100.00%) | fresh-K2 | KILLED_CONFIRMED |
| `wer` | `lib/wer/normalize.aln` | zero-import-leaf | 77 | **65/65** | 64 | 1 | 0 | 0 | 0 | 0 | 10000 (100.00%) | fresh-K2 | KILLED_CONFIRMED |
| `wer` | `lib/wer/stats.aln` | zero-import-leaf | 172 | **94/94** | 89 | 5 | 0 | 0 | 0 | 0 | 10000 (100.00%) | fresh-K2 | KILLED_CONFIRMED |
| `wer` | `lib/wer/utf8.aln` | zero-import-leaf | 133 | **153/153** | 141 | 12 | 0 | 0 | 0 | 0 | 10000 (100.00%) | fresh-K2 | KILLED_CONFIRMED |

## Reproducibility

```bash
# Leaf purity, alien-fmt, make check/test, Triple-GC (default / 64K / 16K) & hygiene across all 24 packages:
node tools/verify_leaves.mjs --pkg-concurrency 4

# Interleaved ABBA speed, compile, binary size, RSS/peak-memory & GC-64K/16K regression gate vs 04ad6eb:
node tools/bench_perf_mem.mjs --compare-ref 04ad6eb --runs 7 --gc-runs 3

# Official K=2 100.00% alien-pit verification gate:
node tools/run_alien_pit_all.mjs --full-gate --k-runs 2 --min-score 10000 --jobs 6 --timeout 20
```
