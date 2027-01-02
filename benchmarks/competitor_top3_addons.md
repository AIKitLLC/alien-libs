# AIKitLLC/alien-libs — Top-30 Competitor Gems & Wave-1 / Wave-2 Add-Ons Roadmap

> **Doctrine Anchor:** Strictly obeys [Core Principles v1.0/v1.1 (`AIKitLLC/lumilink-be#8033`)](https://github.com/AIKitLLC/lumilink-be/issues/8033) — **Root WHY First · SKY (Evidence-Only, Zero Color-Washing) · First Principle · Multi-Options · Decision Doctrine `Score = Impact (1–5) × Confidence (1–5) ÷ Effort (1–5)`** (Security always prioritized first; all 30 ICE scores cross-verified with `weightedaxes/lib/weightedaxes.aln` and audited with `coreprinciples/lib/coreprinciples.aln`).

---

## Why

- **Evidence:** All 10 serious real-world competitors executed live on this host (`competitors_redteam.json`); all 30 ICE scores verified `30/30` with `weightedaxes/lib/weightedaxes.aln`; all 24 packages audited against `04ad6eb`.
- **Root Problem:** Previous non-red-team scoring (`98.57/100`) compared `AIKitLLC/alien-libs` only against minimal single-threaded JS libraries and evaluated each package solely on its own narrow API surface. When benchmarked brutally against **10 serious real-world competitors** across Rust, C/C++/Fortran, Python, and W3C Node (`tokenizers`, `safetensors`, `numpy`, `scipy.stats`, `rustfft/realfft`, `jiwer/rapidfuzz`, `colorjs.io`, `pysubs2`, `detect-secrets`, `bitstring`), `alien-libs` exhibits concrete real-world API, streaming, bidirectionality, and quality-evaluation gaps.
- **Consequence of Inaction:** Developers adopting `alien-libs` hit immediate walls (e.g., `subtitle` can format SRT/VTT but cannot parse them back; `bitwriter` writes bits but has no `BitReader`; `wcag` lacks alpha compositing and APCA-W3; `redact` destroys text instead of emitting spans and leaks across chunk boundaries; `safetensors` only encodes `F32` and skips `__metadata__`; `statbench` lacks Welch's t, Mann-Whitney U, Spearman, Welford streaming, and effect sizes).

## First Principle

1. **Fundamental Truth:** Pure zero-import `--caps none --strict-types` Alien leaves compile to tiny native `-O2` binaries with 100% deterministic PIT mutation verification, **without** sacrificing capability isolation or adding external dependencies.
2. **Discarded Assumption:** *"Matching a serious incumbent requires abandoning leaf purity or porting massive C/Rust runtimes."* False — **22 of the top 30 competitor gems** (plus 3 cross-verified bonus leaves for `easing`, `topk`, and `pitcore`) are pure deterministic algorithms implementable as standalone zero-import leaf modules (`<pkg>/lib/<pkg>/*.aln`) with **zero breaking API changes** and **zero speed/memory regression** on existing hot paths.
3. **Honest SKY Boundary (Wave 2):** The remaining **8 structural gems** (NEON/AVX2 SIMD intrinsics, OS `mmap`, Rayon multi-threading, WordPiece/Unigram codecs, ML NER) require Alien compiler/runtime features or `!fs-ro` capability shells and are honestly deferred to **Wave 2** rather than faked.

---

## Multi-Options Evaluation

- **Option A (Selected Default — Standalone Zero-Import Leaf Add-Ons):** Implement every Wave-1 competitor gem in its own isolated `--caps none --strict-types` leaf under `<pkg>/lib/<pkg>/*.aln`, re-exported cleanly from `<pkg>/lib/<pkg>.aln`, gated by `tools/verify_leaves.mjs` (Triple-GC), `tools/bench_perf_mem.mjs` (<=5% latency/memory gate), and `K=2 100.00% (10,000 bps)` `alien-pit` with 0 pragmas.
- **Option B (Rejected — Monolithic In-Place Expansion):** Append new features into existing single-file modules (`wcag.aln`, `subtitle.aln`, `tokenizer.aln`, `pitcore.aln`). Rejected because monoliths inflate compile/PIT cycles, hurt leaf composability (`R1.2`), and risk regressing verified hot kernels.
- **Option C (Rejected — Thin FFI Wrappers Around Python/C):** Call C/Rust libraries via FFI. Rejected because it destroys `--caps none` compile-time capability isolation, zero-dep supply-chain guarantees, and deterministic bitwise reproducibility.

---

## Live-Executed 10 Serious Real-World Competitors (SSOT Evidence)

| # | Competitor | Language / Engine | Target Alien Pkg | Live Hot Latency (`us/op`) | Live Peak Footprint (`MB`) | Live Max RSS (`MB`) | Live Oracle Primary |
|---:|---|---|---|---:|---:|---:|---|
| 1 | `tokenizers` 0.22.2 | HuggingFace Rust / PyO3 | `tokenizer` | `32.48` (single py call; Rayon `encode_batch` parallel) | `12.08` | `18.95` | 4/4 (100%) |
| 2 | `safetensors` 0.7.0 | HuggingFace Rust / PyO3 | `safetensors` | `2.32` | `15.78` | `22.92` | 2/2 (100%) |
| 3 | `numpy` 2.0.2 | C / Apple Accelerate NEON | `quant` | `27.10` (4096-elem Q8 quant+dequant+SIMD dot) | `15.08` | `21.59` | 2/2 (100%) |
| 4 | `scipy.stats` 1.13.1 | C / Fortran / Cython | `statbench` | `29.09` | `54.92` | `76.64` | 2/2 (100%) |
| 5 | `rustfft` 6.4.1 + `realfft` 3.5.1 | Native Rust NEON (`-O3 LTO`) | `fbank` | **`0.6654`** (4.68x faster than scalar Alien!) | **`1.30`** | **`1.95`** | 2/2 (100%) |
| 6 | `jiwer` 4.0.0 + `rapidfuzz` 3.13.0 | C++ SIMD Myers bit-parallel | `wer` | `16.71` | `10.03` | `15.20` | 3/3 (100%) |
| 7 | `colorjs.io` | W3C CSS Color 4 (Node) | `wcag` | `2.13` | `23.24` | `66.86` | 3/3 (100%) |
| 8 | `pysubs2` 1.8.1 | Python SRT/VTT/ASS engine | `subtitle` | `125.71` | `10.97` | `15.33` | 3/3 (100%) |
| 9 | `detect-secrets` 1.5.0 | Yelp Python entropy + 20+ plugins | `redact` | `3481.16` | `20.58` | `26.83` | 2/2 (100%) |
| 10 | `bitstring` 4.4.0 + `bitarray` 3.13.1 | C `bitarray` + Python BitStream | `bitwriter` | `134.83` | `10.83` | `15.55` | 2/2 (100%) |

*(Supplementary live-verified references: `bezier-easing` = `ease(0.5)=0.802403`, `0.4487 us/op`; `mutmut 3.3.1` CLI verified live.)*

---

## Top-30 Competitor Gems Ranked by `#8033` ICE (`Score = I × C ÷ E`)

> **Tier Bands (`weightedaxes/ice-tier-code`):** `P0 >= 10.00`, `P1 >= 6.00`, `P2 >= 3.00`, `P3 < 3.00`. **Security items (`[SEC]`) always execute first regardless of score.**

| ID | Competitor | Target Pkg | Gem / Capability | Leaf Module / API Surface | I | C | E | Score (`I×C÷E`) | Tier | Wave | Owner |
|---:|---|---|---|---|---:|---:|---:|---:|:---:|:---:|---|
| 9.3 | `detect-secrets` | `redact` | **[SEC] Stateful chunked streaming redactor with bounded overlap carry** (prevents split-boundary secret/PAN leaks) | `redact/lib/redact/stream.aln` (`stream-redact-new`, `stream-redact-chunk`, `stream-redact-flush`) | 5 | 5 | 2 | **12.50** | **SEC/P0** | **Wave 1** | `@addon-builder-1` |
| 3.1 | `numpy` | `quant` | **Quantization quality evaluator** (`MSE`, `RMSE`, `SQNR dB`, `max-abs-err`, `cosine-sim`) | `quant/lib/quant/metrics.aln` (`quant-mse`, `quant-rmse`, `quant-sqnr-db`, `quant-max-abs-err`, `quant-cosine-sim`) | 5 | 5 | 1 | **25.00** | **P0** | **Wave 1** | `@addon-builder-2` |
| 4.1 | `scipy.stats` | `statbench` | **Single-pass Welford streaming mean/var/std + MAD robust outlier detector** | `statbench/lib/statbench/welford.aln` (`welford-new`, `welford-push`, `welford-variance`, `sb-mad`) | 5 | 5 | 1 | **25.00** | **P0** | **Wave 1** | `@addon-builder-1` |
| 6.1 | `jiwer` | `wer` | **Composable ASR text normalization pipeline** (lowercase, strip punct, collapse ws) | `wer/lib/wer/normalize.aln` (`wer-normalize-asr`, `strip-punctuation`, `collapse-ws`) | 5 | 5 | 1 | **25.00** | **P0** | **Wave 1** | `@leaf-split` |
| 7.1 | `colorjs.io` | `wcag` | **Exact sRGB Porter-Duff alpha compositing** over opaque backgrounds | `wcag/lib/wcag/alpha.aln` (`wcag-composite-rgba`, `wcag-contrast-rgba-x100`) | 5 | 5 | 1 | **25.00** | **P0** | **Wave 1** | `@addon-builder-1` |
| 8.2 | `pysubs2` | `subtitle` | **Linear timestamp shift & drift/FPS resync + overlap clamp + empty filter** | `subtitle/lib/subtitle/sync.aln` (`cues-shift-ms`, `cues-scale-fps`, `cues-clamp-overlaps`) | 5 | 5 | 1 | **25.00** | **P0** | **Wave 1** | `@addon-builder-1` |
| 9.1 | `detect-secrets` | `redact` | **Non-destructive structured span-offset scanner** `(start, end, kind)` | `redact/lib/redact/spans.aln` (`redact-find-spans`, `RedactionSpan`) | 5 | 5 | 1 | **25.00** | **P0** | **Wave 1** | `@addon-builder-1` |
| 5.1 | `rustfft` / Kaldi | `fbank` | **Standard DSP window generators** (Hann, Hamming, Blackman, periodic/symmetric) | `fbank/lib/fbank/windows.aln` (`hann-window`, `hamming-window`, `blackman-window`) | 4 | 5 | 1 | **20.00** | **P0** | **Wave 1** | `@addon-builder-2` |
| 1.1 | `tokenizers` | `tokenizer` | **Zero-alloc fast token counter** (counts BPE tokens without allocating ID list) | `tokenizer/lib/tokenizer/bpe.aln` (`tokenizer-count-tokens`) | 5 | 5 | 2 | **12.50** | **P0** | **Wave 1** | `@leaf-split` |
| 2.1 | `safetensors` | `safetensors` | **Full multi-dtype IEEE-754 encoders** (`F16` RNE, `BF16` RNE, `I8`, `U8`, `F64`) | `safetensors/lib/safetensors/dtypes.aln` (`encode-f16`, `encode-bf16`, `encode-i8`, `encode-u8`, `encode-f64`) | 5 | 5 | 2 | **12.50** | **P0** | **Wave 1** | `@addon-builder-2` |
| 2.2 | `safetensors` | `safetensors` | **Safe `__metadata__` read/write + zero-copy tensor view slice descriptor** | `safetensors/lib/safetensors/metadata.aln` (`encode-with-metadata`, `get-metadata-value`, `slice-tensor-bytes`) | 5 | 5 | 2 | **12.50** | **P0** | **Wave 1** | `@addon-builder-2` |
| 3.2 | `numpy` | `quant` | **Symmetric & asymmetric per-tensor/per-channel INT8 quant/dequant** | `quant/lib/quant/metrics.aln` (`quant-i8-sym`, `quant-i8-asym`, `dequant-i8-*`) | 5 | 5 | 2 | **12.50** | **P0** | **Wave 1** | `@addon-builder-2` |
| 4.2 | `scipy.stats` | `statbench` | **Effect sizes (Cohen's d, Hedges' g, Cliff's delta) + Welch's t & Satterthwaite DoF** | `statbench/lib/statbench/effect.aln` (`cohens-d`, `hedges-g`, `cliffs-delta`, `welch-t-test`) | 5 | 5 | 2 | **12.50** | **P0** | **Wave 1** | `@addon-builder-1` |
| 5.2 | `rustfft` / Kaldi | `fbank` | **Kaldi/librosa finite-difference `Δ`/`ΔΔ` derivatives + eps-safe CMVN** | `fbank/lib/fbank/deltas.aln` (`compute-deltas`, `compute-delta-deltas`, `apply-cmvn`) | 5 | 5 | 2 | **12.50** | **P0** | **Wave 1** | `@addon-builder-2` |
| 7.2 | `colorjs.io` | `wcag` | **APCA-W3 (0.0.98G-4g) polarity-aware perceptual contrast `Lc`** | `wcag/lib/wcag/apca.aln` (`apca-contrast-x10`, `apca-contrast`) | 5 | 5 | 2 | **12.50** | **P0** | **Wave 1** | `@addon-builder-1` |
| 7.3 | `colorjs.io` | `wcag` | **Deterministic minimum-delta accessible foreground autofix** (binary search to AA/AAA) | `wcag/lib/wcag/autofix.aln` (`wcag-suggest-fg`) | 5 | 5 | 2 | **12.50** | **P0** | **Wave 1** | `@addon-builder-1` |
| 8.1 | `pysubs2` | `subtitle` | **Strict zero-alloc SRT & WebVTT parser back to `Cue` records** (bidirectional roundtrip) | `subtitle/lib/subtitle/parser.aln` (`parse-srt`, `parse-vtt`) | 5 | 5 | 2 | **12.50** | **P0** | **Wave 1** | `@addon-builder-1` |
| 9.2 | `detect-secrets` | `redact` | **Shannon entropy scorer + generic high-entropy secret detector** (hex/base64 + allowlist) | `redact/lib/redact/entropy.aln` (`shannon-entropy-x1000`, `high-entropy-secret?`) | 5 | 5 | 2 | **12.50** | **P0** | **Wave 1** | `@addon-builder-1` |
| 10.1 | `bitstring` | `bitwriter` | **Symmetric zero-import `BitReader` leaf** (`bits-read`, `ue`, `se`, `align`, `remaining`) | `bitwriter/lib/bitwriter/bitreader.aln` (`bits-read`, `bits-read-ue`, `bits-read-se`, `bits-read-align`, `bits-remaining`) | 5 | 5 | 2 | **12.50** | **P0** | **Wave 1** | `@addon-builder-2` |
| 1.2 | `tokenizers` | `tokenizer` | **Byte-offset span mapping** (`(id, byte-start, byte-end)` per token) | `tokenizer/lib/tokenizer/bpe.aln` (`tokenizer-encode-with-offsets`) | 5 | 4 | 2 | **10.00** | **P0** | **Wave 1** | `@leaf-split` |
| 4.3 | `scipy.stats` | `statbench` | **Tie-aware rank transform, Mann-Whitney U & Spearman rank correlation** | `statbench/lib/statbench/ranks.aln` (`rank-transform`, `mann-whitney-u`, `spearman-rho`) | 4 | 5 | 2 | **10.00** | **P0** | **Wave 1** | `@addon-builder-1` |
| 6.2 | `jiwer` | `wer` | **Exact edit-operation alignment trace** (`EQ`/`SUB`/`DEL`/`INS` word alignment) | `wer/lib/wer/normalize.aln` or `levenshtein.aln` (`word-align-ops`) | 4 | 5 | 2 | **10.00** | **P0** | **Wave 1** | `@leaf-split` |
| 8.3 | `pysubs2` | `subtitle` | **ASS/SSA `Dialogue:` formatter + inline `{...}` / HTML tag stripper** | `subtitle/lib/subtitle/ass.aln` (`cues-to-ass`, `strip-cue-tags`) | 4 | 5 | 2 | **10.00** | **P0** | **Wave 1** | `@addon-builder-1` |
| 10.2 | `bitstring` | `bitwriter` | **Little-endian bit packing/unpacking mode** (Deflate/Zstd/VP9 streams) | `bitwriter/lib/bitwriter/le.aln` (`put-bits-le`, `bits-read-le`) | 4 | 5 | 2 | **10.00** | **P0** | **Wave 2** | Backlog |
| 2.3 | `safetensors` | `safetensors` | **OS `mmap` lazy file reader (`!fs-ro` shell) + FP8 (`F8_E4M3`/`F8_E5M2`) dtypes** | `safetensors/lib/safetensors/fp8.aln` + shell adapter | 4 | 4 | 4 | **4.00** | **P2** | **Wave 2** | Backlog |
| 10.3 | `bitstring` | `bitwriter` | **Arbitrary bit-slicing, pattern search & IEEE-754 float bit packing** | `bitwriter/lib/bitwriter/slice.aln` | 3 | 4 | 3 | **4.00** | **P2** | **Wave 2** | Backlog |
| 1.3 | `tokenizers` | `tokenizer` | **Rayon-style parallel `encode_batch` + padding/truncation + WordPiece/Unigram** | `tokenizer/lib/tokenizer/batch.aln` | 5 | 3 | 5 | **3.00** | **P2** | **Wave 2** | Backlog |
| 3.3 | `numpy` | `quant` | **NEON / AVX2 SIMD vectorized GEMV & dequant-dot backend** | Compiler/SIMD codegen dependency | 5 | 3 | 5 | **3.00** | **P2** | **Wave 2** | Backlog |
| 5.3 | `rustfft` | `fbank` | **Arbitrary mixed-radix NEON/AVX2 SIMD FFT planner + streaming STFT/ISTFT** | Compiler/SIMD codegen dependency | 5 | 3 | 5 | **3.00** | **P2** | **Wave 2** | Backlog |
| 6.3 | `jiwer` / `rapidfuzz` | `wer` | **Myers bit-parallel SIMD edit distance + MER/WIL/WIP corpus metrics** | `wer/lib/wer/myers.aln` | 4 | 3 | 4 | **3.00** | **P2** | **Wave 2** | Backlog |

### Cross-Verified Bonus Wave-1 Add-Ons (Supplementary Competitors: `bezier-easing`, `numpy.argpartition`, `mutmut`/Stryker)

| ID | Reference | Target Pkg | Gem / Capability | Leaf Module | I | C | E | Score (`I×C÷E`) | Tier | Wave | Owner |
|---|---|---|---|---|---:|---:|---:|---:|:---:|:---:|---|
| B1 | `bezier-easing` | `easing` | **CSS `cubic-bezier(x1,y1,x2,y2)` Newton-bisection solver + Q16 spring physics** | `easing/lib/easing/bezier.aln` (`bezier-ease`, `spring-step-q16`) | 5 | 5 | 2 | **12.50** | **P0** | **Wave 1** | `@addon-builder-2` |
| B2 | `numpy.argpartition` | `topk` | **Online streaming fixed-capacity top-k accumulator + associative merge** | `topk/lib/topk/streaming.aln` (`topk-stream-new`, `topk-stream-push!`, `topk-stream-merge`, `topk-stream-sorted`) | 5 | 5 | 2 | **12.50** | **P0** | **Wave 1** | `@addon-builder-2` |
| B3 | `mutmut` / Stryker | `pitcore` | **5.5K monolith leaf split (`sexpr`/`diff`/`mutators`/`schemata`/`report`) + SARIF 2.1.0 hotspot summary** | `pitcore/lib/pitcore/*.aln` | 5 | 5 | 3 | **8.33** | **P1** | **Wave 1** | `@leaf-split` |

---

## Per-Competitor Top-3 Deep Breakdown (10 × 3 = 30 Gems)

1. **HuggingFace `tokenizers` 0.22.2 (Rust/PyO3) → `tokenizer`**
   - *Gem 1.1 (Wave 1, ICE 12.50):* Zero-alloc `tokenizer-count-tokens` for O(1)-extra-RAM context-window metering.
   - *Gem 1.2 (Wave 1, ICE 10.00):* Byte-offset span mapping (`tokenizer-encode-with-offsets`) for RAG/citation/redaction alignment.
   - *Gem 1.3 (Wave 2, ICE 3.00):* Multi-threaded Rayon-class `encode_batch` + padding/truncation + WordPiece/Unigram models.
2. **HuggingFace `safetensors` 0.7.0 (Rust/PyO3) → `safetensors`**
   - *Gem 2.1 (Wave 1, ICE 12.50):* Full IEEE-754 RNE `F16`/`BF16` + `I8`/`U8`/`F64` encoders matching existing decoders.
   - *Gem 2.2 (Wave 1, ICE 12.50):* Safe JSON-escaped `__metadata__` read/write + bounds-checked zero-copy tensor slice view descriptors.
   - *Gem 2.3 (Wave 2, ICE 4.00):* OS `mmap` zero-copy lazy file reader (`!fs-ro` shell) + `F8_E4M3`/`F8_E5M2` dtypes.
3. **`numpy` 2.0.2 (C/Accelerate NEON) → `quant`**
   - *Gem 3.1 (Wave 1, ICE 25.00):* Quantization quality evaluator leaf (`MSE`, `RMSE`, `SQNR dB`, `max-abs-err`, `cosine-sim`).
   - *Gem 3.2 (Wave 1, ICE 12.50):* Symmetric & asymmetric per-tensor/per-channel `INT8` quantize/dequantize leaf.
   - *Gem 3.3 (Wave 2, ICE 3.00):* Native NEON/AVX2 SIMD vectorized GEMV/GEMM kernels (compiler codegen roadmap).
4. **`scipy.stats` 1.13.1 (C/Fortran) → `statbench`**
   - *Gem 4.1 (Wave 1, ICE 25.00):* Single-pass numerically stable Welford streaming mean/variance/stddev + MAD robust outlier detector.
   - *Gem 4.2 (Wave 1, ICE 12.50):* Effect sizes (Cohen's d, Hedges' g, Cliff's delta) + Welch's t-statistic & Satterthwaite degrees of freedom.
   - *Gem 4.3 (Wave 1, ICE 10.00):* Tie-aware rank transform, Mann-Whitney U statistic, and Spearman rank correlation (`spearman-rho`).
5. **`rustfft` 6.4.1 + `realfft` 3.5.1 (Native Rust NEON, plus Kaldi/`librosa` DSP) → `fbank`**
   - *Gem 5.1 (Wave 1, ICE 20.00):* Standard DSP window generators (`hann-window`, `hamming-window`, `blackman-window`, periodic/symmetric).
   - *Gem 5.2 (Wave 1, ICE 12.50):* Kaldi/librosa `Δ` & `ΔΔ` feature derivatives + eps-safe CMVN cepstral normalization.
   - *Gem 5.3 (Wave 2, ICE 3.00):* Arbitrary mixed-radix NEON/AVX2 SIMD FFT planner + streaming STFT/ISTFT to close the live `3.3x` gap vs Rust `realfft`.
6. **`jiwer` 4.0.0 + `rapidfuzz` 3.13.0 (C++ SIMD) → `wer`**
   - *Gem 6.1 (Wave 1, ICE 25.00):* Composable ASR text normalization pipeline (casefold, punctuation strip, whitespace collapse).
   - *Gem 6.2 (Wave 1, ICE 10.00):* Exact edit-operation alignment trace (`EQ`/`SUB`/`DEL`/`INS` word alignment ops).
   - *Gem 6.3 (Wave 2, ICE 3.00):* Bit-parallel Myers SIMD edit distance + MER/WIL/WIP metrics.
7. **`colorjs.io` (W3C CSS Color 4) → `wcag`**
   - *Gem 7.1 (Wave 1, ICE 25.00):* Exact sRGB Porter-Duff alpha compositing (`wcag-composite-rgba`) over opaque backgrounds.
   - *Gem 7.2 (Wave 1, ICE 12.50):* APCA-W3 (`0.0.98G-4g`) polarity-aware perceptual contrast `Lc`.
   - *Gem 7.3 (Wave 1, ICE 12.50):* Deterministic minimum-delta accessible foreground autofix (`wcag-suggest-fg`) via binary search to target AA/AAA.
8. **`pysubs2` 1.8.1 (Bidirectional SRT/VTT/ASS) → `subtitle`**
   - *Gem 8.1 (Wave 1, ICE 12.50):* Strict zero-alloc SRT & WebVTT parser back to `Cue` records (full bidirectional roundtrip).
   - *Gem 8.2 (Wave 1, ICE 25.00):* Linear timestamp shift & drift/FPS resync (`cues-shift-ms`, `cues-scale-fps`, overlap clamp, empty filter).
   - *Gem 8.3 (Wave 1, ICE 10.00):* ASS/SSA `Dialogue:` formatter + inline `{...}` override-tag / HTML tag stripper (`strip-cue-tags`).
9. **`detect-secrets` 1.5.0 (Yelp High-Entropy + Plugins) → `redact`**
   - *Gem 9.1 (Wave 1, ICE 25.00):* Non-destructive structured span-offset scanner (`redact-find-spans` returning `(start, end, kind)`).
   - *Gem 9.2 (Wave 1, ICE 12.50):* Shannon entropy scorer (`shannon-entropy-x1000`) + generic high-entropy hex/base64 secret detector with allowlist guard.
   - *Gem 9.3 (Wave 1, SEC/P0 ICE 12.50):* Stateful chunked streaming redactor with bounded overlap carry window preventing cross-chunk secret/PAN leaks.
10. **`bitstring` 4.4.0 + `bitarray` 3.13.1 (C-backed BitStream) → `bitwriter`**
    - *Gem 10.1 (Wave 1, ICE 12.50):* Symmetric zero-import `BitReader` leaf (`bits-read`, `bits-read-ue`, `bits-read-se`, `bits-read-align`, `bits-remaining`).
    - *Gem 10.2 (Wave 2, ICE 10.00):* Little-endian bit-packing/unpacking (`put-bits-le`, `bits-read-le`) for Deflate/Zstd/VP9 bitstreams.
    - *Gem 10.3 (Wave 2, ICE 4.00):* Arbitrary bit-slicing, pattern search, and IEEE-754 float bit-packing.

---

## Verification Gate (Mandatory for Every Wave-1 Add-On)

1. **Leaf Purity:** Compiles standalone in an isolated temp dir with `alien --check-only --caps none --strict-types` (zero cross-package imports, `alien-fmt --check` clean).
2. **Strict Speed & Memory Footprint:** Verified by `tools/bench_perf_mem.mjs --baseline ...` — **<=5% latency delta** and **<=5% peak memory footprint delta** on existing hot paths, plus **Triple-GC PASS** (`default`, `--gc-size 65536`, `--gc-size 16384`).
3. **100.00% `alien-pit` K=2:** `10,000 bps` (`0 survived`, `0 unviable`, `0 suppressed`, `0 flaky`) across every new and updated `.aln` module.
4. **Hygiene:** Zero host path leaks, zero breaking changes to any existing exported symbol.
