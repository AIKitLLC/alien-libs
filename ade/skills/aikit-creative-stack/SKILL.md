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
| `pose14` | Physics-constrained 14-bone procedural pose & IK solver (`aikit-world-si`) | `--caps none` |
| `isodiorama` | Isometric 3D dollhouse / cutaway geometry & hotspot kernel (`aikit-world-si-desktop`) | `--caps none` |
| `cropdiff` | Deterministic 5-crop diagnostic diff & visual QA refiner (`aikit-comic-pages`) | `--caps none` |
| `weightedaxes` | 30 multi-level weighted axes deterministic benchmark scorer | `--caps none` |

## 1-Command Smoke Test

```bash
make -j test && node ade/smoke-test.mjs
```
