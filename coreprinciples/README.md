# alien-coreprinciples

Deterministic runtime primitives for **Core Principles v1.0** (Root WHY First, SKY evidence-only, 2-Tier Reflective Symbiosis, 3-Layer Filter & Security First, Decision Doctrine `Score = Impact × Confidence ÷ Effort`) in pure [Alien](https://github.com/alienlang/alien).

No I/O, no capabilities (`--caps none --strict-types`), composed from 4 zero-import pure sub-leaves (`coreprinciples.scoring`, `coreprinciples.hash`, `coreprinciples.audit`, `coreprinciples.json`).

```lisp
(import coreprinciples :as cp)

(cp/cp-score-x100 5 5 2)                           ; 1250 (= 12.50, P0)
(cp/cp-priority-band 2 2 5 t)                      ; 0 (CP-BAND-SECURITY: security always first)
(cp/cp-can-edit-principles? (cp/CP-ROLE-AGENT) t)  ; nil (agents are read-only)
(cp/cp-build-resource-envelope "")                 ; JSON envelope for studio://principles/core
```

## Capabilities

- **Decision Doctrine math**: exact `cp-score-x100`, security-first `cp-priority-band`, and rational cross-multiplied `cp-compare-priority` (zero truncation bias).
- **3-Layer Filter & Owner Anchor**: `cp-can-edit-principles?` (Owner/Admin web-only) and `cp-context-allowed?` (tenant isolation + Tier-1 immutability).
- **Deterministic hash & verification**: dual-lane 64-bit FNV-1a (`cp-hash64-hex`), full-length hex comparison (`cp-verify-hash?`), SHA-256 format check (`cp-valid-sha256-hex?`), and fail-closed `cp-hash-changed?`.
- **SKY / WHY compliance gate**: bounded (`64 KiB` DoS cap) scanner (`cp-audit-flags`, `cp-audit-report`) checking WHY anchor, evidence anchor, explicit inference labeling, secret/path leak hygiene, and Tier-1 override attempts.
- **MCP Envelope generators**: RFC 8259 JSON escaper (`cp-json-escape`), read-only `studio://principles/core` resource builder (`cp-build-resource-envelope`), and `studio_get_started` startup instructions builder (`cp-build-startup-instructions`).

## Use it

```bash
alien-run --lib-dir alien-libs/coreprinciples/lib your_program.aln
```

## Test

```bash
make test
make mutation PIT=/path/to/alien-pit
```

## License

MIT or Apache-2.0, at your option.
