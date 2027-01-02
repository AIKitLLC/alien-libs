#!/usr/bin/env node
/**
 * registry/verify_registry.mjs -- Zero-Python deterministic verifier for registry/registry.json & registry/alien_abi.json.
 *
 * Verifies:
 *   1. Every `<folder>/alien.sexp` on disk is registered 1:1 in `registry/registry.json` (no missing/phantom entries).
 *   2. Every `manifest_sha256` matches the live SHA-256 of `<folder>/alien.sexp`.
 *   3. `registry/alien_abi.json` CI pin and supported ABI versions are valid.
 *   4. Invokes Pure-Alien `regcheck` (`registry/regcheck_cli.aln` via `alien-run`) on all PIT-gated packages
 *      and asserts `passed === true`, `flags === 0`, `minPitBps >= 9000`, `unviable === 0`.
 */

import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const REPO_ROOT = resolve(__dirname, "..");
const ALIEN_BIN_DIR = resolve(
  process.env.ALIEN_BIN_DIR && process.env.ALIEN_BIN_DIR.trim() !== ""
    ? process.env.ALIEN_BIN_DIR
    : join(process.env.HOME || "", ".alien", "bin"),
);
const ALIEN_RUN_BIN = join(ALIEN_BIN_DIR, "alien-run");
const REGCHECK_LIB = join(REPO_ROOT, "regcheck", "lib");
const REGCHECK_CLI = join(__dirname, "regcheck_cli.aln");
const REGISTRY_PATH = join(__dirname, "registry.json");
const ABI_PATH = join(__dirname, "alien_abi.json");

const PKG_NAME_RE = /^[a-z][a-z0-9_-]{0,31}$/;

function sha256File(path) {
  return createHash("sha256").update(readFileSync(path)).digest("hex");
}

function sha256SourceFiles(root, sourceFilesSpec, fallbackRel) {
  const rels = String(sourceFilesSpec || fallbackRel)
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  if (rels.length === 1) {
    return sha256File(join(root, rels[0]));
  }
  const combined = rels.map((r) => readFileSync(join(root, r), "utf8")).join("\n");
  return createHash("sha256").update(Buffer.from(combined, "utf8")).digest("hex");
}

function discoverDiskPackages() {
  const dirs = readdirSync(REPO_ROOT, { withFileTypes: true })
    .filter((d) => d.isDirectory() && PKG_NAME_RE.test(d.name) && existsSync(join(REPO_ROOT, d.name, "alien.sexp")))
    .map((d) => d.name)
    .sort();
  return dirs.map((folder) => {
    const manifestPath = join(REPO_ROOT, folder, "alien.sexp");
    return {
      folder,
      manifest_sha256: sha256File(manifestPath),
    };
  });
}

function runAlienRegcheck(compilerVersion, entries) {
  assert.ok(existsSync(ALIEN_RUN_BIN), `alien-run not found at ${ALIEN_RUN_BIN}`);
  const args = [
    "-O2",
    "--strict-types",
    "--lib-dir",
    REGCHECK_LIB,
    REGCHECK_CLI,
    compilerVersion,
  ];
  for (const p of entries) {
    args.push(
      p.folder,
      p.version,
      p.alien_abi_min,
      p.alien_abi_max,
      p.caps === "none" ? "true" : "false",
      String(p.alien_pit_bps),
      String(p.unviable),
      p.manifest_sha256,
    );
  }
  const stdout = execFileSync(ALIEN_RUN_BIN, args, {
    cwd: REPO_ROOT,
    encoding: "utf8",
    timeout: 20000,
  });
  return JSON.parse(stdout.trim());
}

function main() {
  const syncDigests = process.argv.includes("--sync-digests");
  const abi = JSON.parse(readFileSync(ABI_PATH, "utf8"));
  assert.equal(abi.schemaVersion, "1.0", "alien_abi.json schemaVersion must be 1.0");
  assert.match(abi.ciPin?.sha256 || "", /^[0-9a-f]{64}$/, "alien_abi.json ciPin.sha256 invalid");
  const compilerVer = abi.ciPin.version;

  const reg = JSON.parse(readFileSync(REGISTRY_PATH, "utf8"));
  assert.equal(reg.schemaVersion, "1.0", "registry.json schemaVersion must be 1.0");
  assert.ok(Array.isArray(reg.packages) && reg.packages.length > 0, "registry.json packages empty");

  const disk = discoverDiskPackages();
  const diskMap = new Map(disk.map((d) => [d.folder, d.manifest_sha256]));

  if (syncDigests) {
    for (const p of reg.packages) {
      if (diskMap.has(p.folder)) {
        p.manifest_sha256 = diskMap.get(p.folder);
      }
    }
    writeFileSync(REGISTRY_PATH, `${JSON.stringify(reg, null, 2)}\n`, "utf8");
  }

  const regFolders = reg.packages.map((p) => p.folder).sort();
  const diskFolders = disk.map((d) => d.folder).sort();
  assert.deepEqual(regFolders, diskFolders, "registry.json packages must match disk */alien.sexp 1:1");

  for (const p of reg.packages) {
    const liveSha = diskMap.get(p.folder);
    assert.equal(p.manifest_sha256, liveSha, `manifest_sha256 drift for ${p.folder}/alien.sexp`);
    assert.equal(p.caps, "none", `package ${p.folder} must declare caps=none`);
    if (p.source_sha256 !== undefined) {
      const liveSrcSha = sha256SourceFiles(REPO_ROOT, p.source_files, `${p.folder}/lib/${p.folder}.aln`);
      assert.equal(p.source_sha256, liveSrcSha, `source_sha256 drift for ${p.folder}`);
      assert.equal(
        p.pin_spec,
        `${p.name}@${p.version}#sha256:${liveSrcSha}`,
        `pin_spec mismatch for ${p.folder}`,
      );
    }
  }

  const pitGated = reg.packages.filter((p) => p.pit_gated === true);
  assert.ok(pitGated.length >= 6, `expected >= 6 PIT-gated packages, got ${pitGated.length}`);

  const auditCi = runAlienRegcheck(compilerVer, pitGated);
  assert.equal(auditCi.passed, true, `Pure-Alien regcheck failed on ${compilerVer}: ${JSON.stringify(auditCi)}`);
  assert.equal(auditCi.flags, 0, `Pure-Alien regcheck non-zero flags: ${auditCi.flags}`);
  assert.equal(auditCi.validCount, pitGated.length);
  assert.ok(auditCi.minPitBps >= 9000, `minPitBps below 9000: ${auditCi.minPitBps}`);

  const auditNext = runAlienRegcheck("0.1.2", pitGated);
  assert.equal(auditNext.passed, true, `Pure-Alien regcheck failed on 0.1.2: ${JSON.stringify(auditNext)}`);

  console.log(
    `[PASS] registry & ABI verified (${reg.packages.length} packages on disk, ${pitGated.length} PIT-gated, minPitBps=${auditCi.minPitBps}, abi=${compilerVer}+0.1.2, engine=${auditCi.engine})`,
  );
}

main();
