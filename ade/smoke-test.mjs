#!/usr/bin/env node
/**
 * ade/smoke-test.mjs -- 1-command end-to-end verification for the Zero-Compiler-Install Cross-ADE Kit.
 *
 * Verifies:
 *   1. All 5 ADE config files (Antigravity, Claude Code, Codex, Gemini CLI, Cursor) parse & have ZERO leak paths.
 *   2. All 3 SKILL.md files have valid frontmatter & ZERO leak paths.
 *   3. ade/bootstrap.mjs --verify and --client all --json work with ZERO leak paths.
 *   4. Prebuilt 0-import WASM (`ade/wasm/aikit_ade_kernels.wasm`) has 0 imports, < 50 ms cold start,
 *      and 0 linear memory page growth across 10,000 consecutive calls.
 *   5. Live stdio MCP handshake with `ade/mcp/server.mjs` running under BOTH normal env AND
 *      ZERO-COMPILER-INSTALL mode (`PATH=""`, `ALIEN_BIN_DIR="/nonexistent-alien-bin"`):
 *      - initialize (#8033 instructions)
 *      - resources/list + resources/read (`studio://principles/core`, `studio://registry/index`)
 *      - tools/list (10 tools) + tools/call (`alien_get_started`, `coreprinciples_score`,
 *        `coreprinciples_audit`, `receiptproof_verify`, `fixedarena_soak`, `weightedaxes_score`,
 *        `alien_list_packages`, `alien_libs.registry.list`, `alien_libs.registry.inspect` + path traversal reject)
 */

import assert from "node:assert/strict";
import { execFileSync, spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { loadAdeWasmRuntime } from "./mcp/wasm_runtime.mjs";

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

function checkSkillsAndBootstrap() {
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

  const bootVerify = execFileSync(process.execPath, [join(__dirname, "bootstrap.mjs"), "--verify"], {
    cwd: REPO_ROOT,
    encoding: "utf8",
  });
  assertNoLeaks("bootstrap --verify", bootVerify);
  const bootVerifyJson = JSON.parse(bootVerify);
  assert.equal(bootVerifyJson.ok, true);
  assert.equal(bootVerifyJson.supportedClients.length, 5);

  const bootAll = execFileSync(process.execPath, [join(__dirname, "bootstrap.mjs"), "--client", "all", "--json"], {
    cwd: REPO_ROOT,
    encoding: "utf8",
  });
  assertNoLeaks("bootstrap --client all", bootAll);
  const bootAllJson = JSON.parse(bootAll);
  assert.equal(bootAllJson.clients.length, 5);
}

function checkWasmDirect() {
  const wasm = loadAdeWasmRuntime();
  assert.ok(wasm, "Prebuilt 0-import WASM missing at ade/wasm/aikit_ade_kernels.wasm");
  assert.ok(wasm.coldStartMs < 50, `WASM cold start ${wasm.coldStartMs} ms exceeded 50 ms budget`);
  const pages0 = wasm.memoryPages();
  for (let i = 0; i < 10000; i += 1) {
    const r = wasm.cpScore(5, 5, 2, false);
    assert.equal(r.scoreX100, 1250);
  }
  const pages1 = wasm.memoryPages();
  assert.equal(pages1, pages0, `Expected 0 linear memory page growth over 10k calls (${pages0} -> ${pages1})`);

  // Adversarial JS->WASM i32 wraparound, NaN/Inf, out-of-range, and type-coercion rejection
  assert.throws(() => wasm.cpScore(4294967299, 5, 2, false), RangeError, "i32 wraparound impact must fail");
  assert.throws(() => wasm.cpScore(Number.NaN, 5, 2, false), RangeError, "NaN impact must fail");
  assert.throws(() => wasm.cpScore(Number.POSITIVE_INFINITY, 5, 2, false), RangeError, "Inf impact must fail");
  assert.throws(() => wasm.cpScore(true, 5, 2, false), RangeError, "boolean coercion impact must fail");
  assert.throws(() => wasm.faSoakCheck(4294967360, 10), RangeError, "i32 wraparound cap must fail");
  assert.throws(() => wasm.faSoakCheck(64, Number.NaN), RangeError, "NaN iters must fail");
  assert.throws(
    () => wasm.rpComputeLinkHash(4294967296, "0000000000000000", "pose14", "0".repeat(64), "1".repeat(64)),
    RangeError,
    "i32 wraparound seq must fail",
  );
  assert.throws(() => wasm.waDefaultScoreBps([101, ...Array(29).fill(80)]), RangeError, "score > 100 must fail");
  assert.throws(() => wasm.waDefaultScoreBps([true, ...Array(29).fill(80)]), RangeError, "bool score must fail");

  return { wasmBytes: wasm.wasmBytes, coldStartMs: wasm.coldStartMs, pages: pages1 };
}

function runMcpSession(envOverrides = {}) {
  return new Promise((resolvePromise, rejectPromise) => {
    const serverPath = join(__dirname, "mcp", "server.mjs");
    const child = spawn(process.execPath, [serverPath], {
      cwd: REPO_ROOT,
      env: { ...process.env, ALIEN_LIBS_DIR: REPO_ROOT, ...envOverrides },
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

    const sha0 = "0".repeat(64);
    const sha1 = "1".repeat(64);
    const requests = [
      {
        jsonrpc: "2.0",
        id: 1,
        method: "initialize",
        params: { protocolVersion: "2024-11-05", clientInfo: { name: "ade-smoke", version: "0.3.0" } },
      },
      { jsonrpc: "2.0", method: "notifications/initialized" },
      { jsonrpc: "2.0", id: 2, method: "resources/list" },
      { jsonrpc: "2.0", id: 3, method: "resources/read", params: { uri: "studio://principles/core" } },
      { jsonrpc: "2.0", id: 4, method: "resources/read", params: { uri: "studio://registry/index" } },
      { jsonrpc: "2.0", id: 5, method: "tools/list" },
      { jsonrpc: "2.0", id: 6, method: "tools/call", params: { name: "alien_get_started", arguments: {} } },
      {
        jsonrpc: "2.0",
        id: 7,
        method: "tools/call",
        params: { name: "coreprinciples_score", arguments: { impact: 5, confidence: 5, effort: 2, isSecurity: false } },
      },
      {
        jsonrpc: "2.0",
        id: 8,
        method: "tools/call",
        params: {
          name: "coreprinciples_audit",
          arguments: { text: "WHY: ship fast\nEvidence: make test passed", containsInference: false },
        },
      },
      {
        jsonrpc: "2.0",
        id: 9,
        method: "tools/call",
        params: { name: "coreprinciples_audit", arguments: { text: "No why no evidence", containsInference: true } },
      },
      { jsonrpc: "2.0", id: 10, method: "tools/call", params: { name: "alien_list_packages", arguments: {} } },
      {
        jsonrpc: "2.0",
        id: 11,
        method: "tools/call",
        params: { name: "alien_libs.registry.list", arguments: { pitGatedOnly: true, minPitBps: 9000 } },
      },
      {
        jsonrpc: "2.0",
        id: 12,
        method: "tools/call",
        params: { name: "alien_libs.registry.inspect", arguments: { package: "regcheck" } },
      },
      {
        jsonrpc: "2.0",
        id: 13,
        method: "tools/call",
        params: { name: "alien_libs.registry.inspect", arguments: { package: "../etc/passwd" } },
      },
      {
        jsonrpc: "2.0",
        id: 14,
        method: "tools/call",
        params: {
          name: "receiptproof_verify",
          arguments: { seq: 0, prevHash: "0000000000000000", engineId: "pose14", inputSha256: sha0, outputSha256: sha1 },
        },
      },
      {
        jsonrpc: "2.0",
        id: 15,
        method: "tools/call",
        params: {
          name: "receiptproof_verify",
          arguments: {
            seq: 0,
            expectedSeq: 0,
            prevHash: "0000000000000000",
            expectedPrevHash: "0000000000000000",
            engineId: "pose14",
            inputSha256: sha0,
            outputSha256: sha1,
            receiptHash: "5bb59e7e6de31085",
          },
        },
      },
      {
        jsonrpc: "2.0",
        id: 16,
        method: "tools/call",
        params: { name: "fixedarena_soak", arguments: { cap: 64, iters: 5000 } },
      },
      {
        jsonrpc: "2.0",
        id: 17,
        method: "tools/call",
        params: { name: "weightedaxes_score", arguments: { scores: Array(30).fill(80) } },
      },
      {
        jsonrpc: "2.0",
        id: 18,
        method: "tools/call",
        params: { name: "coreprinciples_score", arguments: { impact: 4294967299, confidence: 5, effort: 2 } },
      },
      {
        jsonrpc: "2.0",
        id: 19,
        method: "tools/call",
        params: { name: "fixedarena_soak", arguments: { cap: 4294967360, iters: 10 } },
      },
      { jsonrpc: "2.0", id: 20, method: "resources/read", params: { uri: "studio://vitals/ledger" } },
      { jsonrpc: "2.0", id: 21, method: "tools/call", params: { name: "alien_libs.vitals.list", arguments: {} } },
      {
        jsonrpc: "2.0",
        id: 22,
        method: "tools/call",
        params: { name: "alien_libs.vitals.pin_inspect", arguments: { package: "libvitals" } },
      },
      {
        jsonrpc: "2.0",
        id: 23,
        method: "tools/call",
        params: { name: "alien_libs.vitals.pin_inspect", arguments: { package: "../etc/passwd" } },
      },
      {
        jsonrpc: "2.0",
        id: 24,
        method: "tools/call",
        params: { name: "list_alien_libs", arguments: { infra_group: "security-governance" } },
      },
      {
        jsonrpc: "2.0",
        id: 25,
        method: "tools/call",
        params: { name: "list_alien_libs", arguments: { infra_group: "ai-inference" } },
      },
      {
        jsonrpc: "2.0",
        id: 26,
        method: "tools/call",
        params: { name: "list_alien_libs", arguments: { infra_group: "nonexistent-group" } },
      },
      {
        jsonrpc: "2.0",
        id: 27,
        method: "tools/call",
        params: { name: "alien_libs.registry.inspect", arguments: { package: "verification-dx/regcheck" } },
      },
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
        assert.ok(init?.result?.instructions?.includes("aikit-core-principles@1.0"), "init missing #8033 instructions");

        const resList = responses.get(2)?.result?.resources || [];
        assert.ok(resList.some((r) => r.uri === "studio://principles/core"));
        assert.ok(resList.some((r) => r.uri === "studio://registry/index"));

        const coreJson = JSON.parse(responses.get(3)?.result?.contents?.[0]?.text || "{}");
        assert.equal(coreJson.uri, "studio://principles/core");
        assert.equal(coreJson.version, "1.0");
        assert.equal(coreJson.readOnly, true);
        assert.match(coreJson.hash, /^[0-9a-f]{16}$/);

        const regIdx = JSON.parse(responses.get(4)?.result?.contents?.[0]?.text || "{}");
        assert.equal(regIdx.uri, "studio://registry/index");
        assert.equal(regIdx.readOnly, true);
        assert.equal(regIdx.regcheckAudit?.passed, true);
        assert.equal(regIdx.regcheckAudit?.flags, 0);
        assert.ok(regIdx.regcheckAudit?.minPitBps >= 9000);

        const toolsList = responses.get(5);
        assert.ok(toolsList?.result?.tools?.length >= 10, "expected >= 10 MCP tools");

        const started = responses.get(6)?.result?.structuredContent;
        assert.equal(started?.corePrinciples?.uri, "studio://principles/core");
        assert.equal(started?.runtimeMode, "wasm-0import-zero-install");

        const score = responses.get(7)?.result?.structuredContent;
        assert.equal(score?.scoreX100, 1250);
        assert.equal(score?.band, "P0");
        assert.equal(score?.engine, "alien-wasm-0import");

        const auditOk = responses.get(8)?.result?.structuredContent;
        assert.equal(auditOk?.passed, true);
        assert.equal(auditOk?.flags, 0);

        const auditFail = responses.get(9)?.result?.structuredContent;
        assert.equal(auditFail?.passed, false);
        assert.equal(auditFail?.flags, 7);

        const pkgList = responses.get(10)?.result?.structuredContent;
        assert.equal(pkgList?.wasmZeroInstallAvailable, true);

        const regList = responses.get(11)?.result?.structuredContent;
        assert.ok(regList?.returnedPackages >= 6, "expected >= 6 PIT-gated packages");
        assert.ok(regList.packages.every((p) => p.alien_pit_bps >= 9000 && p.unviable === 0));

        const regInspect = responses.get(12)?.result?.structuredContent;
        assert.equal(regInspect?.folder, "regcheck");
        assert.equal(regInspect?.digestMatchesDisk, true);

        const badInspect = responses.get(13);
        assert.ok(badInspect?.error, "path traversal package name must be rejected");

        const rpHash = responses.get(14)?.result?.structuredContent;
        assert.equal(rpHash?.hash, "5bb59e7e6de31085");

        const rpVerify = responses.get(15)?.result?.structuredContent;
        assert.equal(rpVerify?.valid, true);
        assert.equal(rpVerify?.flags, 0);

        const faSoak = responses.get(16)?.result?.structuredContent;
        assert.equal(faSoak?.ok, true);
        assert.equal(faSoak?.uafRejects, 5000);
        assert.equal(faSoak?.pagesBefore, faSoak?.pagesAfter);

        const waScore = responses.get(17)?.result?.structuredContent;
        assert.equal(waScore?.scoreBps, 8000);

        const wrapScore = responses.get(18);
        assert.ok(wrapScore?.error, "i32 wraparound impact must be rejected over MCP");

        const wrapSoak = responses.get(19);
        assert.ok(wrapSoak?.error, "i32 wraparound cap must be rejected over MCP");

        assert.ok(resList.some((r) => r.uri === "studio://vitals/ledger"));
        const vitalsRes = JSON.parse(responses.get(20)?.result?.contents?.[0]?.text || "{}");
        assert.equal(vitalsRes.uri, "studio://vitals/ledger");
        assert.equal(vitalsRes.packages?.length, 18);

        const vitalsList = responses.get(21)?.result?.structuredContent;
        assert.equal(vitalsList?.totalPackages, 18);
        assert.ok(vitalsList.packages.every((p) => p.alien_pit_bps >= 9000 && p.unviable === 0));

        const vitalsInspect = responses.get(22)?.result?.structuredContent;
        assert.equal(vitalsInspect?.folder, "libvitals");
        assert.equal(vitalsInspect?.sourceHashMatchesPin, true);
        assert.match(vitalsInspect?.pin_spec || "", /^alien-libvitals@\d+\.\d+\.\d+#sha256:[0-9a-f]{64}$/);

        const badVitalsInspect = responses.get(23);
        assert.ok(badVitalsInspect?.error, "path traversal in vitals.pin_inspect must be rejected");

        const secLibs = responses.get(24)?.result?.structuredContent;
        assert.equal(secLibs?.infra_group, "security-governance");
        assert.equal(secLibs?.packages?.length, 7);
        assert.ok(secLibs.packages.every((p) => p.path.startsWith("security-governance/")));

        const aiLibs = responses.get(25)?.result?.structuredContent;
        assert.equal(aiLibs?.infra_group, "ai-inference");
        assert.equal(aiLibs?.packages?.length, 7);
        assert.ok(aiLibs.packages.every((p) => p.path.startsWith("ai-inference/")));

        const badGroup = responses.get(26);
        assert.ok(badGroup?.error, "invalid infra_group must return JSON-RPC error");
        assert.match(badGroup.error.message, /Unknown infra_group/);

        const regInspectPath = responses.get(27)?.result?.structuredContent;
        assert.equal(regInspectPath?.folder, "regcheck");
        assert.equal(regInspectPath?.path, "verification-dx/regcheck");
        assert.equal(regInspectPath?.digestMatchesDisk, true);
        assert.equal(regInspectPath?.commands?.test, "make -C verification-dx/regcheck test");

        resolvePromise({
          coreHash: coreJson.hash,
          toolCount: toolsList.result.tools.length,
          resourceCount: resList.length,
          packageCount: pkgList.packages.length,
          pitGatedCount: regList.returnedPackages,
          alienCompilerAvailable: pkgList.alienCompilerAvailable,
        });
      } catch (err) {
        rejectPromise(err);
      }
    });
  });
}

async function main() {
  checkConfigs();
  checkSkillsAndBootstrap();
  const wasmInfo = checkWasmDirect();
  const normal = await runMcpSession();
  const zeroInstall = await runMcpSession({ PATH: "", ALIEN_BIN_DIR: "/nonexistent-alien-bin" });
  assert.equal(zeroInstall.alienCompilerAvailable, false, "zero-install test must run with no Alien compiler");
  assert.equal(zeroInstall.coreHash, normal.coreHash, "WASM zero-install hash must match normal run bit-exact");
  console.log(
    `[PASS] ade-dx-kit smoke test (5 ADE configs, 3 SKILL.md, bootstrap CLI, 0-import WASM ${wasmInfo.wasmBytes} B cold=${wasmInfo.coldStartMs}ms pages=${wasmInfo.pages}->${wasmInfo.pages} over 10k calls, zero-compiler PATH="" MCP ok: hash=${zeroInstall.coreHash}, resources=${zeroInstall.resourceCount}, tools=${zeroInstall.toolCount}, packages=${zeroInstall.packageCount}, pitGated=${zeroInstall.pitGatedCount})`,
  );
}

main().catch((err) => {
  console.error(`[FAIL] ade-dx-kit smoke test: ${err.message}`);
  process.exit(1);
});
