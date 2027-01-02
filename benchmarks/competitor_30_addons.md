# AIKitLLC/alien-libs — 30 Competitor Add-Ons Catalog (10 Frontier Competitors × 3 Best Patterns)

> **Governed by AI Kit Core Principles v1.0 Decision Doctrine:** `Score = Impact × Confidence ÷ Effort` (`1..5` scale, exact `x100` half-up rounding via [`weightedaxes/lib/weightedaxes.aln`](../weightedaxes/lib/weightedaxes.aln) `ice-score-x100` and `ice-tier-code`, verified by [`benchmarks/redteam_score_verify.aln`](redteam_score_verify.aln)).
> **Tier Thresholds:** `P0 >= 10.00` | `P1 >= 6.00` | `P2 >= 3.00` | `P3 < 3.00`.
> **Stdlib & Repo Non-Overlap Gate:** Every add-on was audited against Alien stdlib (`~/.alien/lib`, including `devtools/semver.aln`, `devtools/prop.aln`, `query/sketch.aln`, `crypto_hash.aln`, `compressors_mods/archive_crc.aln`), all 17 `main @ 1160269` packages (incl. `regcheck/` + Run #4 leaves), open PRs #2/#3/#4/#6/#18, and Issue #7.

## 1. Executive Summary — Top 4 Shipped in This PR (P0 Pure-Alien Zero-Import Leaves)

| Rank | Add-On ID | Shipped Package | Source Competitor | I | C | E | Exact `I×C÷E` | Tier | What It Closes |
|---:|---|---|---|---:|---:|---:|---:|:---:|---|
| #1 | `ADD-07` | **`lockcheck/`** | Zig std + ecosystem (build.zig.zon) | 5 | 5 | 2 | **12.50** | **P0** | Content-Addressed Lockfile Integrity, Tamper Diff & JSON SBOM Verifier |
| #2 | `ADD-10` | **`depgraph/`** | Go stdlib + golang.org/x | 5 | 5 | 2 | **12.50** | **P0** | Minimal Version Selection (MVS) & Deterministic Kahn DAG Build Scheduler |
| #3 | `ADD-28` | **`witcap/`** | WebAssembly WASI 0.2 / Component Model (Wasmtime) | 5 | 5 | 2 | **12.50** | **P0** | WIT-Inspired 10-Bit Deny-By-Default Capability Lattice & Escalation Gate |
| #4 | `ADD-16` | **`ringbuf/`** | C++ Abseil | 4 | 5 | 2 | **10.00** | **P0** | Bounded Fixed-Capacity Circular Ring Buffer & Backpressure Streaming Window |

## 2. Full Ranked Catalog — All 30 Competitor Add-Ons (Sorted by `weightedaxes/sort-indices-desc`)

| Rank | ID | Source Competitor | Add-On Pattern | I | C | E | `I×C÷E` | Tier | Status | Target Surface |
|---:|---|---|---|---:|---:|---:|---:|:---:|---|---|
| #1 | `ADD-07` | `zig-std` | Content-Addressed Lockfile Integrity, Tamper Diff & JSON SBOM Verifier | 5 | 5 | 2 | **12.50** | P0 | **SHIPPED (`lockcheck/`)** | `lockcheck/ (alien-lockcheck)` |
| #2 | `ADD-10` | `go-stdlib` | Minimal Version Selection (MVS) & Deterministic Kahn DAG Build Scheduler | 5 | 5 | 2 | **12.50** | P0 | **SHIPPED (`depgraph/`)** | `depgraph/ (alien-depgraph)` |
| #3 | `ADD-28` | `wasi-wasmtime` | WIT-Inspired 10-Bit Deny-By-Default Capability Lattice & Escalation Gate | 5 | 5 | 2 | **12.50** | P0 | **SHIPPED (`witcap/`)** | `witcap/ (alien-witcap)` |
| #4 | `ADD-16` | `cpp-abseil` | Bounded Fixed-Capacity Circular Ring Buffer & Backpressure Streaming Window | 4 | 5 | 2 | **10.00** | P0 | **SHIPPED (`ringbuf/`)** | `ringbuf/ (alien-ringbuf)` |
| #5 | `ADD-20` | `deno-std-jsr` | Per-Package Zero-Transitive-Dep & Manifest Contract CI Gate | 4 | 5 | 2 | **10.00** | P0 | Planned | `CI leaf-contract audit step` |
| #6 | `ADD-23` | `gleam-stdlib` | Runnable README Doc-Test Extractor & Module Guides (HexDocs pattern) | 4 | 5 | 2 | **10.00** | P0 | Planned | `tools/doctest_extract.mjs` |
| #7 | `ADD-25` | `ocaml-base` | Deterministic Expect-Test Golden Snapshot Harness (ppx_expect pattern) | 4 | 5 | 2 | **10.00** | P0 | Planned | `vectors/ snapshot verifier` |
| #8 | `ADD-19` | `deno-std-jsr` | Auto-Generated Searchable API Docs & Quality-Score Static Site (JSR pattern) | 5 | 5 | 3 | **8.33** | P1 | Planned | `docs/ static generator (GitHub Pages)` |
| #9 | `ADD-12` | `go-stdlib` | First-Class Crash-Corpus Fuzzing & Seed Regression Runner | 4 | 4 | 2 | **8.00** | P1 | Planned | `tools/fuzz_corpus.mjs + fuzz vectors` |
| #10 | `ADD-24` | `gleam-stdlib` | Total Public-API & Zero-Panic Static Linter | 4 | 4 | 2 | **8.00** | P1 | Planned | `CI static totality check` |
| #11 | `ADD-27` | `ocaml-base` | Continuous Microbenchmark & Allocation-Regression Gate (Core_bench pattern) | 4 | 4 | 2 | **8.00** | P1 | Planned | `CI perf/RSS budget enforcement` |
| #12 | `ADD-11` | `go-stdlib` | Multi-Compiler Compatibility Matrix & Builtin Symbol-Collision Guard | 5 | 4 | 3 | **6.67** | P1 | Planned | `CI matrix (alien v0.1.1 + v0.1.2+)` |
| #13 | `ADD-13` | `python-hf` | Pure Model-Config & Chat-Template Schema Validator | 5 | 4 | 3 | **6.67** | P1 | Planned | `modelcfg/ (--caps none leaf)` |
| #14 | `ADD-02` | `rust-candle` | Immutable CompiledTokenizer Concurrent Batch Handle | 4 | 4 | 3 | **5.33** | P2 | Planned | `tokenizer/ pre-compiled table mode` |
| #15 | `ADD-08` | `zig-std` | Explicit Fixed-Buffer Allocator Budget Contract | 4 | 4 | 3 | **5.33** | P2 | Planned | `memcontract/ + Dual-GC CI gate` |
| #16 | `ADD-14` | `python-hf` | Cross-Runtime HuggingFace Python Golden Oracle Conformance Suite | 4 | 4 | 3 | **5.33** | P2 | Planned | `vectors/hf_oracle_parity/` |
| #17 | `ADD-17` | `cpp-abseil` | Canonical Structured Error-Code & Status Taxonomy (absl::Status pattern) | 4 | 4 | 3 | **5.33** | P2 | Planned | `statuscode/ convention` |
| #18 | `ADD-18` | `cpp-abseil` | Dated LTS Release Branches, Deprecation Windows & Changelog Automation | 4 | 4 | 3 | **5.33** | P2 | Planned | `RELEASE_POLICY.md + tag workflow` |
| #19 | `ADD-21` | `deno-std-jsr` | Portable JS/TS/WASM Runtime Wrapper Package for JSR/npm | 4 | 4 | 3 | **5.33** | P2 | Planned | `bindings/jsr-wasm/` |
| #20 | `ADD-22` | `gleam-stdlib` | Dual-Target Native + WASM Bitwise Parity CI Suite | 4 | 4 | 3 | **5.33** | P2 | Planned | `CI dual-target test job` |
| #21 | `ADD-26` | `ocaml-base` | Explicit Typed-Comparator Lint Banning Polymorphic Symbol Traps | 4 | 4 | 3 | **5.33** | P2 | Planned | `CI symbol-hygiene check` |
| #22 | `ADD-30` | `wasi-wasmtime` | Explicit Fuel/Step Compute-Budget Guard Across Graph & Codec Leaves | 4 | 4 | 3 | **5.33** | P2 | Planned | `fuel-capped iteration standard` |
| #23 | `ADD-01` | `rust-candle` | Zero-Copy Mmap SafeTensors & Strided View Adapter | 5 | 4 | 4 | **5.00** | P2 | Planned | `safetensors-mmap (cap-fs-read adapter)` |
| #24 | `ADD-04` | `ggml-llamacpp` | Pure Zero-Import GGUF v3 Header & Tensor Directory Inspector | 5 | 4 | 4 | **5.00** | P2 | Planned | `ggufmeta/ (--caps none leaf)` |
| #25 | `ADD-05` | `ggml-llamacpp` | K-Quant Block Layout & Perplexity-Bandwidth Planner (Q4_K_M / IQ3_S) | 5 | 4 | 4 | **5.00** | P2 | Planned | `quantplan/ or membudget/ extension` |
| #26 | `ADD-09` | `zig-std` | Hermetic Multi-Target Cross-Compilation CI & Tarball Release Matrix | 5 | 4 | 4 | **5.00** | P2 | Planned | `.github/workflows/release-matrix.yml` |
| #27 | `ADD-29` | `wasi-wasmtime` | Standard .wit Interface Emitter & Sandboxed .wasm Component Artifact | 5 | 4 | 4 | **5.00** | P2 | Planned | `wit/ export generator` |
| #28 | `ADD-03` | `rust-candle` | Pluggable Compute Backend Trait (CPU / Metal / CUDA / Wasm) | 5 | 3 | 5 | **3.00** | P2 | Planned | `backend-dispatch contract` |
| #29 | `ADD-15` | `python-hf` | C-ABI & DLPack Zero-Copy Python Binding Bridge | 4 | 3 | 4 | **3.00** | P2 | Planned | `bindings/python-cabi/` |
| #30 | `ADD-06` | `ggml-llamacpp` | ISA Feature & Quantized GEMV Kernel Dispatch Manifest | 4 | 3 | 5 | **2.40** | P3 | Planned | `isacaps/ manifest` |

## 3. Per-Competitor Breakdown (10 Competitors × 3 Best Patterns = 30 Add-Ons)

### Rust HuggingFace Candle + tokenizers + safetensors (`rust-candle` — 37,209★ `[M]`)

- **`ADD-02` Immutable CompiledTokenizer Concurrent Batch Handle** — `I4 × C4 ÷ E3 = 5.33` (**P2**, Rank #14/30)
  - **WHY:** HF tokenizers v1.0 pre-compiles merge tables into immutable thread-safe handles for multi-core batching.
  - **Target:** `tokenizer/ pre-compiled table mode` | **Non-Overlap:** Extends tokenizer/ merge table layout without duplicating BPE core.
- **`ADD-01` Zero-Copy Mmap SafeTensors & Strided View Adapter** — `I5 × C4 ÷ E4 = 5.00` (**P2**, Rank #23/30)
  - **WHY:** Candle's VarBuilder::from_mmaped_safetensors avoids duplicating multi-GB model weights into heap RAM.
  - **Target:** `safetensors-mmap (cap-fs-read adapter)` | **Non-Overlap:** Pure safetensors/ on main operates on in-memory byte strings; mmap adapter is an opt-in capability layer.
- **`ADD-03` Pluggable Compute Backend Trait (CPU / Metal / CUDA / Wasm)** — `I5 × C3 ÷ E5 = 3.00` (**P2**, Rank #28/30)
  - **WHY:** Closes L1.2 (score 10/100) by separating pure scalar reference math from accelerated hardware kernels.
  - **Target:** `backend-dispatch contract` | **Non-Overlap:** No cross-package backend dispatch contract exists in alien-libs.

### GGML / llama.cpp (`ggml-llamacpp` — 158,086★ `[M]`)

- **`ADD-04` Pure Zero-Import GGUF v3 Header & Tensor Directory Inspector** — `I5 × C4 ÷ E4 = 5.00` (**P2**, Rank #24/30)
  - **WHY:** GGUF is the de facto single-file local LLM bundle; inspecting headers without I/O unlocks safe preflight validation.
  - **Target:** `ggufmeta/ (--caps none leaf)` | **Non-Overlap:** Stdlib ml_mobile/gguf_stream.aln handles streaming I/O; standalone pure metadata validator fills a clean leaf gap.
- **`ADD-05` K-Quant Block Layout & Perplexity-Bandwidth Planner (Q4_K_M / IQ3_S)** — `I5 × C4 ÷ E4 = 5.00` (**P2**, Rank #25/30)
  - **WHY:** Accurate quantized block sizing & memory-bandwidth ceilings guide consumer-RAM LLM sizing.
  - **Target:** `quantplan/ or membudget/ extension` | **Non-Overlap:** Complements membudget/ (VRAM/KV) and PR #2 quant/ (Q4/Q8/NF4 codecs).
- **`ADD-06` ISA Feature & Quantized GEMV Kernel Dispatch Manifest** — `I4 × C3 ÷ E5 = 2.40` (**P3**, Rank #30/30)
  - **WHY:** Structured CPU/GPU ISA feature gating (NEON, AVX2, AVX-512, Metal) prevents runtime illegal-instruction crashes.
  - **Target:** `isacaps/ manifest` | **Non-Overlap:** No ISA dispatch manifest leaf exists in alien-libs or stdlib.

### Zig std + ecosystem (build.zig.zon) (`zig-std` — 43,402★ `[M]`)

- **`ADD-07` [SHIPPED: `lockcheck/`] Content-Addressed Lockfile Integrity, Tamper Diff & JSON SBOM Verifier** — `I5 × C5 ÷ E2 = 12.50` (**P0**, Rank #1/30)
  - **WHY:** Zig's build.zig.zon cryptographic pinning eliminates unverified tarball/source drift; main had static manifest_sha256 in registry.json but zero lockfile tamper-diff, downgrade detector, SPDX gate, or SBOM JSON emitter.
  - **Target:** `lockcheck/ (alien-lockcheck)` | **Non-Overlap:** Confirmed 0 matching modules in ~/.alien/lib, 17 main packages (complementary to regcheck/), PRs #2-#6, or perfguard.
- **`ADD-08` Explicit Fixed-Buffer Allocator Budget Contract** — `I4 × C4 ÷ E3 = 5.33` (**P2**, Rank #15/30)
  - **WHY:** Zig's FixedBufferAllocator turns OOM into an explicit compile-tested contract instead of a runtime surprise.
  - **Target:** `memcontract/ + Dual-GC CI gate` | **Non-Overlap:** Complements --gc-size 65536 testing and perfguard/ growth classification.
- **`ADD-09` Hermetic Multi-Target Cross-Compilation CI & Tarball Release Matrix** — `I5 × C4 ÷ E4 = 5.00` (**P2**, Rank #26/30)
  - **WHY:** alien-libs CI currently tests Linux x86_64 only; multi-OS/multi-arch verification closes L3.2 (30/100) and L4.6 (14/100).
  - **Target:** `.github/workflows/release-matrix.yml` | **Non-Overlap:** Additive CI workflow complementing existing single-job ci.yml.

### Go stdlib + golang.org/x (`go-stdlib` — 138,836★ `[M]`)

- **`ADD-10` [SHIPPED: `depgraph/`] Minimal Version Selection (MVS) & Deterministic Kahn DAG Build Scheduler** — `I5 × C5 ÷ E2 = 12.50` (**P0**, Rank #2/30)
  - **WHY:** Go's MVS guarantees unique deterministic minimum dependency versions without SAT ambiguity, plus Kahn topo-sort & rebuild impact.
  - **Target:** `depgraph/ (alien-depgraph)` | **Non-Overlap:** Stdlib devtools/semver.aln does backtracking range search; confirmed 0 standalone zero-import MVS + Kahn DAG + impact leaf in ~/.alien/lib.
- **`ADD-12` First-Class Crash-Corpus Fuzzing & Seed Regression Runner** — `I4 × C4 ÷ E2 = 8.00` (**P1**, Rank #9/30)
  - **WHY:** Closes L2.5 (22/100) by running deterministic seed/mutation fuzzing across parsers (lockcheck, safetensors, tokenizer, redact).
  - **Target:** `tools/fuzz_corpus.mjs + fuzz vectors` | **Non-Overlap:** Complements stdlib devtools/prop.aln with repo-wide CI fuzz corpus execution.
- **`ADD-11` Multi-Compiler Compatibility Matrix & Builtin Symbol-Collision Guard** — `I5 × C4 ÷ E3 = 6.67` (**P1**, Rank #12/30)
  - **WHY:** Directly addresses our [M] measured SKY finding: alien v0.1.2 still breaks 2/17 main tests (rope, flowmatch) on eq collision while CI pins v0.1.1.
  - **Target:** `CI matrix (alien v0.1.1 + v0.1.2+)` | **Non-Overlap:** Complements main's registry/alien_abi.json metadata pinning with live multi-version CI execution.

### Python HuggingFace ecosystem (transformers / tokenizers / safetensors) (`python-hf` — 170,628★ `[M]`)

- **`ADD-13` Pure Model-Config & Chat-Template Schema Validator** — `I5 × C4 ÷ E3 = 6.67` (**P1**, Rank #13/30)
  - **WHY:** Validates config.json / generation_config.json invariants (head_dim, vocab_size, RoPE theta, context limits) fail-closed before inference.
  - **Target:** `modelcfg/ (--caps none leaf)` | **Non-Overlap:** Zero overlap with safetensors/, rope/, tokenizer/, or stdlib.
- **`ADD-14` Cross-Runtime HuggingFace Python Golden Oracle Conformance Suite** — `I4 × C4 ÷ E3 = 5.33` (**P2**, Rank #16/30)
  - **WHY:** Locks bitwise/numerical parity of tokenizer, safetensors, rope, and flowmatch against live Python reference outputs.
  - **Target:** `vectors/hf_oracle_parity/` | **Non-Overlap:** Extends tokenizer/vectors_test.aln pattern uniformly across all ML leaves.
- **`ADD-15` C-ABI & DLPack Zero-Copy Python Binding Bridge** — `I4 × C3 ÷ E4 = 3.00` (**P2**, Rank #29/30)
  - **WHY:** Allows Python/PyTorch users to adopt fast pure-Alien leaves incrementally without rewriting their application stack.
  - **Target:** `bindings/python-cabi/` | **Non-Overlap:** Addresses L5.6 (20/100); zero Python bindings exist in alien-libs today.

### C++ Abseil (`cpp-abseil` — 18,273★ `[M]`)

- **`ADD-16` [SHIPPED: `ringbuf/`] Bounded Fixed-Capacity Circular Ring Buffer & Backpressure Streaming Window** — `I4 × C5 ÷ E2 = 10.00` (**P0**, Rank #4/30)
  - **WHY:** Fixed-capacity persistent ring buffer (O(1) pop/peek/clear/backpressure, O(cap) copy-on-write strict/overwrite push, O(count) linearization & sliding-window stats) prevents unbounded stream RAM growth.
  - **Target:** `ringbuf/ (alien-ringbuf)` | **Non-Overlap:** Confirmed 0 standalone zero-import general ringbuf leaf in ~/.alien/lib, main, PRs #2-#6, Issue #7, or perfguard.
- **`ADD-17` Canonical Structured Error-Code & Status Taxonomy (absl::Status pattern)** — `I4 × C4 ÷ E3 = 5.33` (**P2**, Rank #17/30)
  - **WHY:** Standardizes numeric error domains and machine-readable diagnostic codes across all leaves instead of ad-hoc -1/-2 sentinels.
  - **Target:** `statuscode/ convention` | **Non-Overlap:** Distinct from stdlib result.aln; defines cross-leaf structured status codes.
- **`ADD-18` Dated LTS Release Branches, Deprecation Windows & Changelog Automation** — `I4 × C4 ÷ E3 = 5.33` (**P2**, Rank #18/30)
  - **WHY:** Addresses L5.5 (22/100) by establishing predictable LTS snapshots and explicit breaking-change deprecation notices.
  - **Target:** `RELEASE_POLICY.md + tag workflow` | **Non-Overlap:** Repo governance & release process layer; zero package overlap.

### Deno Standard Library / JSR (`deno-std-jsr` — 3,557★ `[M]`)

- **`ADD-20` Per-Package Zero-Transitive-Dep & Manifest Contract CI Gate** — `I4 × C5 ÷ E2 = 10.00` (**P0**, Rank #5/30)
  - **WHY:** Deno @std enforces zero third-party deps and manifest hygiene automatically on every PR; catches stdlib leaks like isodiorama/pose14 early.
  - **Target:** `CI leaf-contract audit step` | **Non-Overlap:** Lightweight CI audit complementing existing per-package Makefile check targets.
- **`ADD-19` Auto-Generated Searchable API Docs & Quality-Score Static Site (JSR pattern)** — `I5 × C5 ÷ E3 = 8.33` (**P1**, Rank #8/30)
  - **WHY:** Closes L5.3 (28/100) by surfacing every package's exports, signatures, --caps, K=2 PIT bps, and peak RSS in searchable web docs.
  - **Target:** `docs/ static generator (GitHub Pages)` | **Non-Overlap:** No hosted documentation site currently exists for AIKitLLC/alien-libs.
- **`ADD-21` Portable JS/TS/WASM Runtime Wrapper Package for JSR/npm** — `I4 × C4 ÷ E3 = 5.33` (**P2**, Rank #19/30)
  - **WHY:** Lets Deno, Node.js, Bun, and Cloudflare Workers import Pure-Alien leaves via JSR without native toolchain setup.
  - **Target:** `bindings/jsr-wasm/` | **Non-Overlap:** Complements ade/ Node stdio MCP bridge with direct in-process WASM invocation.

### Gleam stdlib / Hex (`gleam-stdlib` — 717★ `[M]`)

- **`ADD-23` Runnable README Doc-Test Extractor & Module Guides (HexDocs pattern)** — `I4 × C5 ÷ E2 = 10.00` (**P0**, Rank #6/30)
  - **WHY:** Automatically compiles and runs code blocks in every package README.md in CI so documentation never drifts from compiler syntax.
  - **Target:** `tools/doctest_extract.mjs` | **Non-Overlap:** Zero doctest runner exists in alien-libs.
- **`ADD-24` Total Public-API & Zero-Panic Static Linter** — `I4 × C4 ÷ E2 = 8.00` (**P1**, Rank #10/30)
  - **WHY:** Gleam's total Result/Option discipline guarantees zero unhandled exceptions on untrusted inputs; enforces fail-closed bounds on every exported def.
  - **Target:** `CI static totality check` | **Non-Overlap:** Static lint complementing alien --strict-types.
- **`ADD-22` Dual-Target Native + WASM Bitwise Parity CI Suite** — `I4 × C4 ÷ E3 = 5.33` (**P2**, Rank #20/30)
  - **WHY:** Gleam runs its entire stdlib test suite on both BEAM and JS; running Alien leaves on native + WASM guarantees cross-target determinism.
  - **Target:** `CI dual-target test job` | **Non-Overlap:** Addresses L3.2 (30/100); no WASM parity job exists in ci.yml.

### OCaml Core / Base (`ocaml-base` — 1,129★ `[M]`)

- **`ADD-25` Deterministic Expect-Test Golden Snapshot Harness (ppx_expect pattern)** — `I4 × C5 ÷ E2 = 10.00` (**P0**, Rank #7/30)
  - **WHY:** Jane Street's ppx_expect turns complex serializer/parser outputs (SBOM JSON, redactions, tokens) into self-documenting, diffable golden tests.
  - **Target:** `vectors/ snapshot verifier` | **Non-Overlap:** Extends redact/vectors & tokenizer/vectors into a repo-wide snapshot convention.
- **`ADD-27` Continuous Microbenchmark & Allocation-Regression Gate (Core_bench pattern)** — `I4 × C4 ÷ E2 = 8.00` (**P1**, Rank #11/30)
  - **WHY:** Tracks ns/op, OS max RSS, and 3-size input scaling on every PR to catch accidental O(n^2) or GC regressions before merge.
  - **Target:** `CI perf/RSS budget enforcement` | **Non-Overlap:** Aligns cleanly with Issue #11's perf/RSS budget gate without file collision.
- **`ADD-26` Explicit Typed-Comparator Lint Banning Polymorphic Symbol Traps** — `I4 × C4 ÷ E3 = 5.33` (**P2**, Rank #21/30)
  - **WHY:** Base bans OCaml's polymorphic (=) trap; banning bare eq/untyped helper collisions prevents alien v0.1.1->v0.1.2 breakages permanently.
  - **Target:** `CI symbol-hygiene check` | **Non-Overlap:** Directly targets the [M] measured eq collision root cause.

### WebAssembly WASI 0.2 / Component Model (Wasmtime) (`wasi-wasmtime` — 19,080★ `[M]`)

- **`ADD-28` [SHIPPED: `witcap/`] WIT-Inspired 10-Bit Deny-By-Default Capability Lattice & Escalation Gate** — `I5 × C5 ÷ E2 = 12.50` (**P0**, Rank #3/30)
  - **WHY:** WASI 0.2/WIT proves capabilities must be statically inspectable and deny-by-default; witcap computes transitive dep authority and flags upgrade escalations.
  - **Target:** `witcap/ (alien-witcap)` | **Non-Overlap:** Confirmed 0 standalone zero-import capability-lattice & transitive escalation leaf in ~/.alien/lib, main, PRs #2-#6, Issue #7, or perfguard.
- **`ADD-30` Explicit Fuel/Step Compute-Budget Guard Across Graph & Codec Leaves** — `I4 × C4 ÷ E3 = 5.33` (**P2**, Rank #22/30)
  - **WHY:** Wasmtime's deterministic fuel metering guarantees bounded CPU time on hostile inputs, eliminating algorithmic DoS vectors.
  - **Target:** `fuel-capped iteration standard` | **Non-Overlap:** Generalizes hard DoS caps in depgraph/lockcheck/witcap into a uniform fuel parameter standard.
- **`ADD-29` Standard .wit Interface Emitter & Sandboxed .wasm Component Artifact** — `I5 × C4 ÷ E4 = 5.00` (**P2**, Rank #27/30)
  - **WHY:** Publishing .wit contracts + .wasm components unlocks immediate polyglot embedding in Rust, Go, Python, JS, and Wasmtime hosts.
  - **Target:** `wit/ export generator` | **Non-Overlap:** Directly closes L3.2 (30/100) and L5.6 (20/100).

