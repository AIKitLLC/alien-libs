# `alien-libs` Vitals, Content-Hash Pinning & 10-Axis Red-Team Ledger

- **Governance Anchor:** [`AIKitLLC/lumilink-be#8033`](https://github.com/AIKitLLC/lumilink-be/issues/8033) (Core Principles v1.0: Root WHY First · SKY Honest Evidence Only · 2-Tier Reflective Symbiosis · 3-Layer Security · Agentic DX First)
- **Fail-Closed Gate Engine:** [`libvitals/`](../libvitals/) (`vitals/vitals_cli.aln` -> `make check-vitals`, `alien-pit` **9519 bps**, `0` unviable)
- **Fleet Summary (18/18 Pure-Alien `--caps none` Packages):**
  - **18/18 `pit_gated: true`** (`min = 9049 bps`, `max = 9896 bps`, **`0` unviable mutants across all 18 packages**)
  - **18/18 `--gc-size 65536` PASS** (64 KiB constrained-heap survival)
  - **6 Hardened & SemVer-Bumped (`0.1.0 -> 0.1.1`):** `flowmatch`, `membudget`, `redact`, `rope`, `safetensors`, `tokenizer`
  - **1 New Governance Leaf (`0.1.0`):** `libvitals` (`BLOCK_HASH_DRIFT_WITHOUT_BUMP`, pin spec parser, Vitals SLA & version-delta evaluator)
  - **Vitals SLA Distribution:** `8 A_PLUS`, `6 A`, `4 B`, **`0 BLOCK`**

---

## 1. Master 18-Library Vitals & Tracking Issue Index

| # | Package | SemVer | Speed (`ns/op`, `ops/s`) | 3-Size Scaling | Peak RSS | `--gc-size 65536` | `alien-pit` (`0` unv) | SLA | Tracking Issue |
|---:|---|---|---:|---:|---:|---|---:|---|---|
| 1 | [`coreprinciples/`](../coreprinciples/) | `0.1.0` | `4,113 ns` (`243,111/s`) | `10990 bps` | `5,408 KiB` | PASS (`9982 bps`) | **`9885 bps`** (`173/175`) | **`A`** | [#26](https://github.com/AIKitLLC/alien-libs/issues/26) |
| 2 | [`cropdiff/`](../cropdiff/) | `0.1.0` | `11,033 ns` (`90,634/s`) | `9717 bps` | `1,920 KiB` | PASS (`10242 bps`) | **`9705 bps`** (`297/306`) | **`A_PLUS`** | [#27](https://github.com/AIKitLLC/alien-libs/issues/27) |
| 3 | [`flowmatch/`](../flowmatch/) | `0.1.0 -> 0.1.1` | `895 ns` (`1,117,318/s`) | `8076 bps` | `6,144 KiB` | PASS (`9385 bps`) | **`9843 bps`** (`63/64`) | **`A`** | [#28](https://github.com/AIKitLLC/alien-libs/issues/28) |
| 4 | [`hybridbridge/`](../hybridbridge/) | `0.1.0` | `4,943 ns` (`202,292/s`) | `4194 bps` | `2,112 KiB` | PASS (`9919 bps`) | **`9593 bps`** (`165/172`) | **`A_PLUS`** | [#29](https://github.com/AIKitLLC/alien-libs/issues/29) |
| 5 | [`isodiorama/`](../isodiorama/) | `0.1.0` | `943 ns` (`1,060,070/s`) | `5694 bps` | `1,792 KiB` | PASS (`9013 bps`) | **`9633 bps`** (`184/191`) | **`A_PLUS`** | [#30](https://github.com/AIKitLLC/alien-libs/issues/30) |
| 6 | [`libvitals/`](../libvitals/) | `0.1.0` *(new)* | `199 ns` (`5,007,511/s`) | `8766 bps` | `1,856 KiB` | PASS (`7336 bps`) | **`9519 bps`** (`198/208`) | **`A_PLUS`** | [#31](https://github.com/AIKitLLC/alien-libs/issues/31) |
| 7 | [`membudget/`](../membudget/) | `0.1.0 -> 0.1.1` | `101 ns` (`9,852,216/s`) | `10326 bps` | `6,128 KiB` | PASS (`10396 bps`) | **`9352 bps`** (`130/139`) | **`A`** | [#32](https://github.com/AIKitLLC/alien-libs/issues/32) |
| 8 | [`pose14/`](../pose14/) | `0.1.0` | `3,050 ns` (`327,868/s`) | `10000 bps` | `2,160 KiB` | PASS (`10245 bps`) | **`9745 bps`** (`268/275`) | **`A_PLUS`** | [#33](https://github.com/AIKitLLC/alien-libs/issues/33) |
| 9 | [`redact/`](../redact/) | `0.1.0 -> 0.1.1` | `2,800 ns` (`357,142/s`) | `12053 bps` | `3,776 KiB` | PASS (`12946 bps`) | **`9333 bps`** (`672/720`) | **`A`** | [#34](https://github.com/AIKitLLC/alien-libs/issues/34) |
| 10 | [`regcheck/`](../regcheck/) | `0.1.0` | `1,593 ns` (`627,615/s`) | `15383 bps` | `1,856 KiB` | PASS (`12969 bps`) | **`9659 bps`** (`142/147`) | **`A_PLUS`** | [#35](https://github.com/AIKitLLC/alien-libs/issues/35) |
| 11 | [`rope/`](../rope/) | `0.1.0 -> 0.1.1` | `10,100 ns` (`99,009/s`) | `9234 bps` | `6,384 KiB` | PASS (`10213 bps`) | **`9733 bps`** (`73/75`) | **`A`** | [#36](https://github.com/AIKitLLC/alien-libs/issues/36) |
| 12 | [`safetensors/`](../safetensors/) | `0.1.0 -> 0.1.1` | `520 ns` (`1,923,076/s`) | `1100 bps` | `6,144 KiB` | PASS (`10192 bps`) | **`9166 bps`** (`187/204`) | **`B`** | [#37](https://github.com/AIKitLLC/alien-libs/issues/37) |
| 13 | [`springpolicy/`](../springpolicy/) | `0.1.0` | `21,650 ns` (`46,189/s`) | `9188 bps` | `2,944 KiB` | PASS (`10346 bps`) | **`9230 bps`** (`240/260`) | **`A`** | [#38](https://github.com/AIKitLLC/alien-libs/issues/38) |
| 14 | [`statemachine/`](../statemachine/) | `0.1.0` | `222 ns` (`4,494,382/s`) | `5749 bps` | `1,776 KiB` | PASS (`8333 bps`) | **`9053 bps`** (`220/243`) | **`B`** | [#39](https://github.com/AIKitLLC/alien-libs/issues/39) |
| 15 | [`temporalflicker/`](../temporalflicker/) | `0.1.0` | `7,700 ns` (`129,870/s`) | `12026 bps` | `1,904 KiB` | PASS (`10475 bps`) | **`9583 bps`** (`299/312`) | **`A_PLUS`** | [#40](https://github.com/AIKitLLC/alien-libs/issues/40) |
| 16 | [`tilelod/`](../tilelod/) | `0.1.0` | `880 ns` (`1,136,363/s`) | `870 bps` | `1,744 KiB` | PASS (`10000 bps`) | **`9083 bps`** (`317/349`) | **`B`** | [#41](https://github.com/AIKitLLC/alien-libs/issues/41) |
| 17 | [`tokenizer/`](../tokenizer/) | `0.1.0 -> 0.1.1` | `8,980 ns` (`111,358/s`) | `9486 bps` | `6,096 KiB` | PASS (`10000 bps`) | **`9049 bps`** (`771/852`) | **`B`** | [#42](https://github.com/AIKitLLC/alien-libs/issues/42) |
| 18 | [`weightedaxes/`](../weightedaxes/) | `0.1.0` | `99 ns` (`10,062,893/s`) | `10000 bps` | `1,760 KiB` | PASS (`10000 bps`) | **`9896 bps`** (`192/194`) | **`A_PLUS`** | [#43](https://github.com/AIKitLLC/alien-libs/issues/43) |

---

## 2. Canonical Immutable Downstream Pin Specs (`vitals/vitals_pin.lock`)

Downstream repositories pin exact source content via `<name>@<major>.<minor>.<patch>#sha256:<source_sha256>`. Any edit to `<pkg>/lib/*.aln` without bumping `<pkg>/alien.sexp` fails `make check-vitals` with `BLOCK_HASH_DRIFT_WITHOUT_BUMP`.

| Folder | Git Tag | Immutable `pin_spec` | Vitals Issue |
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

---

## 3. Artifacts & Verification Commands

- **Vitals Ledger & Lockfile:** [`vitals_ledger.json`](vitals_ledger.json) · [`vitals_pin.lock`](vitals_pin.lock)
- **Downstream Consumption & Migration Matrix:** [`downstream_pinning_matrix.md`](downstream_pinning_matrix.md)
- **Brutal SKY Red-Team Benchmark (10 Competitor Library Suites × 10 Multi-Level Weighted Axes):**
  - Report: [`redteam_10libs_10axes_report.md`](redteam_10libs_10axes_report.md) (`#1` Rust `core`/Nursery `77.33 / 100` vs `#2` `AIKitLLC/alien-libs` `74.73 / 100`, `0` inflated 100s, `0 bps` math drift via Pure-Alien `vitals/redteam_10axis_cli.aln`)
  - Data: [`redteam_10libs_10axes_rubric.json`](redteam_10libs_10axes_rubric.json) · [`redteam_10libs_10axes_competitors.json`](redteam_10libs_10axes_competitors.json) · [`redteam_10libs_10axes_results.json`](redteam_10libs_10axes_results.json)

```bash
# Run all 18 package tests, SemVer/SHA-256 vitals gate, registry gate, and ADE MCP smoke test:
make -j test
make check-vitals
node registry/verify_registry.mjs
node ade/smoke-test.mjs
```
