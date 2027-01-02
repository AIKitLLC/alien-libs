---
name: "Vitals Ledger ([Vitals][<pkg>])"
about: "Per-library Vitals, Memory Footprint, PIT & Immutable SHA-256 Pin Ledger (#8033 SKY)"
title: "[Vitals][<pkg>] Per-Version Benchmark, Memory Footprint, PIT & Pin Ledger"
labels: []
---

## Root WHY & Governance (`aikit-core-principles@1.0`)

Dedicated per-library Vitals, Memory Footprint, Mutation Testing (`alien-pit`), and Immutable Content-Hash Pinning ledger for **`alien-<pkg>`** (`<pkg>/`), governed by `aikit-core-principles@1.0` (**Root WHY First**, **SKY — Real Measured Evidence Only**, **3-Layer Fail-Closed Security**, **Agentic DX First**).

Downstream services must never float on unverified `main` edits or manifest-only hashes: every version bump pins exact `source_sha256` and `manifest_sha256` digests, and GitHub Actions (`.github/workflows/vitals-auto-comment.yml`) automatically upserts tamper-proof CI Vitals comments onto this issue on every PR and `main` push modifying this package.

---

## 1. Package Metadata & Immutable Downstream Pin

| Field | Value |
|---|---|
| **Folder / Package** | `<pkg>/` (`alien-<pkg>`) |
| **Infra Group** | `<ai-inference \| audio-speech \| graphics-media \| algorithms-math \| security-governance \| verification-dx>` |
| **Summary** | `<one-line summary of this pure-Alien leaf>` |
| **Current SemVer (`prev -> curr`)** | `0.1.0 -> 0.1.0` (tag: `<pkg>-v0.1.0`) |
| **Capability Isolation** | `--strict-types --caps none` (zero ambient I/O, FS, network, or FFI) |
| **Source Files Hashed** | `<pkg>/lib/<pkg>.aln` |
| **`source_sha256`** | `<64-hex-sha256>` |
| **`manifest_sha256` (`alien.sexp`)** | `<64-hex-sha256>` |
| **Canonical Immutable `pin_spec`** | `alien-<pkg>@0.1.0#sha256:<64-hex-sha256>` |
| **Downstream Consumers** | `<list downstream services or none>` |

```text
# Copy-paste lock entry (deps.lock / vitals_pin.lock):
<pkg> <pkg>-v0.1.0 <source_sha256> alien-<pkg>@0.1.0#sha256:<source_sha256>
```

---

## 2. Current Measured Vitals (`v0.1.0`, `<OS>/<arch>` Native `-O2`)

| Vital Category | Metric | Measured Value | SLA Budget / Gate |
|---|---|---|---|
| **Speed** | Steady-State Latency / Suite Wall | **`<value>`** | Recorded (SKY) |
| **Speed Tail** | `p50` / `p95` / `p99` | `<p50>` / `<p95>` / `<p99>` | Recorded (SKY) |
| **3-Size Scaling** | `n0 / n1 / n2` (`bps` or `perfguard` growth) | `<measured scaling or N/A>` | Blocks superlinear / `O(N^2)` |
| **Memory Footprint** | OS Peak RSS (`/usr/bin/time -l` or `-v`) | **`<rss> KiB`** (`--gc-size 65536` RSS: `<gc-rss> KiB`) | Enforced by `ade-budgets.json` |
| **Constrained Heap** | `--gc-size 65536` (64 KiB GC Stress) | **PASS** | Mandatory PASS |
| **Binary Footprint** | Standalone Native `-O2` Test/Bench Binary | `<bytes> B` (`<kib> KiB`) | Recorded |
| **Mutation Rigor** | `alien-pit` Deterministic Score (K=2) | **`<bps> bps`** (`<killed>/<total>` killed, **`0` unviable**) | `>= 9000 bps`, `0` unviable |
| **Overall Vitals SLA** | Gate Verdict | **`PASS`** | Fail-closed in CI |

---

## 3. Version-by-Version Vitals Ledger

| Version | `source_sha256` (prefix) | `alien-pit` (K=2) | Speed | Peak RSS | `--gc-size 65536` | Verdict | Release Notes |
|---|---|---:|---:|---:|---|---|---|
| `v0.1.0` | `<16-hex>...` | `<bps> bps` | `<speed>` | `<rss> KiB` | PASS | `PASS` | Initial baseline verified under default GC & `--gc-size 65536`. |

---

## 4. Brutal SKY Red-Team Gap vs Closest Competitor

- **Closest Competitor Suite:** `<competitor suite>`
- **Closest Competitor Library:** `<competitor library>`
- **Axes Lost in Red-Team Audit:** `<honest axes where competitor leads>`
- **Honest SKY Gap:** `<concrete algorithmic, SIMD, or RSS floor gap>`
- **Next-Version Vitals Target:** `<next SemVer target with measurable speed/RSS/PIT goals>`

---

## 5. Automated CI Vitals Comments (`vitals-auto-comment`)

> Every PR or `main` push touching `<pkg>/lib/**` or `<pkg>/alien.sexp` automatically triggers `.github/workflows/vitals-auto-comment.yml` (`tools/post_ci_vitals.mjs`), which idempotently upserts a tamper-proof `<!-- vitals-ci:v1 scope=... pkg=<pkg> -->` comment below containing live CI measurements (`ns/op` or native `-O2` wall time, 3-size scaling, OS Peak RSS, `--gc-size 65536`, binary size, `source_sha256`, `manifest_sha256`, and immutable `pin_spec`).
>
> Contributors do **not** need to hand-copy CI benchmark tables into issue comments. For optional local K=2 `alien-pit` ledger snapshots posted manually by maintainers, use the marker `<!-- vitals-local-pit:v1 pkg=<pkg> -->`:

```markdown
<!-- vitals-local-pit:v1 pkg=<pkg> -->
### Local K=2 `alien-pit` Snapshot — `alien-<pkg>` (`v<ver>`)
- **Commit:** `<full-sha>` (PR `#<pr>`)
- **`source_sha256`:** `<64-hex>`
- **`alien-pit` (K=2):** `<bps> bps` (`<killed>/<total>` killed, `0` unviable, `0` new pragmas)
- **Honest SKY Gap Update:** <concise competitor delta>
```
