#!/usr/bin/env node
/**
 * ade/smoke-test.mjs -- 1-command end-to-end verification for the Cross-ADE MCP & Skills Integration Kit.
 *
 * Verifies:
 *   1. All 5 ADE config files (Antigravity, Claude Code, Codex, Gemini CLI, Cursor) parse & have ZERO leak paths.
 *   2. All 3 SKILL.md files have valid frontmatter & ZERO leak paths.
 *   3. Live stdio MCP handshake with ade/mcp/server.mjs executing Pure-Alien `coreprinciples`:
 *      - initialize (verifies #8033 Core Principles v1.0 instructions)
 *      - resources/list + resources/read (studio://principles/core)
 *      - tools/list + tools/call (alien_get_started, coreprinciples_score, coreprinciples_audit, alien_list_packages)
 */

import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const REPO_ROOT = resolve(__dirname, "..");

const LEAK_PATTERNS = [
  "/" + "Users" + "/",
  "/" + "home" + "/",
  "ghp" + "_",
  "sk" + "-live",
  "sk" + "-proj",
];

function assertNoLeaks(label, text) {
  for (const pat of LEAK_PATTERNS) {
    assert.equal(text.includes(pat), false, `Leak hygiene violation in ${label}: found forbidden pattern`);
  }
}

function checkConfigs() {
  const jsonConfigs = [
    "configs/antigravity.mcp.json",
    "configs/claude-code.mcp.json",
    "configs/gemini-cli.settings.json",
    "configs/cursor.mcp.json",
  ];
  for (const rel of jsonConfigs) {
    const raw = readFileSync(join(__dirname, rel), "utf8");
    assertNoLeaks(rel, raw);
    const parsed = JSON.parse(raw);
    assert.ok(parsed.mcpServers && parsed.mcpServers["aikit-alien-libs"], `${rel} missing aikit-alien-libs`);
    assert.ok(parsed.mcpServers["aikit-studio"], `${rel} missing aikit-studio`);
  }

  const tomlRel = "configs/codex.config.toml";
  const tomlRaw = readFileSync(join(__dirname, tomlRel), "utf8");
  assertNoLeaks(tomlRel, tomlRaw);
  assert.ok(tomlRaw.includes("[mcp_servers.aikit-alien-libs]"), "codex config missing aikit-alien-libs");
  assert.ok(tomlRaw.includes("[mcp_servers.aikit-studio]"), "codex config missing aikit-studio");
  assert.ok(tomlRaw.includes("https://studio.ai-kit.net/mcp/v2"), "codex config missing MCP v2 URL");
}

function checkSkills() {
  const skills = [
    "skills/alien-leaf-dx/SKILL.md",
    "skills/aikit-core-principles/SKILL.md",
    "skills/aikit-creative-stack/SKILL.md",
  ];
  for (const rel of skills) {
    const raw = readFileSync(join(__dirname, rel), "utf8");
    assertNoLeaks(rel, raw);
    assert.ok(raw.startsWith("---\n"), `${rel} missing YAML frontmatter`);
    assert.match(raw, /^name:\s+[a-z0-9-]+$/m, `${rel} missing valid name`);
    assert.match(raw, /^description:\s+.+$/m, `${rel} missing description`);
  }
}

function runMcpSession() {
  return new Promise((resolvePromise, rejectPromise) => {
    const serverPath = join(__dirname, "mcp", "server.mjs");
    const child = spawn(process.execPath, [serverPath], {
      cwd: REPO_ROOT,
      env: { ...process.env, ALIEN_LIBS_DIR: REPO_ROOT },
      stdio: ["pipe", "pipe", "pipe"],
    });

    let stderr = "";
    child.stderr.on("data", (chunk) => {
      stderr += chunk.toString("utf8");
    });

    const responses = new Map();
    let buf = "";
    child.stdout.on("data", (chunk) => {
      buf += chunk.toString("utf8");
      const lines = buf.split("\n");
      buf = lines.pop() || "";
      for (const line of lines) {
        if (!line.trim()) continue;
        const msg = JSON.parse(line);
        if (msg.id !== undefined) responses.set(msg.id, msg);
      }
    });

    const requests = [
      {
        jsonrpc: "2.0",
        id: 1,
        method: "initialize",
        params: { protocolVersion: "2024-11-05", clientInfo: { name: "ade-smoke", version: "0.1.0" } },
      },
      { jsonrpc: "2.0", method: "notifications/initialized" },
      { jsonrpc: "2.0", id: 2, method: "resources/list" },
      { jsonrpc: "2.0", id: 3, method: "resources/read", params: { uri: "studio://principles/core" } },
      { jsonrpc: "2.0", id: 4, method: "tools/list" },
      { jsonrpc: "2.0", id: 5, method: "tools/call", params: { name: "alien_get_started", arguments: {} } },
      {
        jsonrpc: "2.0",
        id: 6,
        method: "tools/call",
        params: { name: "coreprinciples_score", arguments: { impact: 5, confidence: 5, effort: 2, isSecurity: false } },
      },
      {
        jsonrpc: "2.0",
        id: 7,
        method: "tools/call",
        params: {
          name: "coreprinciples_audit",
          arguments: { text: "WHY: ship fast\nEvidence: make test green", containsInference: false },
        },
      },
      {
        jsonrpc: "2.0",
        id: 8,
        method: "tools/call",
        params: {
          name: "coreprinciples_audit",
          arguments: { text: "No why no evidence", containsInference: true },
        },
      },
      { jsonrpc: "2.0", id: 9, method: "tools/call", params: { name: "alien_list_packages", arguments: {} } },
    ];

    for (const r of requests) {
      child.stdin.write(`${JSON.stringify(r)}\n`);
    }
    child.stdin.end();

    child.on("close", (code) => {
      if (code !== 0) {
        rejectPromise(new Error(`MCP server exited ${code}: ${stderr}`));
        return;
      }
      try {
        const init = responses.get(1);
        assert.ok(init?.result?.instructions?.includes("AIKitLLC/lumilink-be#8033"), "init missing #8033 instructions");

        const resList = responses.get(2);
        assert.equal(resList?.result?.resources?.[0]?.uri, "studio://principles/core");

        const resRead = responses.get(3);
        const coreJson = JSON.parse(resRead?.result?.contents?.[0]?.text || "{}");
        assert.equal(coreJson.uri, "studio://principles/core");
        assert.equal(coreJson.version, "1.0");
        assert.equal(coreJson.readOnly, true);
        assert.match(coreJson.hash, /^[0-9a-f]{16}$/);

        const toolsList = responses.get(4);
        assert.ok(toolsList?.result?.tools?.length >= 5, "expected >= 5 MCP tools");

        const started = responses.get(5)?.result?.structuredContent;
        assert.equal(started?.corePrinciples?.uri, "studio://principles/core");
        assert.ok(started?.packages?.some((p) => p.folder === "coreprinciples"));

        const score = responses.get(6)?.result?.structuredContent;
        assert.equal(score?.scoreX100, 1250);
        assert.equal(score?.band, "P0");
        assert.equal(score?.engine, "alien-coreprinciples");

        const auditOk = responses.get(7)?.result?.structuredContent;
        assert.equal(auditOk?.passed, true);
        assert.equal(auditOk?.flags, 0);

        const auditFail = responses.get(8)?.result?.structuredContent;
        assert.equal(auditFail?.passed, false);
        assert.equal(auditFail?.flags, 7);

        const pkgList = responses.get(9)?.result?.structuredContent;
        assert.ok(pkgList?.packages?.some((p) => p.folder === "coreprinciples"));

        resolvePromise({
          coreHash: coreJson.hash,
          toolCount: toolsList.result.tools.length,
          packageCount: pkgList.packages.length,
        });
      } catch (err) {
        rejectPromise(err);
      }
    });
  });
}

async function main() {
  checkConfigs();
  checkSkills();
  const mcpSummary = await runMcpSession();
  console.log(
    `[PASS] ade-dx-kit smoke test (5 ADE configs, 3 SKILL.md, stdio MCP ok: hash=${mcpSummary.coreHash}, tools=${mcpSummary.toolCount}, packages=${mcpSummary.packageCount})`,
  );
}

main().catch((err) => {
  console.error(`[FAIL] ade-dx-kit smoke test: ${err.message}`);
  process.exit(1);
});
