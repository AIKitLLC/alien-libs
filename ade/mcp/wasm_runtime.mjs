/**
 * ade/mcp/wasm_runtime.mjs -- Zero-Compiler-Install 0-Import Pure-Alien WebAssembly Runtime.
 *
 * Loads `ade/wasm/aikit_ade_kernels.wasm` (compiled from Pure-Alien `coreprinciples`,
 * `receiptproof`, `fixedarena`, `regcheck`, `weightedaxes`) with ZERO WASM imports,
 * `< 1 ms` cold start, and `0` linear memory page growth across 10,000+ calls.
 */

import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const DEFAULT_WASM_PATH = join(__dirname, "..", "wasm", "aikit_ade_kernels.wasm");

const BAND_NAMES = {
  0: "SECURITY",
  1: "P0",
  2: "P1",
  3: "P2",
  4: "P3",
};

const encoder = new TextEncoder();
const decoder = new TextDecoder("utf-8");
const MAX_WASM_STR_BYTES = 65536;

function assertIntInRange(value, min, max, name) {
  if (typeof value !== "number" || !Number.isFinite(value) || !Number.isInteger(value) || value < min || value > max) {
    throw new RangeError(`${name} must be an integer in [${min}, ${max}]`);
  }
}

function assertBoundedString(value, name, maxBytes = MAX_WASM_STR_BYTES) {
  if (typeof value !== "string") {
    throw new TypeError(`${name} must be a string`);
  }
  const bytes = encoder.encode(value);
  if (bytes.length > maxBytes) {
    throw new RangeError(`${name} exceeds max byte budget (${maxBytes})`);
  }
  return bytes;
}

let cachedRuntime = null;

export function loadAdeWasmRuntime(wasmPath = DEFAULT_WASM_PATH) {
  if (cachedRuntime && cachedRuntime.wasmPath === wasmPath) {
    return cachedRuntime;
  }
  if (!existsSync(wasmPath)) {
    return null;
  }
  const t0 = performance.now();
  const bytes = readFileSync(wasmPath);
  const wasmSha256 = createHash("sha256").update(bytes).digest("hex");
  const mod = new WebAssembly.Module(bytes);
  const imports = WebAssembly.Module.imports(mod);
  if (imports.length !== 0) {
    throw new Error(`Expected 0 WASM imports in ${wasmPath}, got ${imports.length}`);
  }
  const instance = new WebAssembly.Instance(mod, {});
  const ex = instance.exports;
  const abiVersion = ex.aikit_ade_wasm_abi_version();
  if (abiVersion !== 1) {
    throw new Error(`Unexpected ADE WASM ABI version: ${abiVersion}`);
  }
  const alloc = ex.alien_wasm_alloc || ex.alloc;
  const free = ex.alien_wasm_free || ex.dealloc;
  if (typeof alloc !== "function" || typeof free !== "function") {
    throw new Error("Missing alien_wasm_alloc / alien_wasm_free exports");
  }
  const coldStartMs = Math.round((performance.now() - t0) * 1000) / 1000;

  function withBytes(str, fn, name = "input", maxBytes = MAX_WASM_STR_BYTES) {
    const buf = assertBoundedString(str, name, maxBytes);
    if (buf.length === 0) return fn(0, 0);
    const ptr = alloc(buf.length);
    if (!ptr) throw new Error("WASM alloc failed");
    try {
      new Uint8Array(ex.memory.buffer, ptr, buf.length).set(buf);
      return fn(ptr, buf.length);
    } finally {
      free(ptr);
    }
  }

  function withOutBuf(cap, fn) {
    const ptr = alloc(cap);
    if (!ptr) throw new Error("WASM out alloc failed");
    try {
      const n = fn(ptr, cap);
      if (n < 0) throw new Error(`WASM output buffer error: code=${n}`);
      return decoder.decode(new Uint8Array(ex.memory.buffer, ptr, n));
    } finally {
      free(ptr);
    }
  }

  const runtime = {
    wasmPath,
    wasmBytes: bytes.length,
    wasmSha256,
    abiVersion,
    coldStartMs,
    memoryPages() {
      return ex.memory.buffer.byteLength / 65536;
    },
    cpScore(impact, confidence, effort, isSecurity) {
      assertIntInRange(impact, 1, 5, "impact");
      assertIntInRange(confidence, 1, 5, "confidence");
      assertIntInRange(effort, 1, 5, "effort");
      const scoreX100 = ex.aikit_cp_score_x100(impact, confidence, effort);
      const bandCode = ex.aikit_cp_priority_band(impact, confidence, effort, isSecurity ? 1 : 0);
      return {
        impact,
        confidence,
        effort,
        isSecurity: Boolean(isSecurity),
        scoreX100,
        bandCode,
        band: BAND_NAMES[bandCode] || "INVALID",
        engine: "alien-wasm-0import",
        wasmSha256,
      };
    },
    cpAudit(text, containsInference) {
      const flags = withBytes(
        text,
        (ptr, len) => ex.aikit_cp_audit_flags(ptr, len, containsInference ? 1 : 0),
        "text",
      );
      return {
        passed: flags === 0,
        flags,
        whyOk: (flags & 1) === 0,
        evidenceOk: (flags & 2) === 0,
        inferenceOk: (flags & 4) === 0,
        cleanOk: (flags & 8) === 0,
        noOverrideOk: (flags & 16) === 0,
        engine: "alien-wasm-0import",
        wasmSha256,
      };
    },
    cpResourceEnvelope(orgPrinciples = "") {
      const orgBytes = assertBoundedString(orgPrinciples, "orgPrinciples");
      const outCap = Math.max(4096, orgBytes.length * 2 + 2048);
      const jsonStr = withBytes(
        orgPrinciples,
        (inPtr, inLen) =>
          withOutBuf(outCap, (outPtr, cap) => ex.aikit_cp_resource_envelope(inPtr, inLen, outPtr, cap)),
        "orgPrinciples",
      );
      return JSON.parse(jsonStr);
    },
    cpStartupInstructions(orgPrinciples = "") {
      const orgBytes = assertBoundedString(orgPrinciples, "orgPrinciples");
      const outCap = Math.max(4096, orgBytes.length * 2 + 4096);
      const jsonStr = withBytes(
        orgPrinciples,
        (inPtr, inLen) =>
          withOutBuf(outCap, (outPtr, cap) => ex.aikit_cp_startup_instructions(inPtr, inLen, outPtr, cap)),
        "orgPrinciples",
      );
      return JSON.parse(jsonStr);
    },
    rpComputeLinkHash(seq, prevHash, engineId, inputSha256, outputSha256) {
      assertIntInRange(seq, 0, 2147483647, "seq");
      const hash = withBytes(
        prevHash,
        (p1, l1) =>
          withBytes(
            engineId,
            (p2, l2) =>
              withBytes(
                inputSha256,
                (p3, l3) =>
                  withBytes(
                    outputSha256,
                    (p4, l4) =>
                      withOutBuf(32, (outPtr, cap) =>
                        ex.aikit_rp_compute_link_hash(seq, p1, l1, p2, l2, p3, l3, p4, l4, outPtr, cap),
                      ),
                    "outputSha256",
                  ),
                "inputSha256",
              ),
            "engineId",
          ),
        "prevHash",
      );
      return { hash, engine: "alien-wasm-0import", wasmSha256 };
    },
    rpVerifyLink(seq, expectedSeq, prevHash, expectedPrev, engineId, inputSha256, outputSha256, gotHash) {
      assertIntInRange(seq, 0, 2147483647, "seq");
      assertIntInRange(expectedSeq, 0, 2147483647, "expectedSeq");
      const flags = withBytes(
        prevHash,
        (p1, l1) =>
          withBytes(
            expectedPrev,
            (p2, l2) =>
              withBytes(
                engineId,
                (p3, l3) =>
                  withBytes(
                    inputSha256,
                    (p4, l4) =>
                      withBytes(
                        outputSha256,
                        (p5, l5) =>
                          withBytes(
                            gotHash,
                            (p6, l6) =>
                              ex.aikit_rp_verify_link(
                                seq,
                                expectedSeq,
                                p1,
                                l1,
                                p2,
                                l2,
                                p3,
                                l3,
                                p4,
                                l4,
                                p5,
                                l5,
                                p6,
                                l6,
                              ),
                            "gotHash",
                          ),
                        "outputSha256",
                      ),
                    "inputSha256",
                  ),
                "engineId",
              ),
            "expectedPrev",
          ),
        "prevHash",
      );
      return { valid: flags === 0, flags, engine: "alien-wasm-0import", wasmSha256 };
    },
    faSoakCheck(cap, iters) {
      assertIntInRange(cap, 1, 4096, "cap");
      assertIntInRange(iters, 1, 100000, "iters");
      const pagesBefore = this.memoryPages();
      const uafRejects = ex.aikit_fa_soak_check(cap, iters);
      const pagesAfter = this.memoryPages();
      return {
        ok: uafRejects === iters && pagesAfter === pagesBefore,
        cap,
        iters,
        uafRejects,
        pagesBefore,
        pagesAfter,
        engine: "alien-wasm-0import",
        wasmSha256,
      };
    },
    rcAbiCompatible(compilerVer, abiMin, abiMax) {
      return (
        withBytes(
          compilerVer,
          (p1, l1) =>
            withBytes(
              abiMin,
              (p2, l2) =>
                withBytes(abiMax, (p3, l3) => ex.aikit_rc_abi_compatible(p1, l1, p2, l2, p3, l3), "abiMax"),
              "abiMin",
            ),
          "compilerVer",
        ) === 1
      );
    },
    waDefaultScoreBps(scores30) {
      if (!Array.isArray(scores30) || scores30.length !== 30) {
        throw new Error("scores must be an array of 30 integers in [0, 100]");
      }
      const ptr = alloc(120);
      if (!ptr) throw new Error("WASM alloc failed");
      try {
        const view = new Int32Array(ex.memory.buffer, ptr, 30);
        for (let i = 0; i < 30; i += 1) {
          const v = scores30[i];
          assertIntInRange(v, 0, 100, `scores[${i}]`);
          view[i] = v;
        }
        const scoreBps = ex.aikit_wa_default_score_bps(ptr, 30);
        return { scoreBps, scorePct: scoreBps / 100, engine: "alien-wasm-0import", wasmSha256 };
      } finally {
        free(ptr);
      }
    },
  };

  cachedRuntime = runtime;
  return runtime;
}
