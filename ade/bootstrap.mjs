#!/usr/bin/env node
/**
 * ade/bootstrap.mjs -- Zero-dependency 1-command Cross-ADE onboarding CLI for AIKitLLC/alien-libs.
 *
 * Usage:
 *   node ade/bootstrap.mjs --client <antigravity|claude-code|codex|gemini-cli|cursor|all> [--print]
 *   node ade/bootstrap.mjs --verify
 *
 * Zero hardcoded user paths: emits portable env-var templates referencing $ALIEN_LIBS_DIR, $HOME, and $AIKIT_STUDIO_MCP_TOKEN.
 */

import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const REPO_ROOT = resolve(__dirname, "..");

const CLIENTS = {
  antigravity: {
    file: "configs/antigravity.mcp.json",
    targetHint: "$HOME/.gemini/antigravity/mcp_config.json",
  },
  "claude-code": {
    file: "configs/claude-code.mcp.json",
    targetHint: "<repo>/.mcp.json",
  },
  codex: {
    file: "configs/codex.config.toml",
    targetHint: "$HOME/.codex/config.toml",
  },
  "gemini-cli": {
    file: "configs/gemini-cli.settings.json",
    targetHint: "$HOME/.gemini/settings.json",
  },
  cursor: {
    file: "configs/cursor.mcp.json",
    targetHint: "<repo>/.cursor/mcp.json",
  },
};

function parseArgs(argv) {
  const out = { client: "all", verify: false, json: false };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === "--client" && i + 1 < argv.length) {
      out.client = argv[i + 1];
      i += 1;
    } else if (a === "--verify") {
      out.verify = true;
    } else if (a === "--json") {
      out.json = true;
    }
  }
  return out;
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  const registryPath = join(REPO_ROOT, "registry", "registry.json");
  const abiPath = join(REPO_ROOT, "registry", "alien_abi.json");
  const wasmPath = join(__dirname, "wasm", "aikit_ade_kernels.wasm");
  const alienBin = join(process.env.ALIEN_BIN_DIR || join(process.env.HOME || "", ".alien", "bin"), "alien-run");

  if (opts.verify) {
    const reg = JSON.parse(readFileSync(registryPath, "utf8"));
    const abi = JSON.parse(readFileSync(abiPath, "utf8"));
    const summary = {
      ok: true,
      wasmKernelPresent: existsSync(wasmPath),
      zeroCompilerInstall: existsSync(wasmPath),
      alienRunPresent: existsSync(alienBin),
      ciPinVersion: abi.ciPin.version,
      registeredPackages: reg.packages.length,
      supportedClients: Object.keys(CLIENTS),
      resources: ["studio://principles/core", "studio://registry/index", "studio://vitals/ledger"],
      smokeCommand: "node registry/verify_registry.mjs && node tools/check_catalog.mjs && node ade/smoke-test.mjs",
    };
    console.log(JSON.stringify(summary, null, 2));
    return;
  }

  const selected =
    opts.client === "all"
      ? Object.keys(CLIENTS)
      : Object.prototype.hasOwnProperty.call(CLIENTS, opts.client)
        ? [opts.client]
        : null;

  if (!selected) {
    console.error(`Unknown --client '${opts.client}'. Supported: ${Object.keys(CLIENTS).join(", ")}, all`);
    process.exit(1);
  }

  const items = selected.map((name) => {
    const meta = CLIENTS[name];
    return {
      client: name,
      targetHint: meta.targetHint,
      configPath: `ade/${meta.file}`,
      content: readFileSync(join(__dirname, meta.file), "utf8"),
    };
  });

  if (opts.json) {
    console.log(
      JSON.stringify(
        {
          envSetup: [
            'export ALIEN_LIBS_DIR="$PWD"',
            'export ALIEN_BIN_DIR="$HOME/.alien/bin"',
            'export AIKIT_STUDIO_MCP_TOKEN="<your-token>"',
          ],
          clients: items,
        },
        null,
        2,
      ),
    );
    return;
  }

  console.log("# AIKitLLC/alien-libs 1-Command Cross-ADE Setup (Core Principles v1.0 #8033)");
  console.log('export ALIEN_LIBS_DIR="$PWD"');
  console.log('export ALIEN_BIN_DIR="$HOME/.alien/bin"');
  console.log('export AIKIT_STUDIO_MCP_TOKEN="<your-token>"');
  for (const item of items) {
    console.log(`\n## ${item.client} -> ${item.targetHint} (${item.configPath})`);
    console.log(item.content.trim());
  }
}

main();
