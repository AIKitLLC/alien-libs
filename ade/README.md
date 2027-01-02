# Cross-ADE MCP & Skills Integration Kit (`ade/`)

Zero-friction **Agentic DX** kit connecting **Antigravity, Claude Code, Codex, Gemini CLI, and Cursor** to `AIKitLLC/alien-libs` Pure-Alien leaf libraries and AI Kit Studio MCP v2 (`https://studio.ai-kit.net/mcp/v2`), governed by **Core Principles v1.0 (`aikit-core-principles@1.0`)**.

## Why

Passive docs drift and external ADE agents miss canonical invariants (`WHY First`, `SKY` evidence-only, Security First, `Score = I × C ÷ E`) at session startup. This kit turns `coreprinciples` (Pure-Alien, `--caps none --strict-types`) into a live, zero-dependency stdio MCP server exposing `studio://principles/core`, startup `instructions`, and allowlisted Pure-Alien leaf tooling across all 5 ADEs with zero hardcoded local paths.

## Contents

- `ade/mcp/server.mjs` — Zero-dependency Node.js (`>=18`) stdio MCP server (JSON-RPC 2.0), **WASM-first with zero Alien compiler install required**:
  - Mandatory `instructions` referencing `aikit-core-principles@1.0`
  - Read-only MCP Resources: `studio://principles/core` (hash change detection), `studio://registry/index` (live Pure-Alien WASM `regcheck` + `registry/alien_abi.json` ABI pin), and `studio://vitals/ledger` (18-package Vitals & immutable SHA-256 pin ledger)
  - Tools: `alien_get_started`, `coreprinciples_score`, `coreprinciples_audit`, `receiptproof_verify`, `fixedarena_soak`, `weightedaxes_score`, `alien_list_packages`, `list_alien_libs`, `alien_run_leaf`, `alien_libs.registry.list`, `alien_libs.registry.inspect`, `alien_libs.vitals.list`, `alien_libs.vitals.pin_inspect`
- `ade/wasm/aikit_ade_kernels.wasm` + `ade/mcp/wasm_runtime.mjs` — Prebuilt **0-import WASM** (`~46 KiB`, `< 5 ms` cold start, `0` memory page growth over 10,000 calls) compiled from Pure-Alien (`coreprinciples`, `receiptproof`, `fixedarena`, `regcheck`, `weightedaxes`) so any ADE runs immediately with `PATH=""` / no `alien` binary installed
- `ade/bootstrap.mjs` — 1-command Cross-ADE setup & diagnostics CLI (`node ade/bootstrap.mjs --client antigravity|claude-code|codex|gemini-cli|cursor|all`)
- `ade/mcp/coreprinciples_cli.aln` — Optional native Pure-Alien CLI adapter (when `alien-run` is installed)
- `ade/configs/` — Drop-in stdio + HTTP MCP v2 configs (env-var parameterized, zero hardcoded paths):
  - `antigravity.mcp.json`
  - `claude-code.mcp.json`
  - `codex.config.toml`
  - `gemini-cli.settings.json`
  - `cursor.mcp.json`
- `ade/skills/` — Progressive-disclosure `SKILL.md` modules:
  - `alien-leaf-dx/SKILL.md`
  - `aikit-core-principles/SKILL.md`
  - `aikit-creative-stack/SKILL.md`
- `ade/smoke-test.mjs` — 1-command end-to-end verification (config parsing, leak hygiene, skill frontmatter, live stdio MCP handshake)

## 1-Command Verification & Bootstrap

```bash
export ALIEN_LIBS_DIR="$PWD"
node ade/bootstrap.mjs --verify && node registry/verify_registry.mjs && node ade/smoke-test.mjs
```
