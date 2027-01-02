# C-ABI Export Contract (`cabi/`)

Clean, zero-dependency C99 header contract (`aikit_alien_leaves.h`) and deterministic layout/size/alignment/enum verifier (`cabi_check.c`) for embedding `AIKitLLC/alien-libs` Pure-Alien leaves into iOS, Android, macOS (Swift/ObjC), Linux, Windows, Unity (P/Invoke), and Rust (`extern "C"`).

## Covered Leaf Contracts (8)

1. `coreprinciples` — Core Principles v1.0 (`#8033`) priority bands, SKY/WHY gate flags, compliance struct
2. `receiptproof` — Chained tamper-evident receipt flags and `ChainAudit` layout
3. `fixedarena` — 9-word flat arena header and generation-tagged status codes
4. `pose14` — 14-bone 3D vector and deterministic walk-cycle audit struct
5. `statemachine` — `<= 1 KiB` policy limits and `TickResult` layout
6. `tilelod` — `DirtyRect` and `FrameSummary` structs + DoS caps
7. `cropdiff` — 5-crop bounding box and `RegionMetrics` layout
8. `temporalflicker` — 16-frame luma flicker & optical-flow `Report` layout

## Verify

```bash
make -C cabi test && make -C cabi clean
```
