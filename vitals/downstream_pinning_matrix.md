# Downstream Service Consumption & Immutable Pinning Matrix (`AIKitLLC/alien-libs`)

- **Governance Anchor:** `AIKitLLC/lumilink-be#8033` (Root WHY First · SKY Honest Evidence Only · 3-Layer Fail-Closed Security · Agentic DX First)
- **Canonical Pin Format (`alien-libvitals`):**
  ```text
  <package-name>@<major>.<minor>.<patch>#sha256:<64-lower-hex-source-sha256>
  ```
  Example: `alien-redact@0.1.1#sha256:<sha256(redact/lib/redact.aln)>`

---

## 1. Root WHY — Fixing the Two Downstream Pinning Failure Modes Discovered in Audit

Auditing 14 local downstream repositories exposed two real-world supply-chain and drift risks:

1. **Manifest-Only Hashing (`registry.json` v1.0 flaw):** Previously, `registry/registry.json` hashed only `<pkg>/alien.sexp` (`manifest_sha256`). Editing `<pkg>/lib/<pkg>.aln` without bumping `version` left `manifest_sha256` unchanged, allowing silent behavior/performance drift in downstream consumers. **`alien-libvitals` closes this hole** with `BLOCK_HASH_DRIFT_WITHOUT_BUMP` whenever `source_sha256` changes without a SemVer bump.
2. **Tag/Branch Drift & Inline Kernel Forks in Downstream `deps.lock`:**
   - `alien-downstream/alien-inference/deps.lock` currently pins `flowmatch-v0.2.0`, `rope-v0.2.0`, `safetensors-v0.2.0`, and `tokenizer-v0.2.0`—tags that do not exist on `AIKitLLC/alien-libs` `main` (`0.1.0` -> `0.1.1`).
   - Several production services (`alien-candle`, `alien-dllm`, `alien-speech`, `alien-harness-desktop`, `aikit-world-si`, `aikit-world-si-desktop`, `aikit-comic-pages`) still maintain inline forks of pure kernels that were extracted into `AIKitLLC/alien-libs` Runs #1–#4, rather than pinning the canonical `alien-libs` source SHA-256 and Vitals SLA grade.

---

## 2. Audited Downstream Service -> `alien-libs` Mapping (14 Local Checkouts)

| Downstream Repository (Local Checkout & HEAD) | Integration Mode Today | Consumed / Mirrored `alien-libs` Packages (of 18) | Concrete Evidence in Repo | Migration Action |
|---|---|---|---|---|
| **`AIKitLLC/alien-inference`** (`alien-downstream/alien-inference`) | `deps.lock` + `Makefile` `check-deps` | `flowmatch`, `rope`, `safetensors`, `tokenizer` *(+ `membudget`, `libvitals` recommended)* | `deps.lock` pins `flowmatch`, `rope`, `safetensors`, `tokenizer` (currently drifted `*-v0.2.0` tags) | Re-pin `deps.lock` to canonical `0.1.1` `pin_spec` SHA-256 from `vitals/vitals_pin.lock` |
| **`AIKitLLC/alien-candle`** (`alien-candle` @ `41cdf8f` & `alien-downstream/alien-candle`) | Inline kernel mirror + `deps.lock` (Wave-2 leaves) | `tokenizer`, `safetensors`, `rope`, `membudget`, `redact`, `weightedaxes`, `libvitals` | `bench/cuda_llama_bench.aln` (`ac_tokenizer`, 279/279 HF parity + `model.safetensors`), Metal/CUDA RoPE, `scripts/ac_mcp_server.mjs` redaction, `vitals/current_vitals.json` | Pin all 7 packages via `vitals_pin.lock` and gate CI with `vitals-cli` |
| **`AIKitLLC/alien-candle-demo`** (`alien-candle-demo` @ `365194e`) | Transitive WASM/WebGPU bundle consumer | `tokenizer`, `safetensors`, `rope`, `redact` (transitive via `alien-candle`) | `gguf_tokenizer.js`, `webgpu_engine.js`, `vitals.json` synced from `alien-candle@41cdf8f` | Inherit immutable `vitals_pin.lock` attestation in `vitals.json` |
| **`AIKitLLC/alien-dllm`** (`alien-dllm` @ `a00424f` & `alien-downstream/alien-dllm`) | Inline kernel mirror | `safetensors`, `rope`, `tokenizer`, `flowmatch`, `membudget`, `weightedaxes`, `libvitals` | `lib/dllm_safetensors.aln` (721L F32/F16/BF16), `dllm_editflow.aln`, interleaved local/global `rope_theta`, `bench/repro/vitals_report.json` | Replace duplicated header/codec helpers with pinned `alien-safetensors@0.1.1` & `alien-rope@0.1.1` |
| **`AIKitLLC/alien-dllm-demo`** (`alien-dllm-demo` @ `5ef2e4f`) | Transitive zero-import WASM consumer | `rope`, `safetensors`, `flowmatch` (transitive via `alien-dllm`) | `dllm_wasm_sdk.mjs` compiled from `alien-dllm` | Record upstream `alien-libs` `pin_spec` digest in release manifest |
| **`AIKitLLC/alien-speech`** (`alien-speech` @ `6a2efba` & `alien-downstream/alien-speech`) | Inline kernel mirror + `docs/ALIEN_LIBS_AUDIT.md` + `deps.lock` | `rope`, `safetensors`, `membudget`, `redact`, `coreprinciples` *(note: `as_bpe.aln` is SentencePiece DP, distinct from HF byte-BPE `tokenizer`)* | `docs/ALIEN_LIBS_AUDIT.md` (§2.1–2.5), `lib/ml/as_batch_sched.aln` (`rope-build`), `lib/mcp/as_mcp_core.aln` | Adopt pinned `alien-membudget@0.1.1`, `alien-redact@0.1.1`, `alien-safetensors@0.1.1` per `ALIEN_LIBS_AUDIT.md` |
| **`tuannx/alien-speech-playground`** (`alien-speech-playground` @ `bf49bce`) | Transitive browser playground | `rope`, `safetensors` (transitive via `alien-speech`) | `app.js`, `data/colab_r7_result.json` | Track via `alien-speech` `deps.lock` |
| **`tuannx/alien-harness-desktop`** (`alien-harness-desktop` @ `05e9c6e`) | Inline Pure-Alien plugin mirror | `redact`, `coreprinciples`, `statemachine`, `regcheck`, `libvitals` | `src/plugins/grailguard.aln:179`, `src/plugins/agentic_dx.aln:299` (`dx-sanitize-text` masking `sk-`/`ghp_`/`AIza`/`AKIA`/`Bearer`), `ade-budgets.json` | Pin `alien-redact@0.1.1`, `alien-coreprinciples@0.1.0`, and `alien-libvitals@0.1.0` via `--lib-dir` |
| **`AIKitLLC/aikit-world-si`** (`alien-downstream/aikit-world-si`) | Provenance source + inline WASM ops + `deps.lock` | `hybridbridge`, `pose14`, `springpolicy`, `isodiorama`, `weightedaxes`, `coreprinciples` | `src/world/governance_gates.aln`, `wasm/ops/comic_camera_3d.aln`, `wasm/ops/comic_weighted_scorer.aln`, `registry.json` `source_repo` | Replace local copies with pinned `--lib-dir` imports from `vitals/vitals_pin.lock` |
| **`AIKitLLC/aikit-world-si-desktop`** (`alien-downstream/aikit-world-si-desktop`) | Provenance source + MCP worker + `deps.lock` | `cropdiff`, `temporalflicker`, `coreprinciples`, `redact`, `hybridbridge` | `alien/aikit_studio_mcp.aln`, `alien/reference_worker.aln`, `registry.json` `source_repo` | Pin `alien-cropdiff@0.1.0` & `alien-temporalflicker@0.1.0` in `deps.lock` |
| **`AIKitLLC/aikit-comic-pages`** (`data-libs-downstream/aikit-comic-pages`) | Provenance source (`#8` migration issue open) | `isodiorama`, `statemachine`, `tilelod` | `alien/comic_render_wasm.aln`, `alien/rulb_story_pack.aln`, `AIKitLLC/aikit-comic-pages#8` | Close `#8` by pinning `alien-isodiorama`, `alien-statemachine`, `alien-tilelod` via `deps.lock` |
| **`AIKitLLC/alien-pit`** (`alien-downstream/alien-pit`) | Mutation gate producer & registry consumer (`#2` open) | `regcheck`, `libvitals`, `coreprinciples` | `docs/schema/report-v3.schema.json` (`mutation_score_effective_bps >= 9000`, `unviable == 0`, SHA-256 attestation), `AIKitLLC/alien-pit#2` | Cross-verify `report-v3` output directly with `alien-libvitals` SLA evaluator |
| **`tuannx/aikit-pele-harness`** (`aikit-pele-harness` @ `#87`) | `.alien-harness.sexp` ADE host config (Python/engineering repo) | *0 direct `.aln` imports* (`coreprinciples` & `redact` enforced at ADE host layer) | `.alien-harness.sexp`, `.alien-harness/skills/` | SKY Honest N/A for direct `.aln` compile; consumes `ade/mcp/` governance tools |
| **`data-libs-downstream/{nhtsa-edge-api, OffRadarJob, cf-migration-toolkit-public, dev-reference-offline-api, jobs-offline-api}`** | Rust (`rul-sqlite`) / TypeScript Workers repos | *0 direct `.aln` imports* | `nhtsa-edge-api/rulite/Cargo.lock`, Cloudflare Worker TS packages | SKY Honest N/A (non-Alien runtimes) |

---

## 3. Coverage Matrix: All 18 `alien-libs` Packages -> Downstream Consumers

| # | Folder | Package | Target SemVer | Primary Downstream Consumers |
|---:|---|---|---|---|
| 1 | `coreprinciples` | `alien-coreprinciples` | `0.1.0` | `alien-harness-desktop`, `aikit-world-si`, `aikit-world-si-desktop`, `alien-speech` (`as_mcp_core`), `alien-pit` |
| 2 | `cropdiff` | `alien-cropdiff` | `0.1.0` | `aikit-world-si-desktop` |
| 3 | `flowmatch` | `alien-flowmatch` | `0.1.1` *(bumped)* | `alien-inference`, `alien-dllm`, `alien-dllm-demo` |
| 4 | `hybridbridge` | `alien-hybridbridge` | `0.1.0` | `aikit-world-si`, `aikit-world-si-desktop` |
| 5 | `isodiorama` | `alien-isodiorama` | `0.1.0` | `aikit-comic-pages`, `aikit-world-si` |
| 6 | `libvitals` | `alien-libvitals` | `0.1.0` *(new)* | `alien-libs` CI (`make check-vitals`), `alien-pit`, `alien-candle`, `alien-dllm`, `alien-harness-desktop` |
| 7 | `membudget` | `alien-membudget` | `0.1.1` *(bumped)* | `alien-candle`, `alien-dllm`, `alien-inference`, `alien-speech` |
| 8 | `pose14` | `alien-pose14` | `0.1.0` | `aikit-world-si` (`#54`) |
| 9 | `redact` | `alien-redact` | `0.1.1` *(bumped)* | `alien-harness-desktop`, `alien-candle`, `alien-speech`, `aikit-world-si-desktop` |
| 10 | `regcheck` | `alien-regcheck` | `0.1.0` | `alien-libs` (`registry/`), `alien-harness-desktop`, `alien-pit` |
| 11 | `rope` | `alien-rope` | `0.1.1` *(bumped)* | `alien-inference`, `alien-candle`, `alien-dllm`, `alien-speech` |
| 12 | `safetensors` | `alien-safetensors` | `0.1.1` *(bumped)* | `alien-inference`, `alien-candle`, `alien-dllm`, `alien-speech` |
| 13 | `springpolicy` | `alien-springpolicy` | `0.1.0` | `aikit-world-si` |
| 14 | `statemachine` | `alien-statemachine` | `0.1.0` | `aikit-comic-pages`, `alien-harness-desktop` |
| 15 | `temporalflicker` | `alien-temporalflicker` | `0.1.0` | `aikit-world-si-desktop` |
| 16 | `tilelod` | `alien-tilelod` | `0.1.0` | `aikit-comic-pages` |
| 17 | `tokenizer` | `alien-tokenizer` | `0.1.1` *(bumped)* | `alien-inference`, `alien-candle`, `alien-candle-demo`, `alien-dllm` |
| 18 | `weightedaxes` | `alien-weightedaxes` | `0.1.0` | `alien-libs` (`vitals/redteam_10axis_cli.aln`), `alien-candle`, `alien-dllm`, `aikit-world-si` |

---

## 4. Standard Downstream Pinning Protocol (Drop-In `deps.lock` + `alien-libvitals`)

Every downstream Alien repository pins consumed leaves using two fail-closed checks:

1. **Lock Entry (`deps.lock` / `vitals_pin.lock` format):**
   ```text
   # <folder> <git-tag> <source_sha256> <canonical_pin_spec>
   redact redact-v0.1.1 <64-hex-sha256> alien-redact@0.1.1#sha256:<64-hex-sha256>
   ```
2. **Fail-Closed `Makefile` Verification (`make check-deps`):**
   ```makefile
   check-deps:
   	@awk '!/^#/ && NF >= 3 { print $$3 "  deps/" $$1 "/lib/" $$1 ".aln" }' deps.lock | shasum -a 256 -c --quiet
   	@echo "[OK] All pinned alien-libs source SHA-256 digests verified"
   ```
3. **Upgrade Policy (`#8033` Reversible & Vitals-Gated):**
   - Downstream services NEVER float on `main`.
   - Bumping `<pkg>` from `0.1.0` -> `0.1.1` requires:
     1. Valid `pin_spec` (`libvitals` `validate-pin-spec` == `1`).
     2. `vitals_ledger.json` SLA grade `A_PLUS` or `A` (`pit_bps >= 9000`, `unviable == 0`, `--gc-size 65536` PASS, `<= 1000 bps` speed/RSS delta vs prior version).
     3. Matching GitHub Vitals Tracking Issue recorded in [`vitals/README.md`](README.md) and `vitals/vitals_ledger.json`.

---

## 5. Verified Live `pin_spec` Lock Table (`vitals/vitals_pin.lock`)

| Folder | Tag | Verified `pin_spec` | Vitals Issue |
|---|---|---|---|
| `coreprinciples` | `coreprinciples-v0.1.0` | `alien-coreprinciples@0.1.0#sha256:98e4e84539881bae9ef3a37fb64040812e65e421d392547bb0d5319c30b51819` | [#26](https://github.com/AIKitLLC/alien-libs/issues/26) |
| `cropdiff` | `cropdiff-v0.1.0` | `alien-cropdiff@0.1.0#sha256:157fff33ee22d57f93b85e4869ef4c9784496777290e1d3cf8a7e92a7f3a80f1` | [#27](https://github.com/AIKitLLC/alien-libs/issues/27) |
| `flowmatch` | `flowmatch-v0.1.1` | `alien-flowmatch@0.1.1#sha256:f3e6413df63e65a1624eaf20ca0f054db71d9f695721d40b5b3944f399901596` | [#28](https://github.com/AIKitLLC/alien-libs/issues/28) |
| `hybridbridge` | `hybridbridge-v0.1.0` | `alien-hybridbridge@0.1.0#sha256:67e5dee93515aa3883a5441cb356f287ce30df7b7deb8ce9a8671900ee140c30` | [#29](https://github.com/AIKitLLC/alien-libs/issues/29) |
| `isodiorama` | `isodiorama-v0.1.0` | `alien-isodiorama@0.1.0#sha256:0b459a7bbdbcd26625fdb41777decbce92460ab739f5cba7f057f1f2231ed68a` | [#30](https://github.com/AIKitLLC/alien-libs/issues/30) |
| `libvitals` | `libvitals-v0.1.0` | `alien-libvitals@0.1.0#sha256:eec6b289fb61c2c4ab8fae9a647a7d6b34358f2555b838433036c17d348e00af` | [#31](https://github.com/AIKitLLC/alien-libs/issues/31) |
| `membudget` | `membudget-v0.1.1` | `alien-membudget@0.1.1#sha256:f66c91c3a0fa37586653edd0f30822772c08a3ae169d66eff8d318b5d6f8b4ee` | [#32](https://github.com/AIKitLLC/alien-libs/issues/32) |
| `pose14` | `pose14-v0.1.0` | `alien-pose14@0.1.0#sha256:50527112c30cec6cabc519ddd8f39243c0136f5d2ebf85c39fd81d830a2a1bab` | [#33](https://github.com/AIKitLLC/alien-libs/issues/33) |
| `redact` | `redact-v0.1.1` | `alien-redact@0.1.1#sha256:b20303528e6568c5f099e9115d07327ca05975439ae89fab7abdfcf17c567625` | [#34](https://github.com/AIKitLLC/alien-libs/issues/34) |
| `regcheck` | `regcheck-v0.1.0` | `alien-regcheck@0.1.0#sha256:bf6dd7f1e8076bcb1adacbd4a1ef07a7caefa24a7aa3c045b5435ee263152dc2` | [#35](https://github.com/AIKitLLC/alien-libs/issues/35) |
| `rope` | `rope-v0.1.1` | `alien-rope@0.1.1#sha256:85b5491a08e8c925c6d50071ae80badef572ea388882c575bae3388d0c087e1f` | [#36](https://github.com/AIKitLLC/alien-libs/issues/36) |
| `safetensors` | `safetensors-v0.1.1` | `alien-safetensors@0.1.1#sha256:694409484bee7fd3661401adca422e38a6add5732da314b6679240d0b31c7c39` | [#37](https://github.com/AIKitLLC/alien-libs/issues/37) |
| `springpolicy` | `springpolicy-v0.1.0` | `alien-springpolicy@0.1.0#sha256:e18148f515ea6c4a07feb2562bdca8e700f4bad3346f69166f2383fb9de14d80` | [#38](https://github.com/AIKitLLC/alien-libs/issues/38) |
| `statemachine` | `statemachine-v0.1.0` | `alien-statemachine@0.1.0#sha256:fad2ed4daf78b507b9a24858114d637f4186f0fb8a6d6bbc7498ad462e127ed8` | [#39](https://github.com/AIKitLLC/alien-libs/issues/39) |
| `temporalflicker` | `temporalflicker-v0.1.0` | `alien-temporalflicker@0.1.0#sha256:15edd6bccfcf3d3d0ec42c70cbf610952a0cb2dbb9222ffee221d1711b4b2fd0` | [#40](https://github.com/AIKitLLC/alien-libs/issues/40) |
| `tilelod` | `tilelod-v0.1.0` | `alien-tilelod@0.1.0#sha256:1afdcb7cdfa3c5c73fa0eaaace454476963859b31dec24aed581e6584211b5d0` | [#41](https://github.com/AIKitLLC/alien-libs/issues/41) |
| `tokenizer` | `tokenizer-v0.1.1` | `alien-tokenizer@0.1.1#sha256:5eaf08b74daeeaffa050e966e6f68155becf9c077d5734fa24ee7140ae707791` | [#42](https://github.com/AIKitLLC/alien-libs/issues/42) |
| `weightedaxes` | `weightedaxes-v0.1.0` | `alien-weightedaxes@0.1.0#sha256:b22d12515285d1969a2a2b007b299feadbea78653f9bcb92a9322b8a97304e78` | [#43](https://github.com/AIKitLLC/alien-libs/issues/43) |
