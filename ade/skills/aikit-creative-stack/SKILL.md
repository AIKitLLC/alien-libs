---
name: aikit-creative-stack
description: Unified Cross-ADE entry point for AIKit Studio MCP v2 and Pure-Alien creative leaf libraries (coreprinciples, pose14, isodiorama, cropdiff, weightedaxes) across Web, Cloudflare Workers, WASM, and macOS Desktop.
---

# AIKit Pure-Alien Creative & Agentic Stack

Use this skill to wire Antigravity, Claude Code, Codex, Gemini CLI, or Cursor to both:
- Local Pure-Alien leaf libraries (`aikit-alien-libs` stdio MCP server), and
- Remote AI Kit Studio MCP v2 (`https://studio.ai-kit.net/mcp/v2`).

## Zero-Friction ADE Setup

Export environment variables (never hardcode personal paths or tokens in repo files):
```bash
export ALIEN_LIBS_DIR="$PWD"
export ALIEN_BIN_DIR="$HOME/.alien/bin"
export AIKIT_STUDIO_MCP_TOKEN="<your-token>"
```

Drop the matching config from `ade/configs/` into your ADE:
- **Antigravity**: `ade/configs/antigravity.mcp.json`
- **Claude Code**: `ade/configs/claude-code.mcp.json` (`.mcp.json`)
- **OpenAI Codex CLI**: `ade/configs/codex.config.toml` (`~/.codex/config.toml`)
- **Gemini CLI**: `ade/configs/gemini-cli.settings.json` (`~/.gemini/settings.json`)
- **Cursor**: `ade/configs/cursor.mcp.json` (`.cursor/mcp.json`)

## Pure-Alien Leaf Libraries

| Package | Role | Isolation |
|---|---|---|
| `coreprinciples` | Core Principles v1.0 (`#8033`) SKY/WHY gate, `I*C/E` math, `studio://principles/core` envelope | `--caps none` |
| `receiptproof` | Chained tamper-evident SHA-256/FNV receipt verifier & `#8033` SKY provenance envelope | `--caps none` |
| `fixedarena` | Zero-allocation bounded generation-tagged slab/arena & ring allocator (100k-op soak, 0 heap growth) | `--caps none` |
| `regcheck` | Pure-Alien leaf registry & compiler ABI (`v0.1.1`/`v0.1.2`) compatibility validator | `--caps none` |
| `pose14` | Physics-constrained 14-bone procedural pose & IK solver (`aikit-world-si`) | `--caps none` |
| `isodiorama` | Isometric 3D dollhouse / cutaway geometry & hotspot kernel (`aikit-comic-pages`) | `--caps none` |
| `cropdiff` | Deterministic 5-crop diagnostic diff & visual QA refiner (`aikit-world-si-desktop`) | `--caps none` |
| `weightedaxes` | 30 multi-level weighted axes deterministic benchmark scorer | `--caps none` |
| `statemachine` | Deterministic reactive state machine & tiny byte-budget policy (`aikit-comic-pages`) | `--caps none` |
| `tilelod` | 2-tier Draft/Final tile-LOD viewport scheduler (`aikit-comic-pages`) | `--caps none` |
| `sdfaccel` | BVH/AABB spatial pruning, adaptive SDF sphere-tracing & FNV-1a frame receipt (`aikit-comic-pages`) | `--caps none` |
| `springpolicy` | 16-keyframe choreography & damped spring-damper secondary motion (`aikit-world-si`) | `--caps none` |
| `hybridbridge` | Fail-closed external-asset SHA-256 / SSRF / leak verifier (`aikit-world-si`) | `--caps none` |
| `edge_kernels_abi` | Single-source Edge WASM flat-ABI wire codec & chained FNV-1a receipt proof (`aikit-world-si`) | `--caps none` |
| `temporalflicker` | 16-frame luma flicker, optical-flow jitter & multi-viewport stability gate (`aikit-world-si-desktop`) | `--caps none` |
| `quality_daemon` | Persistent desktop quality sub-daemon router, DoS bounds & chained SHA-256 receipt verifier (`aikit-world-si-desktop`) | `--caps none` |

## 1-Command Bootstrap & Smoke Test

```bash
node ade/bootstrap.mjs --client all && node registry/verify_registry.mjs && node ade/smoke-test.mjs
```
