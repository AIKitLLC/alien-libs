#!/usr/bin/env node
/**
 * tools/bench_perf_mem.mjs -- Strict Speed, Compile, Binary Size, Memory Footprint & Constrained-GC Benchmark Gate
 *
 * For each discovered `<pkg>/alien.sexp` package (or `--pkg` subset):
 *   1. Stages a clean temporary copy of the package and generates a fixed-workload Pure-Alien
 *      hot-kernel microbenchmark driver exercising the package's public API.
 *   2. Compiles at `-O2 --strict-types` and records:
 *      - Compile time (ms)
 *      - Native executable size (bytes) and stripped binary size (bytes)
 *   3. Executes >= 5 timed runs under `/usr/bin/time -l` (macOS) to capture:
 *      - Hot-kernel latency (`ns/op` p50, p95, min, mean) & throughput (`ops/s`) via monotonic `sys-time-ns`
 *      - Exact `maximum resident set size` (bytes & KB, median and max)
 *      - Exact `peak memory footprint` (bytes & KB, median and max)
 *      - Deterministic output checksum equality across every run
 *   4. Executes Constrained-GC stress runs under BOTH:
 *      - `--gc-size 65536` (PASS + throughput retention % + RSS/peak footprint)
 *      - `--gc-size 16384` (PASS + throughput retention % + RSS/peak footprint)
 *   5. Optional `--baseline <json>` strict regression gate:
 *      - FAILS if hot-kernel p50 `ns/op` regresses > `--max-latency-reg-pct` (default 5.0%)
 *      - FAILS if median `peak memory footprint` grows > `--max-mem-reg-pct` (default 5.0%)
 *
 * Never modifies any package files in the repository.
 */

import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { performance } from 'node:perf_hooks';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEFAULT_REPO = path.resolve(__dirname, '..');

function parseArgs(argv) {
  const opts = {
    repo: DEFAULT_REPO,
    gitRef: null,
    pkgs: [],
    excludePkgs: [],
    runs: 5,
    gcRuns: 3,
    baselinePath: null,
    compareRef: null,
    maxLatencyRegPct: 5.0,
    maxMemRegPct: 5.0,
    allowGc16kFail: false,
    timeoutMs: 60000,
    jsonOut: null,
    mdOut: null,
  };

  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const next = () => {
      if (i + 1 >= argv.length) throw new Error(`Missing value for ${a}`);
      return argv[++i];
    };
    if (a === '--repo') opts.repo = path.resolve(next());
    else if (a === '--git-ref') opts.gitRef = next();
    else if (a === '--pkg') {
      for (const p of next().split(',')) {
        if (p.trim()) opts.pkgs.push(p.trim());
      }
    } else if (a === '--exclude-pkg') {
      for (const p of next().split(',')) {
        if (p.trim()) opts.excludePkgs.push(p.trim());
      }
    } else if (a === '--runs') opts.runs = Math.max(5, Number.parseInt(next(), 10));
    else if (a === '--gc-runs') opts.gcRuns = Math.max(1, Number.parseInt(next(), 10));
    else if (a === '--baseline') opts.baselinePath = path.resolve(next());
    else if (a === '--compare-ref') opts.compareRef = next();
    else if (a === '--max-latency-reg-pct') opts.maxLatencyRegPct = Number.parseFloat(next());
    else if (a === '--max-mem-reg-pct') opts.maxMemRegPct = Number.parseFloat(next());
    else if (a === '--allow-gc16k-fail') opts.allowGc16kFail = true;
    else if (a === '--timeout-ms') opts.timeoutMs = Number.parseInt(next(), 10);
    else if (a === '--json') opts.jsonOut = path.resolve(next());
    else if (a === '--md') opts.mdOut = path.resolve(next());
    else if (a === '--help' || a === '-h') {
      console.log(`Usage: node tools/bench_perf_mem.mjs [options]
  --repo <dir>                 Repository root (default: parent of tools/)
  --git-ref <ref>              Benchmark clean snapshot from git archive <ref>
  --pkg <a,b>                  Only benchmark selected package(s) (repeatable)
  --exclude-pkg <a,b>          Exclude selected package(s) (repeatable)
  --runs <N>                   Timed default-GC runs per package (min 5, default 5)
  --gc-runs <N>                Timed runs per constrained-GC mode (default 3)
  --baseline <json>            Baseline JSON for strict regression gating
  --compare-ref <git-ref>      Interleaved ABBA paired Before-vs-After gate against <git-ref>
  --max-latency-reg-pct <pct>  Max allowed p50 latency regression % (default 5.0)
  --max-mem-reg-pct <pct>      Max allowed peak memory footprint growth % (default 5.0)
  --allow-gc16k-fail           Report --gc-size 16384 failures without failing exit status
  --timeout-ms <ms>            Per-run timeout in ms (default 60000)
  --json <path>                Write JSON benchmark report
  --md <path>                  Write Markdown benchmark report`);
      process.exit(0);
    } else {
      throw new Error(`Unknown argument: ${a}`);
    }
  }
  return opts;
}

function makeEnv() {
  const home = os.homedir();
  const alienBin = path.join(home, '.alien', 'bin');
  const localBin = path.join(home, '.local', 'bin');
  const stdlib = process.env.STDLIB || path.join(home, '.alien', 'lib');
  const curPath = process.env.PATH || '/usr/bin:/bin';
  return {
    env: {
      ...process.env,
      PATH: `${alienBin}:${localBin}:${curPath}`,
      STDLIB: stdlib,
    },
    stdlib,
  };
}

function runCmdAsync(cmd, args, { cwd, env, timeoutMs = 0 } = {}) {
  return new Promise((resolve) => {
    const t0 = performance.now();
    const child = spawn(cmd, args, { cwd, env, stdio: ['ignore', 'pipe', 'pipe'] });
    let stdout = '';
    let stderr = '';
    let timedOut = false;
    let timer = null;
    if (timeoutMs > 0) {
      timer = setTimeout(() => {
        timedOut = true;
        child.kill('SIGKILL');
      }, timeoutMs);
    }
    child.stdout.on('data', (d) => { stdout += d.toString('utf8'); });
    child.stderr.on('data', (d) => { stderr += d.toString('utf8'); });
    child.on('error', (err) => {
      if (timer) clearTimeout(timer);
      resolve({ code: -1, stdout, stderr: `${stderr}\n${err.message}`, elapsedMs: performance.now() - t0, timedOut });
    });
    child.on('close', (code) => {
      if (timer) clearTimeout(timer);
      resolve({ code: code ?? -1, stdout, stderr, elapsedMs: performance.now() - t0, timedOut });
    });
  });
}

function discoverPackages(rootDir, opts) {
  const metaDirs = new Set(['tools', 'benchmarks', 'ade', 'registry', 'cabi', 'vitals']);
  const pkgs = [];
  for (const entry of fs.readdirSync(rootDir, { withFileTypes: true })) {
    if (!entry.isDirectory() || entry.name.startsWith('.') || metaDirs.has(entry.name)) continue;
    const topDir = path.join(rootDir, entry.name);
    if (fs.existsSync(path.join(topDir, 'alien.sexp'))) {
      pkgs.push(entry.name);
      continue;
    }
    for (const sub of fs.readdirSync(topDir, { withFileTypes: true })) {
      if (!sub.isDirectory() || sub.name.startsWith('.')) continue;
      if (fs.existsSync(path.join(topDir, sub.name, 'alien.sexp'))) {
        pkgs.push(`${entry.name}/${sub.name}`);
      }
    }
  }
  pkgs.sort();
  return pkgs.filter((p) => {
    const shortName = path.basename(p);
    if (opts.pkgs.length > 0 && !opts.pkgs.includes(p) && !opts.pkgs.includes(shortName)) return false;
    if (opts.excludePkgs.includes(p) || opts.excludePkgs.includes(shortName)) return false;
    return true;
  });
}

function copyPkgToTemp(pkgDir, pkgName) {
  const tmpBase = fs.mkdtempSync(path.join(os.tmpdir(), `alien-bench-${pkgName}-`));
  const dst = path.join(tmpBase, pkgName);
  fs.cpSync(pkgDir, dst, {
    recursive: true,
    filter: (src) => {
      const base = path.basename(src);
      return base !== '.git' && base !== 'build' && base !== '.alien_xao_cache';
    },
  });
  return { tmpBase, stageDir: dst };
}

function parseTimeL(stderr) {
  let maxRssBytes = null;
  let peakFootprintBytes = null;
  const mRss = /(\d+)\s+maximum resident set size/.exec(stderr);
  if (mRss) maxRssBytes = Number.parseInt(mRss[1], 10);
  const mPeak = /(\d+)\s+peak memory footprint/.exec(stderr);
  if (mPeak) peakFootprintBytes = Number.parseInt(mPeak[1], 10);
  // On Linux fallback (if ever run outside macOS), maxRss may be reported in KB; macOS reports bytes.
  if (process.platform === 'linux' && maxRssBytes !== null) {
    maxRssBytes *= 1024;
  }
  if (peakFootprintBytes === null && maxRssBytes !== null) {
    peakFootprintBytes = maxRssBytes;
  }
  return {
    maxRssBytes,
    maxRssKb: maxRssBytes !== null ? Number((maxRssBytes / 1024).toFixed(2)) : null,
    peakFootprintBytes,
    peakFootprintKb: peakFootprintBytes !== null ? Number((peakFootprintBytes / 1024).toFixed(2)) : null,
  };
}

function parseBenchStdout(stdout) {
  const m = /BENCH_OK\s+ops=(\d+)\s+ns=(\d+)\s+acc=(-?\d+)/.exec(stdout);
  if (!m) return null;
  const ops = Number.parseInt(m[1], 10);
  const ns = Number.parseInt(m[2], 10);
  const acc = m[3];
  return { ops, ns, acc };
}

function percentile(sorted, p) {
  if (sorted.length === 0) return 0;
  if (sorted.length === 1) return sorted[0];
  const idx = (sorted.length - 1) * p;
  const lo = Math.floor(idx);
  const hi = Math.ceil(idx);
  if (lo === hi) return sorted[lo];
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (idx - lo);
}

function median(vals) {
  if (vals.length === 0) return null;
  const s = [...vals].sort((a, b) => a - b);
  return percentile(s, 0.5);
}

function round(v, d = 2) {
  if (v === null || v === undefined || Number.isNaN(v)) return null;
  return Number(v.toFixed(d));
}

/**
 * Fixed-workload hot-kernel Pure-Alien benchmark drivers for all 24 packages.
 * Each driver uses ONLY stable public exports, runs a warmup, then times `ops`
 * iterations with monotonic `sys-time-ns` and prints `BENCH_OK ops=<N> ns=<NS> acc=<ACC>`.
 */
const BENCH_SPECS = {
  bitwriter: {
    workload: 'bits-reset + put-bits/put-ue/put-se + bits-finish (1 block/op)',
    ops: 50000,
    src: `(import bitwriter :as bw)

(def- bench-step ((buf !i32-vec) (i i64)) -> !i32-vec
  (let* (((b0 !i32-vec) (bw/bits-reset buf 16 112))
         ((b1 !i32-vec) (bw/put-bits b0 13 (fxand (fx+ i 5197) 8191)))
         ((b2 !i32-vec) (bw/put-ue b1 (fxand i 255)))
         ((b3 !i32-vec) (bw/put-se b2 (fx- (fxand i 127) 64)))
         ((b4 !i32-vec) (bw/put-bits b3 21 (fxand (fx* i 31) 2097151))))
    (bw/bits-finish b4 16)))

(def- run-loop ((buf !i32-vec) (i i64) (n i64) (acc i64)) -> i64
  (if (fx>= i n)
    acc
    (let* (((nxt !i32-vec) (bench-step buf i))
           (nb (i32-vec-ref nxt (bw/S-NBYTES)))
           (w0 (i32-vec-ref nxt 16)))
      (run-loop nxt (fx+ i 1) n (fxand (fx+ acc (fx+ nb w0)) 1073741823)))))

(def xa-cli-main () -> i64 !io
  (let* ((_w (run-loop (i32-vec-make 120 0) 0 2000 0))
         (t0 (sys-time-ns))
         (acc (run-loop (i32-vec-make 120 0) 0 50000 0))
         (t1 (sys-time-ns)))
    (print (cat "BENCH_OK ops=50000 ns=" (str (fx- t1 t0)) " acc=" (str acc)))
    0))
`,
  },

  coreprinciples: {
    workload: 'cp-score-x100 + cp-priority-band + cp-audit-flags + cp-hash64-hex',
    ops: 10000,
    src: `(import coreprinciples :as cp)

(def- run-loop ((txt str) (i i64) (n i64) (acc i64)) -> i64
  (if (fx>= i n)
    acc
    (let* ((sc (cp/cp-score-x100 (fx+ 1 (fxmod i 5)) (fx+ 1 (fxmod (fx+ i 2) 5)) (fx+ 1 (fxmod (fx+ i 3) 5))))
           (bd (cp/cp-priority-band 5 4 2 (fx= (fxand i 7) 0)))
           (fl (cp/cp-audit-flags txt (fx= (fxand i 1) 0)))
           (hx (cp/cp-hash64-hex txt)))
      (run-loop txt (fx+ i 1) n (fxand (fx+ acc (fx+ (fx+ sc bd) (fx+ fl (byte hx 0)))) 1073741823)))))

(def xa-cli-main () -> i64 !io
  (let* ((txt "Root WHY: deterministic audit gate verified by unit evidence [Inference: low risk] ref #8033.")
         (_w (run-loop txt 0 500 0))
         (t0 (sys-time-ns))
         (acc (run-loop txt 0 10000 0))
         (t1 (sys-time-ns)))
    (print (cat "BENCH_OK ops=10000 ns=" (str (fx- t1 t0)) " acc=" (str acc)))
    0))
`,
  },

  cropdiff: {
    workload: 'plan-five-crops + region-metrics + region-mae-bps + diff-region-verdict (64x64 RGBA)',
    ops: 200,
    src: `(import cropdiff :as cd)

(def- make-img ((n i64) (i i64) (bias i64) (sb !strbuf)) -> str
  (if (fx>= i n)
    (strbuf-to-str sb)
    (let* ((r (fxand (fx+ (fx* i 17) bias) 255))
           (g (fxand (fx+ (fx* i 31) (fx* bias 3)) 255))
           (b (fxand (fx+ (fx* i 13) 47) 255)))
      (make-img n (fx+ i 1) bias
        (strbuf-push-byte! (strbuf-push-byte! (strbuf-push-byte! (strbuf-push-byte! sb r) g) b) 255)))))

(def- run-loop ((img1 str) (img2 str) (i i64) (n i64) (acc i64)) -> i64
  (if (fx>= i n)
    acc
    (let* ((crops (cd/plan-five-crops 64 64))
           (m1 (cd/region-metrics img1 64 64 0 0 32 32 "center"))
           (m2 (cd/region-metrics img2 64 64 0 0 32 32 "center"))
           (mae (cd/region-mae-bps img1 img2 64 64 0 0 32 32))
           (vd (cd/diff-region-verdict m1 m2 mae nil 500)))
      (run-loop img1 img2 (fx+ i 1) n (fxand (fx+ acc (fx+ mae (fx+ (len crops) (len (cd/classify-region-defect m2))))) 1073741823)))))

(def xa-cli-main () -> i64 !io
  (let* ((img1 (make-img 4096 0 11 (strbuf-new 16384)))
         (img2 (make-img 4096 0 19 (strbuf-new 16384)))
         (_w (run-loop img1 img2 0 10 0))
         (t0 (sys-time-ns))
         (acc (run-loop img1 img2 0 200 0))
         (t1 (sys-time-ns)))
    (print (cat "BENCH_OK ops=200 ns=" (str (fx- t1 t0)) " acc=" (str acc)))
    0))
`,
  },

  easing: {
    workload: 'progress + ease + swing + mix + between + q16 (Q16 fixed-point)',
    ops: 500000,
    src: `(import easing :as ea)

(def- run-loop ((i i64) (n i64) (acc i64)) -> i64
  (if (fx>= i n)
    acc
    (let* ((p (ea/progress (fxand i 1023) 0 1000))
           (e (ea/ease p))
           (s (ea/swing p))
           (m (ea/mix 100 900 e))
           (b (ea/between 100 900 s))
           (q (ea/q16 m p)))
      (run-loop (fx+ i 1) n (fxand (fx+ acc (fx+ (fx+ e s) (fx+ b q))) 1073741823)))))

(def xa-cli-main () -> i64 !io
  (let* ((_w (run-loop 0 20000 0))
         (t0 (sys-time-ns))
         (acc (run-loop 0 500000 0))
         (t1 (sys-time-ns)))
    (print (cat "BENCH_OK ops=500000 ns=" (str (fx- t1 t0)) " acc=" (str acc)))
    0))
`,
  },

  fbank: {
    workload: 'fbank-compute (16000-sample 1.0s 16kHz PCM -> 80-bin Kaldi Mel features)',
    ops: 30,
    src: `(import result :as res)
(import fbank :as fb)

(def- fill-pcm ((v !f32-vec) (i i64) (n i64)) -> f32-vec
  (if (fx>= i n)
    (let ((done v)) done)
    (let ((s (f64* 0.001 (f64 (fx- (fxmod (fx* i 97) 2001) 1000)))))
      (fill-pcm (f32-vec-set v i s) (fx+ i 1) n))))

(def- run-loop ((plan fb/FbankPlan) (pcm f32-vec) (i i64) (n i64) (acc i64)) -> i64
  (if (fx>= i n)
    acc
    (let* ((out (fb/fbank-compute plan pcm))
           (ln (f32-vec-len out))
           (v0 (f64->int (f64* (f32-vec-ref out (fxmod i ln)) 1000.0))))
      (run-loop plan pcm (fx+ i 1) n (fxand (fx+ acc (fx+ ln v0)) 1073741823)))))

(def xa-cli-main () -> i64 !io
  (let* ((cfg (fb/kaldi-fbank-default-cfg))
         (pcm (fill-pcm (f32-vec-make 16000 0.0) 0 16000)))
    (match (fb/make-fbank-plan cfg)
      ((res/Err msg) (progn (print msg) 1))
      ((res/Ok plan)
       (let* ((_w (run-loop plan pcm 0 3 0))
              (t0 (sys-time-ns))
              (acc (run-loop plan pcm 0 30 0))
              (t1 (sys-time-ns)))
         (print (cat "BENCH_OK ops=30 ns=" (str (fx- t1 t0)) " acc=" (str acc)))
         0)))))
`,
  },

  flowmatch: {
    workload: 'shifted-sigmas(28) + euler-step(256) + time-embedding(256)',
    ops: 2000,
    src: `(import flowmatch :as fm)

(def- fill-f32 ((v !f32-vec) (i i64) (n i64) (bias f64)) -> f32-vec
  (if (fx>= i n)
    (let ((done v)) done)
    (fill-f32 (f32-vec-set v i (f64+ bias (f64* (f64 i) 0.00390625))) (fx+ i 1) n bias)))

(def- run-loop ((x f32-vec) (vel f32-vec) (i i64) (n i64) (acc i64)) -> i64
  (if (fx>= i n)
    acc
    (let* ((mu (fm/empirical-mu 4096 28))
           (sigs (fm/shifted-sigmas mu 28))
           (s0 (f64-vec-ref sigs 0))
           (s1 (f64-vec-ref sigs 1))
           (nx (fm/euler-step x vel s0 s1))
           (emb (fm/time-embedding s0 256))
           (chk (f64->int (f64* (f64+ (f32-vec-ref nx 7) (f32-vec-ref emb 13)) 10000.0))))
      (run-loop x vel (fx+ i 1) n (fxand (fx+ acc chk) 1073741823)))))

(def xa-cli-main () -> i64 !io
  (let* ((x (fill-f32 (f32-vec-make 256 0.0) 0 256 0.25))
         (vel (fill-f32 (f32-vec-make 256 0.0) 0 256 -0.15))
         (_w (run-loop x vel 0 100 0))
         (t0 (sys-time-ns))
         (acc (run-loop x vel 0 2000 0))
         (t1 (sys-time-ns)))
    (print (cat "BENCH_OK ops=2000 ns=" (str (fx- t1 t0)) " acc=" (str acc)))
    0))
`,
  },

  gaussian: {
    workload: 'gaussian(seed, 1024) Box-Muller PRNG f32-vec generation',
    ops: 2000,
    src: `(import gaussian :as gs)

(def- run-loop ((i i64) (n i64) (acc i64)) -> i64
  (if (fx>= i n)
    acc
    (let* ((v (gs/gaussian (fx+ 42 i) 1024))
           (c (f64->int (f64* (f64+ (f32-vec-ref v 0) (f32-vec-ref v 511)) 10000.0))))
      (run-loop (fx+ i 1) n (fxand (fx+ acc c) 1073741823)))))

(def xa-cli-main () -> i64 !io
  (let* ((_w (run-loop 0 100 0))
         (t0 (sys-time-ns))
         (acc (run-loop 0 2000 0))
         (t1 (sys-time-ns)))
    (print (cat "BENCH_OK ops=2000 ns=" (str (fx- t1 t0)) " acc=" (str acc)))
    0))
`,
  },

  goap: {
    workload: 'gp-plan 8-action multi-step A* goal solver',
    ops: 2000,
    src: `(import goap :as gp)

(def- run-loop ((goal gp/GoapGoal) (acts (vec gp/GoapAction)) (cfg gp/GoapConfig) (i i64) (n i64) (acc i64)) -> i64
  (if (fx>= i n)
    acc
    (let* ((r (gp/gp-plan 0 goal acts cfg))
           (ex (gp/PlanResult-expansions r))
           (na (i64-vec-len (gp/PlanResult-actions r))))
      (run-loop goal acts cfg (fx+ i 1) n (fxand (fx+ acc (fx+ ex na)) 1073741823)))))

(def xa-cli-main () -> i64 !io
  (let* ((b0 (gp/gp-bit 0))
         (b1 (gp/gp-bit 1))
         (b2 (gp/gp-bit 2))
         (b3 (gp/gp-bit 3))
         (b4 (gp/gp-bit 4))
         (b5 (gp/gp-bit 5))
         (acts (vec
                 (gp/gp-make-action 1 0 0 b0 0 1.5)
                 (gp/gp-make-action 2 b0 b0 b1 0 1.2)
                 (gp/gp-make-action 3 b1 b1 b2 0 1.4)
                 (gp/gp-make-action 4 b2 b2 b3 0 1.1)
                 (gp/gp-make-action 5 b3 b3 b4 0 1.3)
                 (gp/gp-make-action 6 b4 b4 b5 0 1.0)
                 (gp/gp-make-action 7 b0 b0 (u64-or b1 b2) 0 4.5)
                 (gp/gp-make-action 8 (u64-or b1 b2) (u64-or b1 b2) (u64-or b3 b4) 0 2.0)))
         (goal (gp/gp-make-goal b5 b5))
         (cfg (gp/gp-make-config 16 256))
         (_w (run-loop goal acts cfg 0 100 0))
         (t0 (sys-time-ns))
         (acc (run-loop goal acts cfg 0 2000 0))
         (t1 (sys-time-ns)))
    (print (cat "BENCH_OK ops=2000 ns=" (str (fx- t1 t0)) " acc=" (str acc)))
    0))
`,
  },

  isodiorama: {
    workload: 'build-iso-basis + make-iso-ray + project-world-to-iso-px + pick-hotspot-aabb (6 AABBs)',
    ops: 20000,
    src: `(import isodiorama :as iso)

(def- run-loop ((items (list iso/HotspotSpec)) (i i64) (n i64) (acc i64)) -> i64
  (if (fx>= i n)
    acc
    (let* ((yaw (f64+ (iso/iso-default-yaw) (f64* (f64 (fxand i 63)) 0.01)))
           (bas (iso/build-iso-basis (iso/v3 0.0 0.0 0.0) yaw (iso/iso-default-pitch) 12.0))
           (ro (at bas 0))
           (fwd (at bas 1))
           (rgt (at bas 2))
           (upv (at bas 3))
           (ray (iso/make-iso-ray (f64 (fx+ 200 (fxand i 127))) (f64 (fx+ 150 (fxand i 63))) 640 480 1.2 ro fwd rgt upv 5.0))
           (px (iso/project-world-to-iso-px (iso/v3 1.0 0.5 -0.5) 640 480 1.2 ro rgt upv 5.0))
           (hit (iso/pick-hotspot-aabb (at ray 0) (at ray 1) items))
           (c (fx+ hit (iso/safe-f64->i64 (at px 0) -1000 2000))))
      (run-loop items (fx+ i 1) n (fxand (fx+ acc c) 1073741823)))))

(def xa-cli-main () -> i64 !io
  (let* ((items (list
                  (vec 1 (iso/v3 0.0 0.0 0.0) (iso/v3 1.0 1.0 1.0))
                  (vec 2 (iso/v3 2.5 0.0 0.0) (iso/v3 0.8 0.8 0.8))
                  (vec 3 (iso/v3 -2.5 1.0 0.0) (iso/v3 0.9 0.9 0.9))
                  (vec 4 (iso/v3 0.0 2.0 1.0) (iso/v3 0.7 0.7 0.7))
                  (vec 5 (iso/v3 1.5 -1.5 0.5) (iso/v3 0.6 0.6 0.6))
                  (vec 6 (iso/v3 -1.0 -2.0 0.0) (iso/v3 1.2 1.2 1.2))))
         (_w (run-loop items 0 1000 0))
         (t0 (sys-time-ns))
         (acc (run-loop items 0 20000 0))
         (t1 (sys-time-ns)))
    (print (cat "BENCH_OK ops=20000 ns=" (str (fx- t1 t0)) " acc=" (str acc)))
    0))
`,
  },

  membudget: {
    workload: 'mb-account-budget + mb-max-batch-slots + mb-roofline-toks-x100',
    ops: 100000,
    src: `(import membudget :as mb)

(def- run-loop ((sp mb/ModelSpec) (i i64) (n i64) (acc i64)) -> i64
  (if (fx>= i n)
    acc
    (let* ((seq (fx+ 2048 (fxshl (fxand i 15) 9)))
           (bd (mb/mb-account-budget sp seq 4 2147483648))
           (slots (mb/mb-max-batch-slots sp seq (mb/MB-M1MAX-32G-WS) 2147483648 64))
           (toks (mb/mb-roofline-toks-x100 (mb/MB-BW-M1MAX-GBS) (mb/MemBreakdown-weight-bytes bd) (mb/MemBreakdown-kv-cache-bytes bd) 4 250)))
      (run-loop sp (fx+ i 1) n (fxand (fx+ acc (fx+ slots toks)) 1073741823)))))

(def xa-cli-main () -> i64 !io
  (let* ((sp (mb/make-ModelSpec 8000000000 450 16 16 8 128 256 200 524288 150000000 400 2097152))
         (_w (run-loop sp 0 5000 0))
         (t0 (sys-time-ns))
         (acc (run-loop sp 0 100000 0))
         (t1 (sys-time-ns)))
    (print (cat "BENCH_OK ops=100000 ns=" (str (fx- t1 t0)) " acc=" (str acc)))
    0))
`,
  },

  pitcore: {
    workload: 'pit-discover-mutants on realistic multi-fn Pure-Alien module',
    ops: 400,
    src: `(import pitcore :as pit)

(def- sample-src () -> str
  (cat "(module sample\\n"
       "  (export clamp score)\\n"
       "  (def clamp ((x i64) (lo i64) (hi i64)) -> i64\\n"
       "    (cond\\n"
       "      ((fx< x lo) lo)\\n"
       "      ((fx> x hi) hi)\\n"
       "      (t x)))\\n"
       "  (def score ((a i64) (b i64) (flag bool)) -> i64\\n"
       "    (let* ((s (fx+ (fx* a 3) (fx- b 2)))\\n"
       "           (m (fxand s 255)))\\n"
       "      (if (and flag (fx>= m 10)) (fx+ m 1) (fx- m 1)))))\\n"))

(def- run-loop ((src str) (i i64) (n i64) (acc i64)) -> i64
  (if (fx>= i n)
    acc
    (let ((sites (pit/pit-discover-mutants src)))
      (run-loop src (fx+ i 1) n (fxand (fx+ acc (pvec-len sites)) 1073741823)))))

(def xa-cli-main () -> i64 !io
  (let* ((src (sample-src))
         (_w (run-loop src 0 20 0))
         (t0 (sys-time-ns))
         (acc (run-loop src 0 400 0))
         (t1 (sys-time-ns)))
    (print (cat "BENCH_OK ops=400 ns=" (str (fx- t1 t0)) " acc=" (str acc)))
    0))
`,
  },

  pose14: {
    workload: 'solve-two-bone-ik + step-pendulum + run-walk-cycle-audit(12)',
    ops: 1000,
    src: `(import pose14 :as p14)

(def- run-loop ((i i64) (n i64) (acc i64)) -> i64
  (if (fx>= i n)
    acc
    (let* ((hip (p14/make-vec3 0.0 0.0 0.92))
           (tgt (p14/make-vec3 0.0 (f64* 0.01 (f64 (fxand i 15))) 0.05))
           (bend (p14/make-vec3 0.0 -1.0 0.0))
           (ik (p14/solve-two-bone-ik hip tgt 0.45 0.45 bend))
           (st (p14/step-pendulum (p14/make-pendulumstate 0.25 1.1) 0.4 0.5 0.8 0.016))
           (aud (p14/run-walk-cycle-audit 12 1.0))
           (c (fx+ (p14/poseaudit-slide-mm aud)
                   (fx+ (if (p14/ik2result-valid ik) 1 0)
                        (f64->int (f64* (p14/pendulumstate-theta st) 1000.0))))))
      (run-loop (fx+ i 1) n (fxand (fx+ acc c) 1073741823)))))

(def xa-cli-main () -> i64 !io
  (let* ((_w (run-loop 0 50 0))
         (t0 (sys-time-ns))
         (acc (run-loop 0 1000 0))
         (t1 (sys-time-ns)))
    (print (cat "BENCH_OK ops=1000 ns=" (str (fx- t1 t0)) " acc=" (str acc)))
    0))
`,
  },

  quant: {
    workload: 'q8k-quantize + q8k-matmul-nt(8x64x64) + nf4-encode/dot(256) + q4-0-decode-row(64)',
    ops: 400,
    src: `(import quant :as q)
(import quant.q8 :as q8)
(import quant.nf4 :as nf4)
(import quant.q4 :as q4)

(def- fill-f32 ((v !f32-vec) (i i64) (n i64) (k i64)) -> f32-vec
  (if (fx>= i n)
    (let ((done v)) done)
    (fill-f32 (f32-vec-set v i (f64* 0.005 (f64 (fx- (fxmod (fx* (fx+ i 1) k) 401) 200)))) (fx+ i 1) n k)))

(def- fill-u8 ((v !u8-vec) (i i64) (n i64)) -> u8-vec
  (if (fx>= i n)
    (let ((done v)) done)
    (fill-u8 (u8-vec-set v i (fxand (fx+ (fx* i 29) 17) 255)) (fx+ i 1) n)))

(def- run-loop ((w f32-vec) (a f32-vec) (nfv f32-vec) (q4raw u8-vec) (i i64) (n i64) (acc i64)) -> i64
  (if (fx>= i n)
    acc
    (let* ((sc (q8/q8k-quantize-scales w 4096))
           (qb (q8/q8k-quantize-bytes w sc 4096))
           (out (q8/q8k-matmul-nt a sc qb 8 64 64))
           (qt (nf4/nf4-encode nfv))
           (dp (nf4/nf4-dot qt nfv))
           (q4r (q4/q4-0-decode-row q4raw 0 64))
           (c (fx+ (q/QUANT-Q4-0-BLOCK-SIZE)
                   (f64->int (f64* (f64+ (f32-vec-ref out 0) (f64+ dp (f32-vec-ref q4r 0))) 100.0)))))
      (run-loop w a nfv q4raw (fx+ i 1) n (fxand (fx+ acc c) 1073741823)))))

(def xa-cli-main () -> i64 !io
  (let* ((w (fill-f32 (f32-vec-make 4096 0.0) 0 4096 37))
         (a (fill-f32 (f32-vec-make 512 0.0) 0 512 53))
         (nfv (fill-f32 (f32-vec-make 256 0.0) 0 256 71))
         (q4raw (fill-u8 (u8-vec-make 36 0) 0 36))
         (_w (run-loop w a nfv q4raw 0 20 0))
         (t0 (sys-time-ns))
         (acc (run-loop w a nfv q4raw 0 400 0))
         (t1 (sys-time-ns)))
    (print (cat "BENCH_OK ops=400 ns=" (str (fx- t1 t0)) " acc=" (str acc)))
    0))
`,
  },

  redact: {
    workload: 'redact-telemetry (email + IPv4 + Bearer token + AWS key + Luhn PAN)',
    ops: 5000,
    src: `(import redact :as rd)

(def- run-loop ((line str) (i i64) (n i64) (acc i64)) -> i64
  (if (fx>= i n)
    acc
    (let* ((r1 (rd/redact-telemetry line))
           (r2 (rd/redact-secrets line)))
      (run-loop line (fx+ i 1) n (fxand (fx+ acc (fx+ (len r1) (len r2))) 1073741823)))))

(def xa-cli-main () -> i64 !io
  (let* ((line (cat "user=alice.smith@example.org ip=10.42.8.19 auth=Bearer " "eyJhbGciOiJIUzI1NiJ9.payload.sig " "aws=AKIA" "IOSFODNN7EXAMPLE card=4111-1111-1111-1111 ok"))
         (_w (run-loop line 0 250 0))
         (t0 (sys-time-ns))
         (acc (run-loop line 0 5000 0))
         (t1 (sys-time-ns)))
    (print (cat "BENCH_OK ops=5000 ns=" (str (fx- t1 t0)) " acc=" (str acc)))
    0))
`,
  },

  rope: {
    workload: 'tables(64 tokens, 4 axes (16 16 16 16), theta=10000.0)',
    ops: 1000,
    src: `(import rope :as rp)

(def- run-loop ((ids i64-vec) (axes (list i64)) (i i64) (n i64) (acc i64)) -> i64
  (if (fx>= i n)
    acc
    (let* ((tb (rp/tables ids axes 10000.0))
           (c (f64->int (f64* (f64+ (f32-vec-ref (rp/Rope-cos tb) 7) (f32-vec-ref (rp/Rope-sin tb) 19)) 10000.0))))
      (run-loop ids axes (fx+ i 1) n (fxand (fx+ acc (fx+ c (rp/Rope-rows tb))) 1073741823)))))

(def xa-cli-main () -> i64 !io
  (let* ((ids (rp/grid-ids 8 8 1))
         (axes (list 16 16 16 16))
         (_w (run-loop ids axes 0 50 0))
         (t0 (sys-time-ns))
         (acc (run-loop ids axes 0 1000 0))
         (t1 (sys-time-ns)))
    (print (cat "BENCH_OK ops=1000 ns=" (str (fx- t1 t0)) " acc=" (str acc)))
    0))
`,
  },

  safetensors: {
    workload: 'encode-f32 + header-size + parse-index + decode-f32 roundtrip (256 floats)',
    ops: 1500,
    src: `(import safetensors :as st)

(def- fill-f32 ((v !f32-vec) (i i64) (n i64)) -> f32-vec
  (if (fx>= i n)
    (let ((done v)) done)
    (fill-f32 (f32-vec-set v i (f64* (f64 (fx- i 128)) 0.03125)) (fx+ i 1) n)))

(def- run-loop ((v f32-vec) (i i64) (n i64) (acc i64)) -> i64
  (if (fx>= i n)
    acc
    (let* ((raw (st/encode-f32 "w.0" (list 16 16) v))
           (fsz (len raw))
           (hsz (st/header-size (sub raw 0 8) fsz))
           (es (st/parse-index (sub raw 8 (fx+ 8 hsz)) fsz))
           (idx (st/find-entry es "w.0"))
           (ent (vec-ref es idx))
           (dec (st/decode-f32 raw (st/Entry-dtype ent) (st/Entry-begin ent) 256))
           (c (fx+ fsz (f64->int (f64* (f32-vec-ref dec 129) 1000.0)))))
      (run-loop v (fx+ i 1) n (fxand (fx+ acc c) 1073741823)))))

(def xa-cli-main () -> i64 !io
  (let* ((v (fill-f32 (f32-vec-make 256 0.0) 0 256))
         (_w (run-loop v 0 50 0))
         (t0 (sys-time-ns))
         (acc (run-loop v 0 1500 0))
         (t1 (sys-time-ns)))
    (print (cat "BENCH_OK ops=1500 ns=" (str (fx- t1 t0)) " acc=" (str acc)))
    0))
`,
  },

  statbench: {
    workload: 'sb-summarize(32) + sb-paired-bootstrap-ci(200 resamples)',
    ops: 400,
    src: `(import statbench :as sb)

(def- fill-f64 ((v !f64-vec) (i i64) (n i64) (bias f64)) -> f64-vec
  (if (fx>= i n)
    (let ((done v)) done)
    (fill-f64 (f64-vec-set v i (f64+ bias (f64* 0.1 (f64 (fxmod (fx* i 17) 31))))) (fx+ i 1) n bias)))

(def- run-loop ((a f64-vec) (b f64-vec) (i i64) (n i64) (acc i64)) -> i64
  (if (fx>= i n)
    acc
    (let* ((sm (sb/sb-summarize a))
           (ci (sb/sb-paired-bootstrap-ci a b 200 0.05 (fx+ 12345 i)))
           (c (f64->int (f64* (f64+ (sb/SummaryStats-p95 sm) (sb/BootstrapCi-mean-diff ci)) 1000.0))))
      (run-loop a b (fx+ i 1) n (fxand (fx+ acc c) 1073741823)))))

(def xa-cli-main () -> i64 !io
  (let* ((a (fill-f64 (f64-vec-make 32 0.0) 0 32 10.0))
         (b (fill-f64 (f64-vec-make 32 0.0) 0 32 10.75))
         (_w (run-loop a b 0 20 0))
         (t0 (sys-time-ns))
         (acc (run-loop a b 0 400 0))
         (t1 (sys-time-ns)))
    (print (cat "BENCH_OK ops=400 ns=" (str (fx- t1 t0)) " acc=" (str acc)))
    0))
`,
  },

  subtitle: {
    workload: 'words-to-cues(16 words) + cues-to-srt + cues-to-vtt + cues-to-json',
    ops: 2000,
    src: `(import subtitle :as sub)

(def- make-words () -> (vec sub/WordSpan)
  (vec
    (sub/make-wordspan "Hello" 0.10 0.35 0.35 -0.10 nil)
    (sub/make-wordspan "world," 0.40 0.70 0.70 -0.12 nil)
    (sub/make-wordspan "this" 0.75 0.95 0.95 -0.08 nil)
    (sub/make-wordspan "is" 1.00 1.15 1.15 -0.05 nil)
    (sub/make-wordspan "pure" 1.20 1.45 1.45 -0.09 nil)
    (sub/make-wordspan "Alien" 1.50 1.85 1.85 -0.11 nil)
    (sub/make-wordspan "subtitle" 1.90 2.30 2.30 -0.14 nil)
    (sub/make-wordspan "formatting." 2.35 2.85 2.85 -0.15 nil)
    (sub/make-wordspan "Fast," 3.10 3.40 3.40 -0.10 nil)
    (sub/make-wordspan "deterministic," 3.45 3.95 3.95 -0.12 nil)
    (sub/make-wordspan "and" 4.00 4.15 4.15 -0.06 nil)
    (sub/make-wordspan "zero" 4.20 4.45 4.45 -0.08 nil)
    (sub/make-wordspan "dependencies" 4.50 5.05 5.05 -0.13 nil)
    (sub/make-wordspan "across" 5.10 5.40 5.40 -0.10 nil)
    (sub/make-wordspan "all" 5.45 5.65 5.65 -0.07 nil)
    (sub/make-wordspan "formats." 5.70 6.15 6.15 -0.11 nil)))

(def- run-loop ((ws (vec sub/WordSpan)) (i i64) (n i64) (acc i64)) -> i64
  (if (fx>= i n)
    acc
    (let* ((cues (sub/words-to-cues ws 6 3.5))
           (s1 (sub/cues-to-srt cues))
           (s2 (sub/cues-to-vtt cues))
           (s3 (sub/cues-to-json cues)))
      (run-loop ws (fx+ i 1) n (fxand (fx+ acc (fx+ (len s1) (fx+ (len s2) (len s3)))) 1073741823)))))

(def xa-cli-main () -> i64 !io
  (let* ((ws (make-words))
         (_w (run-loop ws 0 100 0))
         (t0 (sys-time-ns))
         (acc (run-loop ws 0 2000 0))
         (t1 (sys-time-ns)))
    (print (cat "BENCH_OK ops=2000 ns=" (str (fx- t1 t0)) " acc=" (str acc)))
    0))
`,
  },

  think: {
    workload: 'tp-split-full + streaming tp-init/tp-feed/tp-finish (4 chunks)',
    ops: 20000,
    src: `(import think :as tp)

(def- run-loop ((full str) (c1 str) (c2 str) (c3 str) (c4 str) (i i64) (n i64) (acc i64)) -> i64
  (if (fx>= i n)
    acc
    (let* ((sp (tp/tp-split-full full))
           (s0 (tp/tp-init))
           (r1 (tp/tp-feed s0 c1))
           (r2 (tp/tp-feed (tp/ThinkChunk-state r1) c2))
           (r3 (tp/tp-feed (tp/ThinkChunk-state r2) c3))
           (r4 (tp/tp-feed (tp/ThinkChunk-state r3) c4))
           (rf (tp/tp-finish (tp/ThinkChunk-state r4)))
           (c (fx+ (len (tp/ThinkChunk-content sp))
                   (fx+ (len (tp/ThinkChunk-reasoning sp))
                        (fx+ (len (tp/ThinkChunk-content r4)) (len (tp/ThinkChunk-content rf)))))))
      (run-loop full c1 c2 c3 c4 (fx+ i 1) n (fxand (fx+ acc c) 1073741823)))))

(def xa-cli-main () -> i64 !io
  (let* ((full "<think>Analyze boundary conditions and verify zero-alloc loop invariants.</think>Final answer: 42.")
         (c1 "<thi")
         (c2 "nk>Step 1: check <tag> safety.")
         (c3 "</thi")
         (c4 "nk>Final streamed answer: 42.")
         (_w (run-loop full c1 c2 c3 c4 0 1000 0))
         (t0 (sys-time-ns))
         (acc (run-loop full c1 c2 c3 c4 0 20000 0))
         (t1 (sys-time-ns)))
    (print (cat "BENCH_OK ops=20000 ns=" (str (fx- t1 t0)) " acc=" (str acc)))
    0))
`,
  },

  tokenizer: {
    workload: 'tokenizer-encode-i64-vec + tokenizer-decode-i64-vec (vectors/gpt2.json)',
    ops: 2000,
    src: `(import tokenizer :as tk)

(def- run-loop ((tok tk/Tokenizer) (txt str) (i i64) (n i64) (acc i64)) -> i64
  (if (fx>= i n)
    acc
    (let* ((ids (tk/tokenizer-encode-i64-vec tok txt))
           (dec (tk/tokenizer-decode-i64-vec tok ids)))
      (run-loop tok txt (fx+ i 1) n (fxand (fx+ acc (fx+ (i64-vec-len ids) (len dec))) 1073741823)))))

(def xa-cli-main () -> i64 (!io !fs-ro)
  (let* ((tok (tk/tokenizer-from-json (read-file "vectors/gpt2.json")))
         (txt "The quick brown fox jumps over the lazy dog 12345! Pure Alien native BPE tokenizer.")
         (_w (run-loop tok txt 0 100 0))
         (t0 (sys-time-ns))
         (acc (run-loop tok txt 0 2000 0))
         (t1 (sys-time-ns)))
    (print (cat "BENCH_OK ops=2000 ns=" (str (fx- t1 t0)) " acc=" (str acc)))
    0))
`,
  },

  topk: {
    workload: 'sorted-ids(k=16, n=1024 f64-vec)',
    ops: 5000,
    src: `(import topk :as tk)

(def- fill-scores ((v !f64-vec) (i i64) (n i64)) -> f64-vec
  (if (fx>= i n)
    (let ((done v)) done)
    (fill-scores (f64-vec-set v i (f64* 0.001 (f64 (fxmod (fx* (fx+ i 1) 7919) 10007)))) (fx+ i 1) n)))

(def- run-loop ((scores f64-vec) (i i64) (n i64) (acc i64)) -> i64
  (if (fx>= i n)
    acc
    (let* ((ids (tk/sorted-ids scores 16 1024))
           (c (fx+ (i64-vec-ref ids 0) (i64-vec-ref ids 15))))
      (run-loop scores (fx+ i 1) n (fxand (fx+ acc c) 1073741823)))))

(def xa-cli-main () -> i64 !io
  (let* ((scores (fill-scores (f64-vec-make 1024 0.0) 0 1024))
         (_w (run-loop scores 0 200 0))
         (t0 (sys-time-ns))
         (acc (run-loop scores 0 5000 0))
         (t1 (sys-time-ns)))
    (print (cat "BENCH_OK ops=5000 ns=" (str (fx- t1 t0)) " acc=" (str acc)))
    0))
`,
  },

  wcag: {
    workload: 'parse-hex-rgb + wcag-contrast-x100 + wcag-passes? + contrast-hex-json',
    ops: 50000,
    src: `(import wcag :as wc)

(def- run-loop ((i i64) (n i64) (acc i64)) -> i64
  (if (fx>= i n)
    acc
    (let* ((fg (wc/parse-hex-rgb "#1a2b3c"))
           (bg (wc/parse-hex-rgb "#f8fafc"))
           (cr (wc/wcag-contrast-x100 fg bg))
           (ok (wc/wcag-passes? fg bg 1))
           (js (wc/contrast-hex-json "#1a2b3c" "#f8fafc")))
      (run-loop (fx+ i 1) n (fxand (fx+ acc (fx+ cr (fx+ ok (len js)))) 1073741823)))))

(def xa-cli-main () -> i64 !io
  (let* ((_w (run-loop 0 2000 0))
         (t0 (sys-time-ns))
         (acc (run-loop 0 50000 0))
         (t1 (sys-time-ns)))
    (print (cat "BENCH_OK ops=50000 ns=" (str (fx- t1 t0)) " acc=" (str acc)))
    0))
`,
  },

  weightedaxes: {
    workload: 'weighted-score-bps + level-score-bps + sort-indices-desc + sensitivity-delta-bps (30 axes)',
    ops: 50000,
    src: `(import weightedaxes :as wa)

(def- run-loop ((scores (vec i64)) (w1 (vec i64)) (w2 (vec i64)) (tots (vec i64)) (i i64) (n i64) (acc i64)) -> i64
  (if (fx>= i n)
    acc
    (let* ((sc (wa/weighted-score-bps scores w1))
           (lv (wa/level-score-bps scores w1 (fxmod i 6)))
           (sd (wa/sensitivity-delta-bps scores w1 w2))
           (rk (wa/sort-indices-desc tots)))
      (run-loop scores w1 w2 tots (fx+ i 1) n (fxand (fx+ acc (fx+ (fx+ sc lv) (fx+ sd (vec-ref rk 0)))) 1073741823)))))

(def xa-cli-main () -> i64 !io
  (let* ((scores (vec 91 83 77 69 64 58 88 82 76 70 65 60 85 79 73 67 61 55 92 86 80 74 68 62 89 84 78 72 66 61))
         (w1 (wa/default-axis-weights))
         (w2 (wa/equal-level-axis-weights))
         (tots (vec 7450 8120 6980 8490 7710 7300))
         (_w (run-loop scores w1 w2 tots 0 2000 0))
         (t0 (sys-time-ns))
         (acc (run-loop scores w1 w2 tots 0 50000 0))
         (t1 (sys-time-ns)))
    (print (cat "BENCH_OK ops=50000 ns=" (str (fx- t1 t0)) " acc=" (str acc)))
    0))
`,
  },

  wer: {
    workload: 'word-edit-counts + wer + cer (18-word ASR ref/hyp)',
    ops: 2000,
    src: `(import result :as res)
(import wer :as mt)

(def- run-loop ((ref str) (hyp str) (i i64) (n i64) (acc i64)) -> i64
  (if (fx>= i n)
    acc
    (let* ((w (match (mt/wer ref hyp) ((res/Ok v) (f64->int (f64* v 10000.0))) ((res/Err _) -1)))
           (c (match (mt/cer ref hyp) ((res/Ok v) (f64->int (f64* v 10000.0))) ((res/Err _) -1))))
      (run-loop ref hyp (fx+ i 1) n (fxand (fx+ acc (fx+ w c)) 1073741823)))))

(def xa-cli-main () -> i64 !io
  (let* ((ref "the quick brown fox jumped over the sleeping brown dog near the quiet river bank at dawn today")
         (hyp "the quick red fox jumps over a sleeping brown dog near the quiet river bank at dusk today")
         (_w (run-loop ref hyp 0 100 0))
         (t0 (sys-time-ns))
         (acc (run-loop ref hyp 0 2000 0))
         (t1 (sys-time-ns)))
    (print (cat "BENCH_OK ops=2000 ns=" (str (fx- t1 t0)) " acc=" (str acc)))
    0))
`,
  },
};

function summarizeSamples(nsPerOpList, rssKbList, peakKbList, rssBytesList, peakBytesList, ops, runs, deterministic, expectedAcc) {
  const sortedNs = [...nsPerOpList].sort((a, b) => a - b);
  const p50NsPerOp = percentile(sortedNs, 0.5);
  const p95NsPerOp = percentile(sortedNs, 0.95);
  const minNsPerOp = sortedNs[0];
  const meanNsPerOp = nsPerOpList.reduce((s, x) => s + x, 0) / nsPerOpList.length;
  const opsPerSec = p50NsPerOp > 0 ? 1e9 / p50NsPerOp : 0;

  return {
    ok: deterministic,
    deterministic,
    acc: expectedAcc,
    ops,
    runs,
    p50NsPerOp: round(p50NsPerOp, 2),
    p95NsPerOp: round(p95NsPerOp, 2),
    minNsPerOp: round(minNsPerOp, 2),
    meanNsPerOp: round(meanNsPerOp, 2),
    opsPerSec: round(opsPerSec, 1),
    maxRssKb: round(median(rssKbList), 2),
    maxRssKbPeak: rssKbList.length > 0 ? round(Math.max(...rssKbList), 2) : null,
    maxRssBytes: rssBytesList.length > 0 ? Math.round(median(rssBytesList)) : null,
    peakFootprintKb: round(median(peakKbList), 2),
    peakFootprintKbPeak: peakKbList.length > 0 ? round(Math.max(...peakKbList), 2) : null,
    peakFootprintBytes: peakBytesList.length > 0 ? Math.round(median(peakBytesList)) : null,
    error: deterministic ? null : 'non-deterministic checksum across runs',
  };
}

async function runSingleBench(binPath, extraArgs, { cwd, env, timeoutMs }) {
  const res = await runCmdAsync('/usr/bin/time', ['-l', binPath, ...extraArgs], { cwd, env, timeoutMs });
  if (res.code !== 0) {
    return {
      ok: false,
      error: `exit=${res.code} timedOut=${res.timedOut}: ${(res.stderr || res.stdout).trim().slice(0, 260)}`,
    };
  }
  const parsed = parseBenchStdout(res.stdout);
  if (!parsed || parsed.ops <= 0) {
    return {
      ok: false,
      error: `missing BENCH_OK line: ${res.stdout.trim().slice(0, 200)}`,
    };
  }
  return {
    ok: true,
    ops: parsed.ops,
    acc: parsed.acc,
    nsPerOp: parsed.ns / parsed.ops,
    mem: parseTimeL(res.stderr),
  };
}

async function runTimedSeries(binPath, extraArgs, runs, ctx) {
  const nsPerOpList = [];
  const rssKbList = [];
  const peakKbList = [];
  const rssBytesList = [];
  const peakBytesList = [];
  let expectedAcc = null;
  let deterministic = true;
  let ops = 0;

  for (let r = 0; r < runs; r++) {
    const s = await runSingleBench(binPath, extraArgs, ctx);
    if (!s.ok) return { ok: false, runsCompleted: r, error: s.error };
    if (expectedAcc === null) expectedAcc = s.acc;
    else if (expectedAcc !== s.acc) deterministic = false;
    ops = s.ops;
    nsPerOpList.push(s.nsPerOp);
    if (s.mem.maxRssKb !== null) rssKbList.push(s.mem.maxRssKb);
    if (s.mem.peakFootprintKb !== null) peakKbList.push(s.mem.peakFootprintKb);
    if (s.mem.maxRssBytes !== null) rssBytesList.push(s.mem.maxRssBytes);
    if (s.mem.peakFootprintBytes !== null) peakBytesList.push(s.mem.peakFootprintBytes);
  }

  return summarizeSamples(nsPerOpList, rssKbList, peakKbList, rssBytesList, peakBytesList, ops, runs, deterministic, expectedAcc);
}

async function runInterleavedSeries(baseBin, curBin, extraArgs, runs, baseCtx, curCtx) {
  const bNs = [], bRss = [], bPeak = [], bRssB = [], bPeakB = [];
  const cNs = [], cRss = [], cPeak = [], cRssB = [], cPeakB = [];
  let bAcc = null, cAcc = null, bDet = true, cDet = true, bOps = 0, cOps = 0;

  for (let r = 0; r < runs; r++) {
    // Alternate order (ABBA) to cancel monotonic thermal/scheduler drift
    const order = (r % 2 === 0) ? ['base', 'cur'] : ['cur', 'base'];
    for (const side of order) {
      const s = side === 'base'
        ? await runSingleBench(baseBin, extraArgs, baseCtx)
        : await runSingleBench(curBin, extraArgs, curCtx);
      if (!s.ok) {
        return {
          base: side === 'base' ? { ok: false, runsCompleted: r, error: s.error } : { ok: false, error: 'aborted' },
          cur: side === 'cur' ? { ok: false, runsCompleted: r, error: s.error } : { ok: false, error: 'aborted' },
        };
      }
      if (side === 'base') {
        if (bAcc === null) bAcc = s.acc; else if (bAcc !== s.acc) bDet = false;
        bOps = s.ops;
        bNs.push(s.nsPerOp);
        if (s.mem.maxRssKb !== null) bRss.push(s.mem.maxRssKb);
        if (s.mem.peakFootprintKb !== null) bPeak.push(s.mem.peakFootprintKb);
        if (s.mem.maxRssBytes !== null) bRssB.push(s.mem.maxRssBytes);
        if (s.mem.peakFootprintBytes !== null) bPeakB.push(s.mem.peakFootprintBytes);
      } else {
        if (cAcc === null) cAcc = s.acc; else if (cAcc !== s.acc) cDet = false;
        cOps = s.ops;
        cNs.push(s.nsPerOp);
        if (s.mem.maxRssKb !== null) cRss.push(s.mem.maxRssKb);
        if (s.mem.peakFootprintKb !== null) cPeak.push(s.mem.peakFootprintKb);
        if (s.mem.maxRssBytes !== null) cRssB.push(s.mem.maxRssBytes);
        if (s.mem.peakFootprintBytes !== null) cPeakB.push(s.mem.peakFootprintBytes);
      }
    }
  }
  return {
    base: summarizeSamples(bNs, bRss, bPeak, bRssB, bPeakB, bOps, runs, bDet, bAcc),
    cur: summarizeSamples(cNs, cRss, cPeak, cRssB, cPeakB, cOps, runs, cDet, cAcc),
  };
}

async function compileBenchPackage(pkgDir, pkgName, spec, opts, toolEnv) {
  const { tmpBase, stageDir } = copyPkgToTemp(pkgDir, pkgName);
  const buildDir = path.join(stageDir, 'build_bench');
  fs.mkdirSync(buildDir, { recursive: true });
  const driverPath = path.join(buildDir, 'bench_driver.aln');
  const binPath = path.join(buildDir, 'bench_o2');
  const strippedPath = path.join(buildDir, 'bench_o2_stripped');
  fs.writeFileSync(driverPath, spec.src, 'utf8');

  const compileRes = await runCmdAsync(
    'alien',
    ['-O2', '--strict-types', '--lib-dir', 'lib', '--lib-dir', toolEnv.stdlib, '--file', driverPath, '--bin', binPath],
    { cwd: stageDir, env: toolEnv.env, timeoutMs: opts.timeoutMs },
  );

  if (compileRes.code !== 0 || !fs.existsSync(binPath)) {
    return {
      ok: false,
      tmpBase,
      stageDir,
      compileMs: round(compileRes.elapsedMs, 1),
      error: `compile FAIL: ${(compileRes.stderr || compileRes.stdout).trim().slice(0, 350)}`,
    };
  }

  const nativeBytes = fs.statSync(binPath).size;
  let strippedBytes = nativeBytes;
  try {
    fs.copyFileSync(binPath, strippedPath);
    execFileSync('strip', [strippedPath], { stdio: 'ignore' });
    strippedBytes = fs.statSync(strippedPath).size;
  } catch {
    strippedBytes = nativeBytes;
  }
  return { ok: true, tmpBase, stageDir, binPath, compileMs: round(compileRes.elapsedMs, 1), nativeBytes, strippedBytes };
}

async function benchPackagePaired(baseRoot, curRoot, pkgName, opts, toolEnv) {
  const spec = BENCH_SPECS[pkgName];
  if (!spec) return { base: null, cur: { pkg: pkgName, pass: false, error: `No benchmark spec for ${pkgName}` } };

  const bComp = await compileBenchPackage(path.join(baseRoot, pkgName), pkgName, spec, opts, toolEnv);
  const cComp = await compileBenchPackage(path.join(curRoot, pkgName), pkgName, spec, opts, toolEnv);
  try {
    if (!bComp.ok || !cComp.ok) {
      return {
        base: { pkg: pkgName, pass: false, compileOk: bComp.ok, compileMs: bComp.compileMs, error: bComp.error },
        cur: { pkg: pkgName, workload: spec.workload, pass: false, compileOk: cComp.ok, compileMs: cComp.compileMs, error: cComp.error || bComp.error },
      };
    }
    const bCtx = { cwd: bComp.stageDir, env: toolEnv.env, timeoutMs: opts.timeoutMs };
    const cCtx = { cwd: cComp.stageDir, env: toolEnv.env, timeoutMs: opts.timeoutMs };

    const defPair = await runInterleavedSeries(bComp.binPath, cComp.binPath, [], opts.runs, bCtx, cCtx);
    let finalPair = defPair;
    if (
      defPair.base.ok
      && defPair.cur.ok
      && defPair.base.p50NsPerOp > 0
      && (((defPair.cur.p50NsPerOp - defPair.base.p50NsPerOp) / defPair.base.p50NsPerOp) * 100) > opts.maxLatencyRegPct
    ) {
      // Automatic 15-round interleaved ABBA confirmation pass to filter transient OS scheduling jitter
      const confirmRuns = Math.max(15, opts.runs * 2 + 1);
      const retryPair = await runInterleavedSeries(bComp.binPath, cComp.binPath, [], confirmRuns, bCtx, cCtx);
      if (retryPair.base.ok && retryPair.cur.ok) {
        finalPair = retryPair;
      }
    }
    const gc64 = await runTimedSeries(cComp.binPath, ['--gc-size', '65536'], opts.gcRuns, cCtx);
    const gc16 = await runTimedSeries(cComp.binPath, ['--gc-size', '16384'], opts.gcRuns, cCtx);

    const def = finalPair.cur;
    const gc64RetentionPct = def.ok && gc64.ok && def.opsPerSec > 0 ? round((gc64.opsPerSec / def.opsPerSec) * 100, 1) : null;
    const gc16RetentionPct = def.ok && gc16.ok && def.opsPerSec > 0 ? round((gc16.opsPerSec / def.opsPerSec) * 100, 1) : null;
    const gcChecksumMatch = def.ok && (!gc64.ok || gc64.acc === def.acc) && (!gc16.ok || gc16.acc === def.acc) && (!finalPair.base.ok || finalPair.base.acc === def.acc);

    const pass = Boolean(def.ok && gc64.ok && (opts.allowGc16kFail || gc16.ok) && gcChecksumMatch);
    return {
      base: {
        pkg: pkgName,
        workload: spec.workload,
        pass: finalPair.base.ok,
        compileOk: true,
        compileMs: bComp.compileMs,
        nativeBytes: bComp.nativeBytes,
        strippedBytes: bComp.strippedBytes,
        defaultGc: finalPair.base,
      },
      cur: {
        pkg: pkgName,
        workload: spec.workload,
        pass,
        compileOk: true,
        compileMs: cComp.compileMs,
        nativeBytes: cComp.nativeBytes,
        strippedBytes: cComp.strippedBytes,
        defaultGc: def,
        gc65536: { ...gc64, retentionPct: gc64RetentionPct },
        gc16384: { ...gc16, retentionPct: gc16RetentionPct },
        gcChecksumMatch,
        error: pass ? null : [def.error, gc64.error, gc16.error, gcChecksumMatch ? null : 'checksum mismatch'].filter(Boolean).join(' | '),
      },
    };
  } finally {
    fs.rmSync(bComp.tmpBase, { recursive: true, force: true });
    fs.rmSync(cComp.tmpBase, { recursive: true, force: true });
  }
}

async function benchPackage(rootDir, pkgName, opts, toolEnv) {
  const spec = BENCH_SPECS[pkgName];
  if (!spec) {
    return {
      pkg: pkgName,
      pass: false,
      error: `No hot-kernel benchmark spec registered for ${pkgName}`,
    };
  }

  const pkgDir = path.join(rootDir, pkgName);
  const { tmpBase, stageDir } = copyPkgToTemp(pkgDir, pkgName);
  try {
    const buildDir = path.join(stageDir, 'build_bench');
    fs.mkdirSync(buildDir, { recursive: true });
    const driverPath = path.join(buildDir, 'bench_driver.aln');
    const binPath = path.join(buildDir, 'bench_o2');
    const strippedPath = path.join(buildDir, 'bench_o2_stripped');
    fs.writeFileSync(driverPath, spec.src, 'utf8');

    const compileRes = await runCmdAsync(
      'alien',
      ['-O2', '--strict-types', '--lib-dir', 'lib', '--lib-dir', toolEnv.stdlib, '--file', driverPath, '--bin', binPath],
      { cwd: stageDir, env: toolEnv.env, timeoutMs: opts.timeoutMs },
    );

    if (compileRes.code !== 0 || !fs.existsSync(binPath)) {
      return {
        pkg: pkgName,
        workload: spec.workload,
        pass: false,
        compileOk: false,
        compileMs: round(compileRes.elapsedMs, 1),
        error: `compile FAIL: ${(compileRes.stderr || compileRes.stdout).trim().slice(0, 350)}`,
      };
    }

    const nativeBytes = fs.statSync(binPath).size;
    let strippedBytes = nativeBytes;
    try {
      fs.copyFileSync(binPath, strippedPath);
      execFileSync('strip', [strippedPath], { stdio: 'ignore' });
      strippedBytes = fs.statSync(strippedPath).size;
    } catch {
      strippedBytes = nativeBytes;
    }

    const def = await runTimedSeries(binPath, [], opts.runs, {
      cwd: stageDir,
      env: toolEnv.env,
      timeoutMs: opts.timeoutMs,
    });
    const gc64 = await runTimedSeries(binPath, ['--gc-size', '65536'], opts.gcRuns, {
      cwd: stageDir,
      env: toolEnv.env,
      timeoutMs: opts.timeoutMs,
    });
    const gc16 = await runTimedSeries(binPath, ['--gc-size', '16384'], opts.gcRuns, {
      cwd: stageDir,
      env: toolEnv.env,
      timeoutMs: opts.timeoutMs,
    });

    const gc64RetentionPct = def.ok && gc64.ok && def.opsPerSec > 0
      ? round((gc64.opsPerSec / def.opsPerSec) * 100, 1)
      : null;
    const gc16RetentionPct = def.ok && gc16.ok && def.opsPerSec > 0
      ? round((gc16.opsPerSec / def.opsPerSec) * 100, 1)
      : null;
    const gcChecksumMatch = def.ok
      && (!gc64.ok || gc64.acc === def.acc)
      && (!gc16.ok || gc16.acc === def.acc);

    const pass = Boolean(
      def.ok
      && gc64.ok
      && (opts.allowGc16kFail || gc16.ok)
      && gcChecksumMatch,
    );

    return {
      pkg: pkgName,
      workload: spec.workload,
      pass,
      compileOk: true,
      compileMs: round(compileRes.elapsedMs, 1),
      nativeBytes,
      strippedBytes,
      defaultGc: def,
      gc65536: { ...gc64, retentionPct: gc64RetentionPct },
      gc16384: { ...gc16, retentionPct: gc16RetentionPct },
      gcChecksumMatch,
      error: pass ? null : [def.error, gc64.error, gc16.error, gcChecksumMatch ? null : 'GC checksum mismatch'].filter(Boolean).join(' | '),
    };
  } finally {
    fs.rmSync(tmpBase, { recursive: true, force: true });
  }
}

function compareAgainstBaseline(results, baselineJson, opts) {
  const baseByPkg = new Map();
  for (const p of baselineJson.packages || []) {
    baseByPkg.set(p.pkg, p);
  }
  const comparisons = [];
  let regressions = 0;

  for (const cur of results) {
    const base = baseByPkg.get(cur.pkg);
    if (!base || !base.defaultGc?.ok || !cur.defaultGc?.ok) continue;

    const latBase = base.defaultGc.p50NsPerOp;
    const latCur = cur.defaultGc.p50NsPerOp;
    const latDeltaPct = latBase > 0 ? round(((latCur - latBase) / latBase) * 100, 2) : 0;

    const memBase = base.defaultGc.peakFootprintKb;
    const memCur = cur.defaultGc.peakFootprintKb;
    const memDeltaPct = memBase > 0 ? round(((memCur - memBase) / memBase) * 100, 2) : 0;

    const rssBase = base.defaultGc.maxRssKb;
    const rssCur = cur.defaultGc.maxRssKb;
    const rssDeltaPct = rssBase > 0 ? round(((rssCur - rssBase) / rssBase) * 100, 2) : 0;

    const binDeltaBytes = cur.nativeBytes - base.nativeBytes;
    const compileDeltaMs = round(cur.compileMs - base.compileMs, 1);

    const latRegressed = latDeltaPct > opts.maxLatencyRegPct;
    const memRegressed = memDeltaPct > opts.maxMemRegPct;
    const gatePass = !latRegressed && !memRegressed;
    if (!gatePass) {
      regressions++;
      cur.pass = false;
    }

    const cmp = {
      pkg: cur.pkg,
      baseP50Ns: latBase,
      curP50Ns: latCur,
      latencyDeltaPct: latDeltaPct,
      latRegressed,
      basePeakMemKb: memBase,
      curPeakMemKb: memCur,
      peakMemDeltaPct: memDeltaPct,
      memRegressed,
      baseRssKb: rssBase,
      curRssKb: rssCur,
      rssDeltaPct,
      binDeltaBytes,
      compileDeltaMs,
      gatePass,
    };
    cur.baselineDiff = cmp;
    comparisons.push(cmp);
  }

  return { comparisons, regressions };
}

function renderMarkdown(report) {
  const lines = [];
  lines.push('# Pure-Alien Speed, Compile, Binary Size, Memory Footprint & Constrained-GC Benchmark');
  lines.push('');
  lines.push(`- **Generated**: ${report.generatedAt}`);
  lines.push(`- **Git Ref**: \`${report.gitRef}\``);
  lines.push(`- **Toolchain**: \`${report.toolchain.alienVersion}\` | Platform: \`${report.platform}\` | Runs: ${report.config.runs} (GC stress: ${report.config.gcRuns})`);
  lines.push(`- **Packages Passed**: **${report.totals.packagesPassed}/${report.totals.packagesTotal}** | GC-64K PASS: **${report.totals.gc64kPassed}/${report.totals.packagesTotal}** | GC-16K PASS: **${report.totals.gc16kPassed}/${report.totals.packagesTotal}**`);
  if (report.baseline) {
    lines.push(`- **Baseline Gate**: compared=${report.baseline.compared}, regressions=**${report.baseline.regressions}** (thresholds: latency <= +${report.config.maxLatencyRegPct}%, peak memory <= +${report.config.maxMemRegPct}%)`);
  }
  lines.push('');
  lines.push('| Package | Compile (ms) | Bin Native/Strip (B) | p50 (ns/op) | p95 (ns/op) | ops/s | Max RSS (KB) | Peak Mem (KB) | GC-64K (ret%) | GC-16K (ret%) | Status |');
  lines.push('|---|---:|---:|---:|---:|---:|---:|---:|---|---|---|');

  for (const p of report.packages) {
    if (!p.compileOk) {
      lines.push(`| \`${p.pkg}\` | ${p.compileMs ?? '-'} | - | - | - | - | - | - | FAIL | FAIL | FAIL |`);
      continue;
    }
    const d = p.defaultGc;
    const g64 = p.gc65536;
    const g16 = p.gc16384;
    const g64s = g64.ok ? `PASS (${g64.retentionPct}%)` : 'FAIL';
    const g16s = g16.ok ? `PASS (${g16.retentionPct}%)` : 'FAIL';
    lines.push(
      `| \`${p.pkg}\` | ${p.compileMs} | ${p.nativeBytes}/${p.strippedBytes} | ${d.p50NsPerOp ?? '-'} | ${d.p95NsPerOp ?? '-'} | ${d.opsPerSec ?? '-'} | ${d.maxRssKb ?? '-'} | ${d.peakFootprintKb ?? '-'} | ${g64s} | ${g16s} | ${p.pass ? 'PASS' : 'FAIL'} |`,
    );
  }

  if (report.baseline && report.baseline.comparisons.length > 0) {
    lines.push('');
    lines.push('## Baseline Regression Diff (Before vs. After)');
    lines.push('');
    lines.push('| Package | Base p50 (ns/op) | Cur p50 (ns/op) | Lat Delta | Base Peak Mem (KB) | Cur Peak Mem (KB) | Mem Delta | RSS Delta | Bin Delta (B) | Gate |');
    lines.push('|---|---:|---:|---:|---:|---:|---:|---:|---:|---|');
    for (const c of report.baseline.comparisons) {
      const ld = `${c.latencyDeltaPct >= 0 ? '+' : ''}${c.latencyDeltaPct}%`;
      const md = `${c.peakMemDeltaPct >= 0 ? '+' : ''}${c.peakMemDeltaPct}%`;
      const rd = `${c.rssDeltaPct >= 0 ? '+' : ''}${c.rssDeltaPct}%`;
      const bd = `${c.binDeltaBytes >= 0 ? '+' : ''}${c.binDeltaBytes}`;
      lines.push(`| \`${c.pkg}\` | ${c.baseP50Ns} | ${c.curP50Ns} | ${ld} | ${c.basePeakMemKb} | ${c.curPeakMemKb} | ${md} | ${rd} | ${bd} | ${c.gatePass ? 'PASS' : 'REGRESSION'} |`);
    }
  }

  const failed = report.packages.filter((p) => !p.pass);
  if (failed.length > 0) {
    lines.push('');
    lines.push('## Failures & Regressions');
    lines.push('');
    for (const p of failed) {
      lines.push(`- \`${p.pkg}\`: ${p.error || (p.baselineDiff ? `lat=${p.baselineDiff.latencyDeltaPct}%, mem=${p.baselineDiff.peakMemDeltaPct}%` : 'FAILED')}`);
    }
  }
  lines.push('');
  return lines.join('\n');
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const toolEnv = makeEnv();

  let alienVersion = 'unknown';
  try {
    alienVersion = execFileSync('alien', ['--version'], { env: toolEnv.env, encoding: 'utf8' }).trim();
  } catch { /* ignore */ }

  let workRoot = opts.repo;
  let gitCleanupDir = null;
  let compareCleanupDir = null;
  let resolvedGitRef = 'working-tree';
  try {
    const sha = execFileSync('git', ['-C', opts.repo, 'rev-parse', '--short', opts.gitRef || 'HEAD'], { encoding: 'utf8' }).trim();
    resolvedGitRef = opts.gitRef ? `${opts.gitRef} (${sha})` : `working-tree@${sha}`;
  } catch { /* ignore */ }

  if (opts.gitRef) {
    gitCleanupDir = fs.mkdtempSync(path.join(os.tmpdir(), 'alien-bench-gitref-'));
    execFileSync('sh', ['-c', `git -C "${opts.repo}" archive "${opts.gitRef}" | tar -x -C "${gitCleanupDir}"`]);
    workRoot = gitCleanupDir;
  }

  let compareBaseRef = null;
  if (opts.compareRef) {
    compareCleanupDir = fs.mkdtempSync(path.join(os.tmpdir(), 'alien-bench-cmpref-'));
    execFileSync('sh', ['-c', `git -C "${opts.repo}" archive "${opts.compareRef}" | tar -x -C "${compareCleanupDir}"`]);
    try {
      const csha = execFileSync('git', ['-C', opts.repo, 'rev-parse', '--short', opts.compareRef], { encoding: 'utf8' }).trim();
      compareBaseRef = `${opts.compareRef} (${csha})`;
    } catch {
      compareBaseRef = opts.compareRef;
    }
  }

  try {
    const pkgs = discoverPackages(workRoot, opts);
    if (pkgs.length === 0) throw new Error('No packages matched filters.');

    const t0 = Date.now();
    const results = [];
    const pairedBaselinePkgs = [];
    // Run sequentially so CPU/memory contention never perturbs ns/op or memory measurements.
    for (const pkgName of pkgs) {
      if (compareCleanupDir && fs.existsSync(path.join(compareCleanupDir, pkgName, 'alien.sexp'))) {
        console.error(`[bench] ${pkgName} (interleaved ABBA ${opts.runs}x vs ${opts.compareRef} + GC64K + GC16K)...`);
        const pair = await benchPackagePaired(compareCleanupDir, workRoot, pkgName, opts, toolEnv);
        if (pair.base) pairedBaselinePkgs.push(pair.base);
        const r = pair.cur;
        const bLat = pair.base?.defaultGc?.p50NsPerOp;
        const cLat = r.defaultGc?.p50NsPerOp;
        const deltaStr = (bLat && cLat) ? `${(((cLat - bLat) / bLat) * 100).toFixed(2)}%` : '-';
        console.error(
          `[bench] DONE ${pkgName}: p50=${cLat ?? '-'} vs ${bLat ?? '-'}ns/op (${deltaStr}) ` +
          `rss=${r.defaultGc?.maxRssKb ?? '-'}KB peak=${r.defaultGc?.peakFootprintKb ?? '-'}KB ` +
          `gc64k=${r.gc65536?.ok ? `${r.gc65536.retentionPct}%` : 'FAIL'} gc16k=${r.gc16384?.ok ? `${r.gc16384.retentionPct}%` : 'FAIL'} -> ${r.pass ? 'PASS' : 'FAIL'}`,
        );
        results.push(r);
      } else {
        console.error(`[bench] ${pkgName} (${opts.runs} runs + GC64K + GC16K)...`);
        const r = await benchPackage(workRoot, pkgName, opts, toolEnv);
        console.error(
          `[bench] DONE ${pkgName}: compile=${r.compileMs ?? '-'}ms p50=${r.defaultGc?.p50NsPerOp ?? '-'}ns/op ` +
          `rss=${r.defaultGc?.maxRssKb ?? '-'}KB peak=${r.defaultGc?.peakFootprintKb ?? '-'}KB ` +
          `gc64k=${r.gc65536?.ok ? `${r.gc65536.retentionPct}%` : 'FAIL'} gc16k=${r.gc16384?.ok ? `${r.gc16384.retentionPct}%` : 'FAIL'} -> ${r.pass ? 'PASS' : 'FAIL'}`,
        );
        results.push(r);
      }
    }

    let baselineSummary = null;
    if (opts.compareRef) {
      const cmp = compareAgainstBaseline(results, { gitRef: compareBaseRef, packages: pairedBaselinePkgs }, opts);
      baselineSummary = {
        mode: 'interleaved-abba',
        baselineGitRef: compareBaseRef,
        compared: cmp.comparisons.length,
        regressions: cmp.regressions,
        comparisons: cmp.comparisons,
      };
    } else if (opts.baselinePath) {
      const baseJson = JSON.parse(fs.readFileSync(opts.baselinePath, 'utf8'));
      const cmp = compareAgainstBaseline(results, baseJson, opts);
      baselineSummary = {
        mode: 'baseline-json',
        baselineGitRef: baseJson.gitRef || 'unknown',
        compared: cmp.comparisons.length,
        regressions: cmp.regressions,
        comparisons: cmp.comparisons,
      };
    }

    const totals = {
      packagesTotal: results.length,
      packagesPassed: results.filter((r) => r.pass).length,
      compilePassed: results.filter((r) => r.compileOk).length,
      defaultGcPassed: results.filter((r) => r.defaultGc?.ok).length,
      gc64kPassed: results.filter((r) => r.gc65536?.ok).length,
      gc16kPassed: results.filter((r) => r.gc16384?.ok).length,
    };

    const report = {
      generatedAt: new Date().toISOString(),
      gitRef: resolvedGitRef,
      platform: `${process.platform}-${process.arch}`,
      elapsedMs: Date.now() - t0,
      toolchain: { alienVersion },
      config: {
        runs: opts.runs,
        gcRuns: opts.gcRuns,
        maxLatencyRegPct: opts.maxLatencyRegPct,
        maxMemRegPct: opts.maxMemRegPct,
        allowGc16kFail: opts.allowGc16kFail,
      },
      totals,
      baseline: baselineSummary,
      packages: results,
    };

    const md = renderMarkdown(report);
    if (opts.jsonOut) {
      fs.mkdirSync(path.dirname(opts.jsonOut), { recursive: true });
      fs.writeFileSync(opts.jsonOut, JSON.stringify(report, null, 2) + '\n');
    }
    if (opts.mdOut) {
      fs.mkdirSync(path.dirname(opts.mdOut), { recursive: true });
      fs.writeFileSync(opts.mdOut, md);
    }

    console.log(md);
    const allPass = totals.packagesPassed === totals.packagesTotal && (!baselineSummary || baselineSummary.regressions === 0);
    process.exit(allPass ? 0 : 1);
  } finally {
    if (gitCleanupDir) fs.rmSync(gitCleanupDir, { recursive: true, force: true });
    if (compareCleanupDir) fs.rmSync(compareCleanupDir, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error(err?.stack || String(err));
  process.exit(2);
});
