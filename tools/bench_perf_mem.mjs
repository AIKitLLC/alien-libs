#!/usr/bin/env node
/**
 * tools/bench_perf_mem.mjs
 *
 * Zero-dependency Performance Speed, OS Peak RSS, Constrained-GC (--gc-size 65536),
 * and 3-Size Rising-Input Memory-Scaling Gate for AIKitLLC/alien-libs.
 *
 * - Compiles every package's test binaries natively with `alien -O2 --strict-types`.
 * - Measures compile time, multi-run (default runs=3) native wall time (min/median/p95 ms),
 *   binary size, and real OS peak RSS (`maximum resident set size` & macOS `peak memory
 *   footprint` via `/usr/bin/time -l` on macOS or `/usr/bin/time -v` on Linux).
 * - Verifies every compiled test binary under constrained 64 KiB GC (`--gc-size 65536`).
 * - Runs 3-size rising-input memory-scaling probes (`n0 < n1 < n2`) across representative
 *   streaming/compute packages (`redact`, `tokenizer`, `safetensors`, `weightedaxes`,
 *   `cropdiff`, `perfguard`) and classifies `flat` / `linear` / `superlinear` / `invalid`
 *   using the compiled pure-Alien `perfguard` leaf (`--caps none --strict-types`).
 * - Enforces committed tight ceilings in `ade-budgets.json` (anti-loosening, fail-closed)
 *   and writes deterministic `benchmarks/perf_mem_report.json` and `.md`.
 */

import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEFAULT_REPO = path.resolve(__dirname, '..');
const MIB = 1048576;

function parseArgs(argv) {
  const opts = {
    repo: DEFAULT_REPO,
    budgetsPath: null,
    runs: 3,
    gcSize: 65536,
    pkgs: [],
    limitMb: null,
    check: false,
    writeReports: false,
    jsonOut: null,
    mdOut: null,
    skipScaling: false,
    timeoutMs: 60000,
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const next = () => {
      if (i + 1 >= argv.length) throw new Error(`Missing value for ${a}`);
      return argv[++i];
    };
    if (a === '--repo') opts.repo = path.resolve(next());
    else if (a === '--budgets') opts.budgetsPath = path.resolve(next());
    else if (a === '--runs') opts.runs = Number.parseInt(next(), 10);
    else if (a === '--gc-size') opts.gcSize = Number.parseInt(next(), 10);
    else if (a === '--pkg') {
      for (const p of next().split(',')) {
        if (p.trim()) opts.pkgs.push(p.trim());
      }
    } else if (a === '--limit-mb') opts.limitMb = Number.parseFloat(next());
    else if (a === '--check') opts.check = true;
    else if (a === '--write-reports') opts.writeReports = true;
    else if (a === '--json-out') {
      opts.jsonOut = path.resolve(next());
      opts.writeReports = true;
    } else if (a === '--md-out') {
      opts.mdOut = path.resolve(next());
      opts.writeReports = true;
    } else if (a === '--skip-scaling') opts.skipScaling = true;
    else if (a === '--timeout-ms') opts.timeoutMs = Number.parseInt(next(), 10);
    else if (a === '--help' || a === '-h') {
      console.log(`Usage: node tools/bench_perf_mem.mjs [options]
  --check              Enforce ade-budgets.json ceilings, --gc-size 65536, and 3-size scaling (exit non-zero on failure)
  --write-reports      Write benchmarks/perf_mem_report.json and benchmarks/perf_mem_report.md
  --json-out <path>    Write JSON report to explicit path (implies --write-reports)
  --md-out <path>      Write Markdown report to explicit path (implies --write-reports)
  --budgets <path>     Path to ade-budgets.json (default: <repo>/ade-budgets.json)
  --runs <N>           Measured runs per binary/size (default: 3; must be >= 3 under --check)
  --gc-size <bytes>    Constrained GC heap threshold (default: 65536)
  --pkg <a,b>          Filter to specific package(s) (repeatable)
  --limit-mb <N>       Optional tighter RSS cap override in MiB (loosening a committed budget fails closed)
  --skip-scaling       Skip 3-size scaling probes (disallowed under --check)
  --timeout-ms <ms>    Per-command timeout in milliseconds (default: 60000)`);
      process.exit(0);
    } else {
      throw new Error(`Unknown argument: ${a}`);
    }
  }
  if (!Number.isInteger(opts.runs) || opts.runs < 1 || opts.runs > 20) {
    throw new Error(`--runs must be an integer in 1..20 (got ${opts.runs})`);
  }
  if (opts.check && opts.runs < 3) {
    throw new Error(`--check requires --runs >= 3 (got ${opts.runs})`);
  }
  if (opts.check && opts.skipScaling) {
    throw new Error('--skip-scaling cannot be combined with --check');
  }
  if (!Number.isInteger(opts.gcSize) || opts.gcSize < 4096) {
    throw new Error(`--gc-size must be an integer >= 4096 (got ${opts.gcSize})`);
  }
  if (opts.limitMb !== null && (!Number.isFinite(opts.limitMb) || opts.limitMb <= 0)) {
    throw new Error(`--limit-mb must be a finite positive number (got ${opts.limitMb})`);
  }
  if (!opts.budgetsPath) opts.budgetsPath = path.join(opts.repo, 'ade-budgets.json');
  if (!opts.jsonOut) opts.jsonOut = path.join(opts.repo, 'benchmarks', 'perf_mem_report.json');
  if (!opts.mdOut) opts.mdOut = path.join(opts.repo, 'benchmarks', 'perf_mem_report.md');
  return opts;
}

function makeToolEnv() {
  const home = os.homedir();
  const alienBinDir = path.join(home, '.alien', 'bin');
  const stdlib = process.env.STDLIB || path.join(home, '.alien', 'lib');
  const curPath = process.env.PATH || '/usr/bin:/bin';
  const alienExe = fs.existsSync(path.join(alienBinDir, 'alien'))
    ? path.join(alienBinDir, 'alien')
    : 'alien';
  const env = {
    ...process.env,
    PATH: `${alienBinDir}:${curPath}`,
    STDLIB: stdlib,
  };
  let alienVersion = 'unknown';
  try {
    alienVersion = execFileSync(alienExe, ['--version'], { env, encoding: 'utf8' }).trim();
  } catch {
    alienVersion = 'unknown';
  }
  return { env, stdlib, alienExe, alienVersion };
}

function round3(n) {
  return Math.round(n * 1000) / 1000;
}

function round2(n) {
  return Math.round(n * 100) / 100;
}

function bytesToMiB(bytes) {
  if (typeof bytes !== 'number' || !Number.isFinite(bytes) || bytes <= 0) return null;
  return round3(bytes / MIB);
}

function computeStats(samplesMs) {
  const sorted = [...samplesMs].sort((a, b) => a - b);
  const n = sorted.length;
  const minMs = sorted[0];
  const maxMs = sorted[n - 1];
  const medianMs = n % 2 === 1
    ? sorted[(n - 1) / 2]
    : (sorted[n / 2 - 1] + sorted[n / 2]) / 2;
  const p95Idx = Math.min(n - 1, Math.ceil(0.95 * n) - 1);
  const p95Ms = sorted[p95Idx];
  return {
    samples_ms: samplesMs.map(round3),
    min_ms: round3(minMs),
    median_ms: round3(medianMs),
    p95_ms: round3(p95Ms),
    max_ms: round3(maxMs),
    median_us: Math.max(1, Math.round(medianMs * 1000)),
  };
}

function parseTimeTelemetry(stderr, platform) {
  if (platform === 'darwin') {
    const rssM = /^\s*(\d+)\s+maximum resident set size\b/m.exec(stderr);
    const footM = /^\s*(\d+)\s+peak memory footprint\b/m.exec(stderr);
    const rusageM = /^\s*([0-9.]+)\s+real\s+([0-9.]+)\s+user\s+([0-9.]+)\s+sys\b/m.exec(stderr);
    return {
      maxRssBytes: rssM ? Number.parseInt(rssM[1], 10) : 0,
      peakFootprintBytes: footM ? Number.parseInt(footM[1], 10) : null,
      userMs: rusageM ? round3(Number.parseFloat(rusageM[2]) * 1000) : null,
      sysMs: rusageM ? round3(Number.parseFloat(rusageM[3]) * 1000) : null,
      tool: '/usr/bin/time -l',
    };
  }
  if (platform === 'linux') {
    const rssM = /Maximum resident set size \(kbytes\):\s*(\d+)/.exec(stderr);
    const userM = /User time \(seconds\):\s*([0-9.]+)/.exec(stderr);
    const sysM = /System time \(seconds\):\s*([0-9.]+)/.exec(stderr);
    return {
      maxRssBytes: rssM ? Number.parseInt(rssM[1], 10) * 1024 : 0,
      peakFootprintBytes: null,
      userMs: userM ? round3(Number.parseFloat(userM[1]) * 1000) : null,
      sysMs: sysM ? round3(Number.parseFloat(sysM[1]) * 1000) : null,
      tool: '/usr/bin/time -v',
    };
  }
  return {
    maxRssBytes: 0,
    peakFootprintBytes: null,
    userMs: null,
    sysMs: null,
    tool: 'unsupported',
  };
}

function runTimedBinary(binPath, args, { cwd, env, timeoutMs }) {
  const platform = process.platform;
  const timeFlag = platform === 'darwin' ? '-l' : '-v';
  if (!fs.existsSync('/usr/bin/time')) {
    return {
      code: -1,
      timedOut: false,
      wallMs: 0,
      maxRssBytes: 0,
      peakFootprintBytes: null,
      stdout: '',
      stderr: '/usr/bin/time not found',
      tool: 'missing',
    };
  }
  const t0 = process.hrtime.bigint();
  const res = spawnSync('/usr/bin/time', [timeFlag, binPath, ...args], {
    cwd,
    env,
    encoding: 'utf8',
    timeout: timeoutMs,
    maxBuffer: 16 * 1024 * 1024,
  });
  const wallMs = Number(process.hrtime.bigint() - t0) / 1e6;
  const stderr = res.stderr || '';
  const stdout = res.stdout || '';
  const timedOut = Boolean(res.error && res.error.code === 'ETIMEDOUT');
  const code = res.status === null ? (timedOut ? 124 : -1) : res.status;
  const tel = parseTimeTelemetry(stderr, platform);
  return {
    code,
    timedOut,
    wallMs: round3(wallMs),
    maxRssBytes: tel.maxRssBytes,
    peakFootprintBytes: tel.peakFootprintBytes,
    userMs: tel.userMs,
    sysMs: tel.sysMs,
    tool: tel.tool,
    stdout,
    stderr,
  };
}

function runDirectBinary(binPath, args, { cwd, env, timeoutMs }) {
  const t0 = process.hrtime.bigint();
  const res = spawnSync(binPath, args, {
    cwd,
    env,
    encoding: 'utf8',
    timeout: timeoutMs,
    maxBuffer: 16 * 1024 * 1024,
  });
  const wallMs = Number(process.hrtime.bigint() - t0) / 1e6;
  const timedOut = Boolean(res.error && res.error.code === 'ETIMEDOUT');
  const code = res.status === null ? (timedOut ? 124 : -1) : res.status;
  return {
    code,
    timedOut,
    wallMs,
    stdout: res.stdout || '',
    stderr: res.stderr || '',
  };
}

function measureBinaryRuns(binPath, args, { runs, cwd, env, timeoutMs }) {
  const directMs = [];
  let coldFirstRunMs = null;
  let exitCode = 0;
  let lastError = null;
  let lastStdout = '';

  // 1 unmeasured warmup run captures OS cold binary verification (e.g. macOS AMFI/dyld) separately.
  const warm = runDirectBinary(binPath, args, { cwd, env, timeoutMs });
  if (warm.code !== 0) {
    exitCode = warm.code;
    lastError = (warm.stderr || warm.stdout || `exit ${warm.code}`).trim().slice(0, 300);
  } else {
    coldFirstRunMs = round3(warm.wallMs);
    lastStdout = warm.stdout.trim();
    for (let r = 0; r < runs; r++) {
      const res = runDirectBinary(binPath, args, { cwd, env, timeoutMs });
      if (res.code !== 0) {
        exitCode = res.code;
        lastError = (res.stderr || res.stdout || `exit ${res.code}`).trim().slice(0, 300);
        break;
      }
      directMs.push(res.wallMs);
      lastStdout = res.stdout.trim();
    }
  }

  const rssSamples = [];
  const footSamples = [];
  let tool = process.platform === 'darwin' ? '/usr/bin/time -l' : '/usr/bin/time -v';

  if (exitCode === 0) {
    for (let r = 0; r < runs; r++) {
      const tres = runTimedBinary(binPath, args, { cwd, env, timeoutMs });
      tool = tres.tool;
      if (tres.code !== 0) {
        exitCode = tres.code;
        lastError = (tres.stderr || tres.stdout || `exit ${tres.code}`).trim().slice(0, 300);
        break;
      }
      if (tres.maxRssBytes > 0) rssSamples.push(tres.maxRssBytes);
      if (typeof tres.peakFootprintBytes === 'number' && tres.peakFootprintBytes > 0) {
        footSamples.push(tres.peakFootprintBytes);
      }
    }
  }

  const timing = directMs.length > 0
    ? { cold_first_run_ms: coldFirstRunMs, ...computeStats(directMs) }
    : { cold_first_run_ms: coldFirstRunMs, samples_ms: [], min_ms: 0, median_ms: 0, p95_ms: 0, max_ms: 0, median_us: 0 };

  const maxRssBytes = rssSamples.length > 0 ? Math.max(...rssSamples) : 0;
  const medianRssBytes = rssSamples.length > 0
    ? Math.round(computeStats(rssSamples).median_ms)
    : 0;
  const peakFootprintBytes = footSamples.length > 0 ? Math.max(...footSamples) : null;

  return {
    exitCode,
    error: lastError,
    stdout: lastStdout,
    timing,
    rss: {
      tool,
      samples_bytes: rssSamples,
      max_rss_bytes: maxRssBytes,
      median_rss_bytes: medianRssBytes,
      max_rss_mib: bytesToMiB(maxRssBytes),
      peak_footprint_bytes: peakFootprintBytes,
      peak_footprint_mib: bytesToMiB(peakFootprintBytes),
    },
  };
}

function discoverPackages(repoDir, filterPkgs) {
  const metaDirs = new Set(['tools', 'benchmarks', 'ade', 'registry', 'cabi', 'vitals']);
  const pkgs = [];
  for (const groupEnt of fs.readdirSync(repoDir, { withFileTypes: true })) {
    if (!groupEnt.isDirectory()) continue;
    if (groupEnt.name.startsWith('.') || metaDirs.has(groupEnt.name)) continue;
    const groupDir = path.join(repoDir, groupEnt.name);
    if (fs.existsSync(path.join(groupDir, 'alien.sexp'))) {
      throw new Error(`Found flat root package '${groupEnt.name}/alien.sexp'; expected <infra-group>/<pkg>/alien.sexp`);
    }
    for (const pkgEnt of fs.readdirSync(groupDir, { withFileTypes: true })) {
      if (!pkgEnt.isDirectory() || pkgEnt.name.startsWith('.')) continue;
      const pkgDir = path.join(groupDir, pkgEnt.name);
      if (fs.existsSync(path.join(pkgDir, 'alien.sexp'))) {
        pkgs.push({
          pkg: pkgEnt.name,
          group: groupEnt.name,
          relPath: `${groupEnt.name}/${pkgEnt.name}`,
        });
      }
    }
  }
  pkgs.sort((a, b) => a.relPath.localeCompare(b.relPath));
  if (filterPkgs.length > 0) {
    return pkgs.filter(
      (p) => filterPkgs.includes(p.pkg) || filterPkgs.includes(p.relPath) || filterPkgs.includes(p.group),
    );
  }
  return pkgs;
}

function discoverTestFiles(pkgDir) {
  const testsDir = path.join(pkgDir, 'tests');
  if (!fs.existsSync(testsDir)) return [];
  const files = [];
  const walk = (d) => {
    for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
      const full = path.join(d, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.isFile() && entry.name.endsWith('.aln')) files.push(full);
    }
  };
  walk(testsDir);
  return files.sort();
}

function compileNative(toolEnv, { srcPath, libDirs, binPath, cwd, timeoutMs }) {
  const args = ['-O2', '--strict-types'];
  for (const ld of libDirs) {
    args.push('--lib-dir', ld);
  }
  args.push('--file', srcPath, '--bin', binPath);
  const t0 = process.hrtime.bigint();
  const res = spawnSync(toolEnv.alienExe, args, {
    cwd,
    env: toolEnv.env,
    encoding: 'utf8',
    timeout: timeoutMs,
    maxBuffer: 16 * 1024 * 1024,
  });
  const compileMs = round3(Number(process.hrtime.bigint() - t0) / 1e6);
  const ok = res.status === 0 && fs.existsSync(binPath);
  return {
    ok,
    compileMs,
    binaryBytes: ok ? fs.statSync(binPath).size : 0,
    stdout: (res.stdout || '').trim(),
    stderr: (res.stderr || '').trim(),
  };
}

/**
 * Compiles a package test file natively with `alien -O2 --strict-types`.
 * On Alien v0.1.2+ against unpatched v0.1.1 test files that define a 3-arg `(def- eq ...)`,
 * falls back strictly on a temp copy of the test file (never modifying repo sources) and
 * records the exact compat_shim disclosure in the report.
 */
function compilePackageTest(toolEnv, pkgDir, testFile, buildDir, idx, timeoutMs) {
  const libDir = path.join(pkgDir, 'lib');
  const binPath = path.join(buildDir, `test_${idx}_o2`);
  const libDirs = [libDir, toolEnv.stdlib];

  const first = compileNative(toolEnv, {
    srcPath: testFile,
    libDirs,
    binPath,
    cwd: pkgDir,
    timeoutMs,
  });
  if (first.ok) {
    return { ...first, binPath, compatShim: null };
  }

  const combinedErr = `${first.stderr}\n${first.stdout}`;
  const rawSrc = fs.readFileSync(testFile, 'utf8');
  if (
    /Arity mismatch:\s*eq expects 3 arguments,\s*got 2/.test(combinedErr)
    && /\(def-\s+eq\s+/.test(rawSrc)
  ) {
    const stagedSrc = path.join(buildDir, `compat_${idx}_${path.basename(testFile)}`);
    const patched = rawSrc
      .replace(/\(def-\s+eq(\s+)/g, '(def- __pg_eq$1')
      .replace(/\(eq(\s+)/g, '(__pg_eq$1');
    fs.writeFileSync(stagedSrc, patched, 'utf8');
    const retry = compileNative(toolEnv, {
      srcPath: stagedSrc,
      libDirs,
      binPath,
      cwd: pkgDir,
      timeoutMs,
    });
    if (retry.ok) {
      return {
        ...retry,
        binPath,
        compatShim: 'staged-test-eq-rename-for-alien-v0.1.2',
      };
    }
    return { ...retry, binPath, compatShim: 'staged-test-eq-rename-failed' };
  }

  return { ...first, binPath, compatShim: null };
}

/**
 * Pure-Alien CLI driver wrapping `perfguard` (zero stdlib imports) so every budget and
 * 3-size scaling verdict is adjudicated directly by compiled native `perfguard`.
 */
const PERFGUARD_CLI_SRC = `;;; Temporary CLI adapter for compiled native perfguard verification.
(import perfguard :as pg)

(def- arg-at ((xs (list str)) (idx i64)) -> str
  (cond
    ((null xs) "")
    ((fx= idx 0) (car xs))
    (t (arg-at (cdr xs) (fx- idx 1)))))

(def- parse-digits ((s str) (i i64) (n i64) (acc i64)) -> i64
  (if (fx>= i n)
    acc
    (let ((b (byte s i)))
      (if (and (fx>= b 48) (fx<= b 57))
        (parse-digits s (fx+ i 1) n (fx+ (fx* acc 10) (fx- b 48)))
        -1))))

(def- parse-i64 ((s str)) -> i64
  (let ((n (len s)))
    (cond
      ((fx= n 0) -1)
      ((fx= (byte s 0) 45)
       (if (fx= n 1) -1 (fx- 0 (parse-digits s 1 n 0))))
      (t (parse-digits s 0 n 0)))))

(def- bjson ((v bool)) -> str (if v "true" "false"))

(def- strip-rt-flags ((xs (list str))) -> (list str)
  (cond
    ((null xs) nil)
    ((and (equal (car xs) "--gc-size") (not (null (cdr xs))))
     (strip-rt-flags (cdr (cdr xs))))
    (t (cons (car xs) (strip-rt-flags (cdr xs))))))

(def xa-cli-main () -> i64 !io
  (let* ((raw (sys-argv))
         (args (strip-rt-flags (if (null raw) nil (cdr raw))))
         (cmd (arg-at args 0)))
    (cond
      ((equal cmd "budget")
       (let* ((exit-c (parse-i64 (arg-at args 1)))
              (peak-b (parse-i64 (arg-at args 2)))
              (comm-b (parse-i64 (arg-at args 3)))
              (req-b (parse-i64 (arg-at args 4)))
              (med-us (parse-i64 (arg-at args 5)))
              (lim-us (parse-i64 (arg-at args 6)))
              (eff (pg/effective-limit-bytes comm-b req-b))
              (loosen (pg/limit-loosened? comm-b req-b))
              (mem-c (if loosen (pg/PG-ERR-BUDGET-LOOSENED) (pg/check-mem-budget exit-c peak-b eff)))
              (lat-c (pg/check-latency-budget exit-c med-us lim-us))
              (code (cond
                      ((not (equal mem-c (pg/PG-OK))) mem-c)
                      ((not (equal lat-c (pg/PG-OK))) lat-c)
                      (t (pg/PG-OK))))
              (ok (equal code (pg/PG-OK))))
         (print (cat "{\\"passed\\":" (bjson ok)
                     ",\\"code\\":\\"" code
                     "\\",\\"mem_code\\":\\"" mem-c
                     "\\",\\"latency_code\\":\\"" lat-c
                     "\\",\\"effective_mem_limit_bytes\\":" (str eff)
                     ",\\"engine\\":\\"alien-perfguard\\"}"))
         0))
      ((equal cmd "full-gate")
       (let* ((exit-c (parse-i64 (arg-at args 1)))
              (peak-b (parse-i64 (arg-at args 2)))
              (comm-b (parse-i64 (arg-at args 3)))
              (req-b (parse-i64 (arg-at args 4)))
              (med-us (parse-i64 (arg-at args 5)))
              (lim-us (parse-i64 (arg-at args 6)))
              (n0 (parse-i64 (arg-at args 7)))
              (n1 (parse-i64 (arg-at args 8)))
              (n2 (parse-i64 (arg-at args 9)))
              (p0 (parse-i64 (arg-at args 10)))
              (p1 (parse-i64 (arg-at args 11)))
              (p2 (parse-i64 (arg-at args 12)))
              (exp-g (arg-at args 13))
              (v (pg/check-full-gate exit-c peak-b comm-b req-b med-us lim-us n0 n1 n2 p0 p1 p2 exp-g)))
         (print (cat "{\\"passed\\":" (bjson (pg/GateVerdict-passed v))
                     ",\\"code\\":\\"" (pg/GateVerdict-code v)
                     "\\",\\"growth\\":\\"" (pg/GateVerdict-growth v)
                     "\\",\\"effective_mem_limit_bytes\\":" (str (pg/GateVerdict-effective-mem-limit v))
                     ",\\"headroom_bytes\\":" (str (pg/GateVerdict-headroom-bytes v))
                     ",\\"headroom_us\\":" (str (pg/GateVerdict-headroom-us v))
                     ",\\"engine\\":\\"alien-perfguard\\"}"))
         0))
      (t
       (progn (print "{\\"error\\":\\"unknown_cmd\\"}") 1)))))
`;

const ARG_HELPERS = `
(def- arg-at ((xs (list str)) (idx i64)) -> str
  (cond
    ((null xs) "")
    ((fx= idx 0) (car xs))
    (t (arg-at (cdr xs) (fx- idx 1)))))

(def- parse-pos ((s str) (i i64) (n i64) (acc i64)) -> i64
  (if (fx>= i n)
    acc
    (let ((b (byte s i)))
      (if (and (fx>= b 48) (fx<= b 57))
        (parse-pos s (fx+ i 1) n (fx+ (fx* acc 10) (fx- b 48)))
        0))))

(def- strip-rt-flags ((xs (list str))) -> (list str)
  (cond
    ((null xs) nil)
    ((and (equal (car xs) "--gc-size") (not (null (cdr xs))))
     (strip-rt-flags (cdr (cdr xs))))
    (t (cons (car xs) (strip-rt-flags (cdr xs))))))

(def- arg-n () -> i64 !io
  (let* ((raw (sys-argv))
         (args (strip-rt-flags (if (null raw) nil (cdr raw))))
         (s (arg-at args 0)))
    (if (fx= (len s) 0) 0 (parse-pos s 0 (len s) 0))))
`;

/**
 * Six representative 3-size rising-input scaling probes compiled natively with `-O2 --strict-types`.
 * Each takes a single positive integer `n` via argv and exercises the real package public API.
 */
const SCALING_PROBES = [
  {
    pkg: 'redact',
    relPath: 'security-governance/redact',
    budgetKey: 'scale:security-governance/redact',
    legacyBudgetKey: 'scale:redact',
    unit: 'records (~160B/rec)',
    defaultSizes: [4000, 12000, 24000],
    defaultExpectedGrowth: 'linear',
    needsStdlib: false,
    src: `;;; 3-size scaling probe for alien-redact
(import redact :as rd)
${ARG_HELPERS}
(def- build-payload ((k i64) (n i64) (sb !strbuf)) -> str
  (if (fx>= k n)
    (strbuf-to-str sb)
    (build-payload
      (fx+ k 1)
      n
      (strbuf-push-str!
        sb
        "2027-01-01 INFO req user=alice@example.org ip=192.0.2.44 key=ghp_1234567890abcdef1234567890abcdef1234 status=200 msg=ok-event-payload-line\\n"))))

(def xa-cli-main () -> i64 !io
  (let* ((n (arg-n))
         (inp (build-payload 0 n (strbuf-new (fx* n 160))))
         (out (rd/redact-telemetry inp)))
    (if (and (fx> n 0) (fx> (len out) 0))
      (progn (print (cat "redact n=" (str n) " in=" (str (len inp)) " out=" (str (len out)))) 0)
      (error "scale:redact invalid output" n))))
`,
  },
  {
    pkg: 'tokenizer',
    relPath: 'ai-inference/tokenizer',
    budgetKey: 'scale:ai-inference/tokenizer',
    legacyBudgetKey: 'scale:tokenizer',
    unit: 'sentences (~64B/sent)',
    defaultSizes: [400, 1000, 1800],
    defaultExpectedGrowth: 'linear',
    needsStdlib: true,
    src: `;;; 3-size scaling probe for alien-tokenizer
(import tokenizer :as tk)
${ARG_HELPERS}
(def- build-text ((k i64) (n i64) (sb !strbuf)) -> str
  (if (fx>= k n)
    (strbuf-to-str sb)
    (build-text
      (fx+ k 1)
      n
      (strbuf-push-str!
        sb
        "The quick brown fox jumps over 13 lazy dogs with pure Alien BPE. "))))

(def xa-cli-main () -> i64 (!io !fs-ro)
  (let* ((n (arg-n))
         (tok (tk/tokenizer-from-json (read-file "vectors/gpt2.json")))
         (text (build-text 0 n (strbuf-new (fx* n 72))))
         (ids (tk/tokenizer-encode tok text))
         (back (tk/tokenizer-decode tok ids)))
    (if (and (fx> n 0) (equal back text))
      (progn (print (cat "tokenizer n=" (str n) " tokens=" (str (len ids)))) 0)
      (error "scale:tokenizer round-trip mismatch" n))))
`,
  },
  {
    pkg: 'safetensors',
    relPath: 'ai-inference/safetensors',
    budgetKey: 'scale:ai-inference/safetensors',
    legacyBudgetKey: 'scale:safetensors',
    unit: 'f32 elements (4B/elem)',
    defaultSizes: [65536, 196608, 393216],
    defaultExpectedGrowth: 'linear',
    needsStdlib: false,
    src: `;;; 3-size scaling probe for alien-safetensors
(import safetensors :as st)
${ARG_HELPERS}
(def- fill-f32 ((v !f32-vec) (i i64) (n i64)) -> f32-vec
  (if (fx>= i n)
    v
    (fill-f32 (f32-vec-set v i (f64 (fxmod i 127))) (fx+ i 1) n)))

(def xa-cli-main () -> i64 !io
  (let* ((n (arg-n))
         (v (fill-f32 (f32-vec-make n 0.0) 0 n))
         (raw (st/encode-f32 "weights" (list n) v))
         (hlen (st/header-size raw (len raw)))
         (idx (st/parse-index (sub raw 8 (fx+ 8 hlen)) (len raw)))
         (pos (st/find-entry idx "weights"))
         (ent (at idx pos))
         (dec (st/decode-f32 raw "F32" (st/Entry-begin ent) n)))
    (if (and (fx> n 0) (fx= (len dec) n))
      (progn (print (cat "safetensors n=" (str n) " bytes=" (str (len raw)))) 0)
      (error "scale:safetensors round-trip mismatch" n))))
`,
  },
  {
    pkg: 'weightedaxes',
    relPath: 'security-governance/weightedaxes',
    budgetKey: 'scale:security-governance/weightedaxes',
    legacyBudgetKey: 'scale:weightedaxes',
    unit: '30-axis scorecard evals',
    defaultSizes: [5000, 20000, 80000],
    defaultExpectedGrowth: 'flat',
    needsStdlib: false,
    src: `;;; 3-size scaling probe for alien-weightedaxes (O(1) constant-memory streaming eval)
(import weightedaxes :as wa)
${ARG_HELPERS}
(def- eval-loop ((i i64) (n i64) (scores (vec i64)) (aw (vec i64)) (acc i64)) -> i64
  (if (fx>= i n)
    acc
    (let* ((sc (wa/weighted-score-bps scores aw))
           (l1 (wa/level-score-bps scores aw 0))
           (ice (wa/ice-score-x100 5 4 (fx+ 1 (fxmod i 5)))))
      (eval-loop (fx+ i 1) n scores aw (fx+ acc (fx+ sc (fx+ l1 ice)))))))

(def xa-cli-main () -> i64 !io
  (let* ((n (arg-n))
         (aw (wa/default-axis-weights))
         (scores (vec 95 92 90 88 85 84
                      94 91 89 87 86 85
                      90 88 86 84 82 80
                      78 76 75 74 72 70
                      65 60 55 50 48 45))
         (chk (eval-loop 0 n scores aw 0)))
    (if (and (fx> n 0) (fx> chk 0))
      (progn (print (cat "weightedaxes n=" (str n) " chk=" (str chk))) 0)
      (error "scale:weightedaxes invalid checksum" n))))
`,
  },
  {
    pkg: 'cropdiff',
    relPath: 'graphics-media/cropdiff',
    budgetKey: 'scale:graphics-media/cropdiff',
    legacyBudgetKey: 'scale:cropdiff',
    unit: 'RGBA pixels (side^2)',
    defaultSizes: [262144, 589824, 1048576],
    defaultExpectedGrowth: 'linear',
    needsStdlib: false,
    src: `;;; 3-size scaling probe for alien-cropdiff (n = side*side pixels; side in {512, 768, 1024})
(import cropdiff :as cd)
${ARG_HELPERS}
(def- isqrt-side ((n i64) (lo i64) (hi i64) (ans i64)) -> i64
  (if (fx> lo hi)
    ans
    (let* ((mid (fx/ (fx+ lo hi) 2))
           (sq (fx* mid mid)))
      (if (fx<= sq n)
        (isqrt-side n (fx+ mid 1) hi mid)
        (isqrt-side n lo (fx- mid 1) ans)))))

(def- fill-rgba ((k i64) (pixels i64) (salt i64) (sb !strbuf)) -> str
  (if (fx>= k pixels)
    (strbuf-to-str sb)
    (let* ((r (fxand (fx+ (fx* k 13) salt) 255))
           (g (fxand (fx+ (fx* k 29) salt) 255))
           (b (fxand (fx+ (fx* k 47) salt) 255)))
      (fill-rgba
        (fx+ k 1)
        pixels
        salt
        (strbuf-push-byte!
          (strbuf-push-byte!
            (strbuf-push-byte!
              (strbuf-push-byte! sb r)
              g)
            b)
          255)))))

(def xa-cli-main () -> i64 !io
  (let* ((n (arg-n))
         (side (isqrt-side n 16 2048 16))
         (pixels (fx* side side))
         (before (fill-rgba 0 pixels 7 (strbuf-new (fx* pixels 4))))
         (after (fill-rgba 0 pixels 11 (strbuf-new (fx* pixels 4))))
         (crops (cd/plan-five-crops side side))
         (c0 (car crops))
         (mb (cd/region-metrics before side side (cd/crop-x c0) (cd/crop-y c0) (cd/crop-w c0) (cd/crop-h c0) (cd/crop-id c0)))
         (ma (cd/region-metrics after side side (cd/crop-x c0) (cd/crop-y c0) (cd/crop-w c0) (cd/crop-h c0) (cd/crop-id c0)))
         (mae (cd/region-mae-bps before after side side (cd/crop-x c0) (cd/crop-y c0) (cd/crop-w c0) (cd/crop-h c0)))
         (v (cd/diff-region-verdict mb ma mae t 500)))
    (if (and (fx> n 0) (fx= pixels n))
      (progn (print (cat "cropdiff side=" (str side) " pixels=" (str pixels) " mae=" (str mae) " status=" (cd/verdict-status v))) 0)
      (error "scale:cropdiff invalid pixel count" n))))
`,
  },
  {
    pkg: 'perfguard',
    relPath: 'verification-dx/perfguard',
    budgetKey: 'scale:verification-dx/perfguard',
    legacyBudgetKey: 'scale:perfguard',
    unit: 'gate evaluations',
    defaultSizes: [5000, 25000, 100000],
    defaultExpectedGrowth: 'flat',
    needsStdlib: false,
    src: `;;; 3-size scaling probe for alien-perfguard (O(1) constant-memory classifier & cap verifier)
(import perfguard :as pg)
${ARG_HELPERS}
(def- gate-loop ((i i64) (n i64) (mib i64) (acc i64)) -> i64
  (if (fx>= i n)
    acc
    (let* ((g (pg/classify-growth
                100 200 300
                (fx* 2 mib) (fx* 4 mib) (fx+ (fx* 6 mib) (fxmod i 1024))))
           (g-ok (pg/growth-allowed? g "linear"))
           (m-ok (equal (pg/check-mem-budget 0 (fx+ (fx* 2 mib) (fxmod i 1024)) (fx* 8 mib)) "ok"))
           (l-ok (equal (pg/check-latency-budget 0 (fx+ 500 (fxmod i 250)) 5000) "ok"))
           (ok (if (and g-ok (and m-ok l-ok)) 1 0)))
      (gate-loop (fx+ i 1) n mib (fx+ acc ok)))))

(def xa-cli-main () -> i64 !io
  (let* ((n (arg-n))
         (mib (pg/PG-MIB))
         (passed (gate-loop 0 n mib 0))
         (v (pg/check-full-gate 0 (fx* 2 mib) (fx* 8 mib) 0 500 5000 100 200 300 (fx* 2 mib) (fx* 4 mib) (fx* 6 mib) "linear")))
    (if (and (fx> n 0) (fx= passed n) (pg/GateVerdict-passed v))
      (progn (print (cat "perfguard n=" (str n) " passed=" (str passed))) 0)
      (error "scale:perfguard mismatch" n))))
`,
  },
];

function invokePerfguardCli(pgBin, args, env, timeoutMs) {
  const res = spawnSync(pgBin, args, {
    env,
    encoding: 'utf8',
    timeout: timeoutMs,
  });
  if (res.status !== 0) {
    throw new Error(`perfguard CLI exited ${res.status}: ${(res.stderr || res.stdout || '').trim()}`);
  }
  return JSON.parse(res.stdout.trim());
}

function loadBudgets(budgetsPath) {
  if (!fs.existsSync(budgetsPath)) {
    return null;
  }
  return JSON.parse(fs.readFileSync(budgetsPath, 'utf8'));
}

function mibToBytesInt(mib) {
  if (typeof mib !== 'number' || !Number.isFinite(mib) || mib <= 0) return 0;
  return Math.round(mib * MIB);
}

function msToUsInt(ms) {
  if (typeof ms !== 'number' || !Number.isFinite(ms) || ms <= 0) return 0;
  return Math.round(ms * 1000);
}

function formatMarkdown(report) {
  const lines = [];
  lines.push('# Performance Speed, OS Peak RSS & Memory-Scaling Report');
  lines.push('');
  lines.push(`- **Platform:** \`${report.environment.platform}/${report.environment.arch}\``);
  lines.push(`- **Alien Toolchain:** \`${report.environment.alien_version}\` (native \`-O2 --strict-types\`)`);
  lines.push(`- **RSS Telemetry:** \`${report.environment.rss_tool}\``);
  lines.push(`- **Runs per binary/size:** \`${report.config.runs}\``);
  lines.push(`- **Constrained GC:** \`--gc-size ${report.config.gc_size}\``);
  lines.push(`- **Budget File:** \`ade-budgets.json\` (verified by compiled native \`alien-perfguard\`)`);
  lines.push(`- **Overall Gate Verdict:** **${report.summary.passed ? 'PASS' : 'FAIL'}** (${report.summary.packages_passed}/${report.summary.packages_total} packages, ${report.summary.gc64k_passed}/${report.summary.gc64k_total} GC-64K, ${report.summary.scaling_passed}/${report.summary.scaling_total} scaling probes)`);
  lines.push('');
  lines.push('## 1. Per-Package Native `-O2` Speed, OS Peak RSS & Constrained-GC (`--gc-size 65536`)');
  lines.push('');
  lines.push('| Package | Binaries | Compile (ms) | Bin Size (KiB) | Wall Min / Med / P95 (ms) | Peak RSS (MiB) | Foot (MiB) | GC-64K RSS (MiB) | RSS Cap (MiB) | Lat Cap (ms) | Verdict |');
  lines.push('|---|---:|---:|---:|---|---:|---:|---:|---:|---:|---|');
  for (const p of report.packages) {
    const foot = p.peak_footprint_mib !== null ? p.peak_footprint_mib.toFixed(2) : 'n/a';
    const gcCell = p.gc64k.ok
      ? `${p.gc64k.max_rss_mib !== null ? p.gc64k.max_rss_mib.toFixed(2) : '0.00'} (PASS)`
      : 'FAIL';
    const shimNote = p.compat_shims.length > 0 ? '*' : '';
    lines.push(
      `| \`${p.package}\`${shimNote} | ${p.tests.length} | ${p.compile_ms_total.toFixed(1)} | ${round2(p.binary_bytes_total / 1024).toFixed(1)} | ${p.wall_min_ms.toFixed(2)} / **${p.wall_median_ms.toFixed(2)}** / ${p.wall_p95_ms.toFixed(2)} | **${p.max_rss_mib !== null ? p.max_rss_mib.toFixed(2) : 'n/a'}** | ${foot} | ${gcCell} | ${p.budget.limit_mb} | ${p.budget.max_median_ms} | **${p.verdict.passed ? 'PASS' : `FAIL (${p.verdict.code})`}** |`,
    );
  }

  const shimmed = report.packages.filter((p) => p.compat_shims.length > 0);
  if (shimmed.length > 0) {
    lines.push('');
    lines.push(`> *Compat note: ${shimmed.map((p) => `\`${p.package}\``).join(', ')} compiled via staged test-only \`eq\` helper rename under \`${report.environment.alien_version}\` (upstream \`tests/*.aln\` untouched; zero \`lib/\` changes; zero shims needed on Alien v0.1.1 or post-PR #6).*`);
  }

  if (report.scaling.length > 0) {
    lines.push('');
    lines.push('## 2. 3-Size Rising-Input Memory-Scaling Probes (`n0 < n1 < n2`)');
    lines.push('');
    lines.push('Growth classified by compiled native `alien-perfguard` (`flat`: delta <= max(1 MiB, 5% of p0); `linear`: slope2 <= 1.5x slope1; `superlinear`: slope2 > 1.5x slope1, always fails).');
    lines.push('');
    lines.push('| Package | Input Sizes (`n0 / n1 / n2`) | Unit | Peak RSS `p0 / p1 / p2` (MiB) | Median Wall `t0 / t1 / t2` (ms) | Observed | Expected | RSS Cap (MiB) | Verdict |');
    lines.push('|---|---|---|---|---|---|---|---|---|');
    for (const s of report.scaling) {
      const sz = s.sizes.join(' / ');
      const rssStr = s.points.map((pt) => (pt.rss.max_rss_mib !== null ? pt.rss.max_rss_mib.toFixed(2) : 'n/a')).join(' / ');
      const wallStr = s.points.map((pt) => pt.timing.median_ms.toFixed(2)).join(' / ');
      lines.push(
        `| \`${s.package}\` | \`${sz}\` | ${s.unit} | ${rssStr} | ${wallStr} | \`${s.verdict.growth}\` | \`${s.expected_growth}\` | ${s.budget.limit_mb} | **${s.verdict.passed ? 'PASS' : `FAIL (${s.verdict.code})`}** |`,
      );
    }
  }

  if (report.failures.length > 0) {
    lines.push('');
    lines.push('## 3. Gate Failures');
    lines.push('');
    for (const f of report.failures) {
      lines.push(`- **${f.scope}**: \`${f.code}\` — ${f.detail}`);
    }
  }

  lines.push('');
  lines.push('## 4. Reproduce');
  lines.push('');
  lines.push('```bash');
  lines.push('node tools/bench_perf_mem.mjs --check');
  lines.push('node tools/bench_perf_mem.mjs --check --write-reports');
  lines.push('```');
  lines.push('');
  return lines.join('\n');
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  const toolEnv = makeToolEnv();
  const budgets = loadBudgets(opts.budgetsPath);
  if (opts.check && !budgets) {
    console.error(`[FAIL] Missing budget file: ${opts.budgetsPath}`);
    process.exit(1);
  }
  const defaultBudget = (budgets && budgets._default) || {
    limit_mb: 16,
    max_median_ms: 250,
    gc64k_limit_mb: 16,
  };

  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'alien-perf-mem-'));
  try {
    // 1. Compile pure-Alien perfguard verifier CLI once (zero stdlib imports!).
    const pgLibDir = path.join(opts.repo, 'verification-dx', 'perfguard', 'lib');
    if (!fs.existsSync(path.join(pgLibDir, 'perfguard.aln'))) {
      throw new Error('Missing verification-dx/perfguard/lib/perfguard.aln — pure-Alien verifier leaf is required');
    }
    const pgCliSrc = path.join(tmpRoot, 'perfguard_cli.aln');
    const pgCliBin = path.join(tmpRoot, 'perfguard_cli');
    fs.writeFileSync(pgCliSrc, PERFGUARD_CLI_SRC, 'utf8');
    const pgBuild = compileNative(toolEnv, {
      srcPath: pgCliSrc,
      libDirs: [pgLibDir],
      binPath: pgCliBin,
      cwd: tmpRoot,
      timeoutMs: opts.timeoutMs,
    });
    if (!pgBuild.ok) {
      throw new Error(`Failed to compile perfguard CLI: ${pgBuild.stderr || pgBuild.stdout}`);
    }

    // Verify perfguard CLI binary also executes cleanly under --gc-size 65536.
    const pgGcRes = runTimedBinary(
      pgCliBin,
      ['--gc-size', String(opts.gcSize), 'budget', '0', String(2 * MIB), String(8 * MIB), '0', '1000', '5000'],
      { cwd: tmpRoot, env: toolEnv.env, timeoutMs: opts.timeoutMs },
    );
    if (pgGcRes.code !== 0) {
      throw new Error(`perfguard CLI failed under --gc-size ${opts.gcSize}: ${pgGcRes.stderr}`);
    }

    const pkgs = discoverPackages(opts.repo, opts.pkgs);
    const failures = [];
    const pkgReports = [];
    let gc64kPassed = 0;
    let gc64kTotal = 0;

    // 2. Benchmark every discovered package natively (-O2 --strict-types) + Dual-GC (--gc-size 65536).
    for (const item of pkgs) {
      const pkg = item.relPath;
      const pkgDir = path.join(opts.repo, item.relPath);
      const testFiles = discoverTestFiles(pkgDir);
      const pkgBuildDir = path.join(tmpRoot, `pkg_${item.group}_${item.pkg}`);
      fs.mkdirSync(pkgBuildDir, { recursive: true });

      const pkgBudget = (budgets && (budgets[item.relPath] || budgets[item.pkg])) || defaultBudget;
      const limitMb = pkgBudget.limit_mb ?? defaultBudget.limit_mb;
      const maxMedianMs = pkgBudget.max_median_ms ?? defaultBudget.max_median_ms;
      const gc64kLimitMb = pkgBudget.gc64k_limit_mb ?? limitMb;

      const testReports = [];
      let compileMsTotal = 0;
      let binaryBytesTotal = 0;
      let wallMinTotal = 0;
      let wallMedTotal = 0;
      let wallP95Total = 0;
      let maxRssBytes = 0;
      let peakFootBytes = null;
      let gcAllOk = true;
      let gcMaxRssBytes = 0;
      let gcPeakFootBytes = null;
      let gcTotalWallMs = 0;
      let anyExitCode = 0;
      const compatShims = [];

      for (let i = 0; i < testFiles.length; i++) {
        const tf = testFiles[i];
        const relTest = path.relative(pkgDir, tf).replace(/\\/g, '/');
        const built = compilePackageTest(toolEnv, pkgDir, tf, pkgBuildDir, i, opts.timeoutMs);
        compileMsTotal += built.compileMs;
        binaryBytesTotal += built.binaryBytes;
        if (built.compatShim) compatShims.push({ test: relTest, shim: built.compatShim });

        if (!built.ok) {
          anyExitCode = 1;
          gcAllOk = false;
          gc64kTotal += 1;
          testReports.push({
            test: relTest,
            build_ok: false,
            compile_ms: built.compileMs,
            binary_bytes: 0,
            compat_shim: built.compatShim,
            error: (built.stderr || built.stdout).slice(0, 300),
          });
          continue;
        }

        const meas = measureBinaryRuns(built.binPath, [], {
          runs: opts.runs,
          cwd: pkgDir,
          env: toolEnv.env,
          timeoutMs: opts.timeoutMs,
        });
        if (meas.exitCode !== 0 && anyExitCode === 0) anyExitCode = meas.exitCode;
        wallMinTotal += meas.timing.min_ms;
        wallMedTotal += meas.timing.median_ms;
        wallP95Total += meas.timing.p95_ms;
        if (meas.rss.max_rss_bytes > maxRssBytes) maxRssBytes = meas.rss.max_rss_bytes;
        if (meas.rss.peak_footprint_bytes !== null) {
          peakFootBytes = peakFootBytes === null
            ? meas.rss.peak_footprint_bytes
            : Math.max(peakFootBytes, meas.rss.peak_footprint_bytes);
        }

        // Constrained GC (--gc-size 65536) check
        gc64kTotal += 1;
        const gcRun = runTimedBinary(built.binPath, ['--gc-size', String(opts.gcSize)], {
          cwd: pkgDir,
          env: toolEnv.env,
          timeoutMs: opts.timeoutMs,
        });
        const gcOk = gcRun.code === 0 && gcRun.maxRssBytes > 0;
        if (gcOk) {
          gc64kPassed += 1;
        } else {
          gcAllOk = false;
        }
        if (gcRun.maxRssBytes > gcMaxRssBytes) gcMaxRssBytes = gcRun.maxRssBytes;
        if (gcRun.peakFootprintBytes !== null) {
          gcPeakFootBytes = gcPeakFootBytes === null
            ? gcRun.peakFootprintBytes
            : Math.max(gcPeakFootBytes, gcRun.peakFootprintBytes);
        }
        gcTotalWallMs += gcRun.wallMs;

        testReports.push({
          test: relTest,
          build_ok: true,
          compile_ms: built.compileMs,
          binary_bytes: built.binaryBytes,
          compat_shim: built.compatShim,
          exit_code: meas.exitCode,
          timing: meas.timing,
          rss: meas.rss,
          gc64k: {
            ok: gcOk,
            exit_code: gcRun.code,
            wall_ms: gcRun.wallMs,
            max_rss_bytes: gcRun.maxRssBytes,
            max_rss_mib: bytesToMiB(gcRun.maxRssBytes),
            peak_footprint_bytes: gcRun.peakFootprintBytes,
            peak_footprint_mib: bytesToMiB(gcRun.peakFootprintBytes),
          },
          error: meas.error || (gcOk ? null : (gcRun.stderr || gcRun.stdout).trim().slice(0, 200)),
        });
      }

      if (testFiles.length === 0) {
        anyExitCode = 1;
        gcAllOk = false;
      }

      const commBytes = mibToBytesInt(limitMb);
      const reqBytes = opts.limitMb !== null ? mibToBytesInt(opts.limitMb) : 0;
      const medUs = Math.max(1, Math.round(wallMedTotal * 1000));
      const limUs = msToUsInt(maxMedianMs);

      const pgVerdict = invokePerfguardCli(
        pgCliBin,
        [
          'budget',
          String(anyExitCode),
          String(maxRssBytes),
          String(commBytes),
          String(reqBytes),
          String(medUs),
          String(limUs),
        ],
        toolEnv.env,
        opts.timeoutMs,
      );

      // Also verify GC-64K ceiling through compiled native perfguard.
      const gcLimitBytes = mibToBytesInt(gc64kLimitMb);
      const pgGcVerdict = invokePerfguardCli(
        pgCliBin,
        [
          'budget',
          String(gcAllOk ? 0 : 1),
          String(gcMaxRssBytes),
          String(gcLimitBytes),
          String(reqBytes),
          '1',
          '1000000',
        ],
        toolEnv.env,
        opts.timeoutMs,
      );

      const pkgPassed = Boolean(pgVerdict.passed && pgGcVerdict.passed && gcAllOk);
      const finalCode = !pgVerdict.passed
        ? pgVerdict.code
        : (!gcAllOk ? 'gc64k-failed' : (!pgGcVerdict.passed ? `gc64k-${pgGcVerdict.code}` : 'ok'));

      if (!pkgPassed) {
        failures.push({
          scope: `package:${pkg}`,
          code: finalCode,
          detail: `rss=${bytesToMiB(maxRssBytes)}MiB (cap ${limitMb}MiB), med=${round3(wallMedTotal)}ms (cap ${maxMedianMs}ms), gc64k_ok=${gcAllOk}, gc64k_rss=${bytesToMiB(gcMaxRssBytes)}MiB (cap ${gc64kLimitMb}MiB)`,
        });
      }

      pkgReports.push({
        package: item.relPath,
        folder: item.pkg,
        infra_group: item.group,
        compile_ms_total: round3(compileMsTotal),
        binary_bytes_total: binaryBytesTotal,
        wall_min_ms: round3(wallMinTotal),
        wall_median_ms: round3(wallMedTotal),
        wall_p95_ms: round3(wallP95Total),
        max_rss_bytes: maxRssBytes,
        max_rss_mib: bytesToMiB(maxRssBytes),
        peak_footprint_bytes: peakFootBytes,
        peak_footprint_mib: bytesToMiB(peakFootBytes),
        compat_shims: compatShims,
        gc64k: {
          gc_size: opts.gcSize,
          ok: gcAllOk,
          wall_ms_total: round3(gcTotalWallMs),
          max_rss_bytes: gcMaxRssBytes,
          max_rss_mib: bytesToMiB(gcMaxRssBytes),
          peak_footprint_bytes: gcPeakFootBytes,
          peak_footprint_mib: bytesToMiB(gcPeakFootBytes),
          perfguard_verdict: pgGcVerdict,
        },
        budget: {
          limit_mb: limitMb,
          max_median_ms: maxMedianMs,
          gc64k_limit_mb: gc64kLimitMb,
        },
        verdict: {
          passed: pkgPassed,
          code: finalCode,
          perfguard: pgVerdict,
        },
        tests: testReports,
      });
    }

    // 3. 3-Size Rising-Input Memory-Scaling Probes (`n0 < n1 < n2`).
    const scalingReports = [];
    if (!opts.skipScaling) {
      const selectedProbes = opts.pkgs.length > 0
        ? SCALING_PROBES.filter((p) => opts.pkgs.includes(p.pkg) || opts.pkgs.includes(p.relPath))
        : SCALING_PROBES;

      for (const probe of selectedProbes) {
        const pkgDir = path.join(opts.repo, probe.relPath);
        if (!fs.existsSync(path.join(pkgDir, 'alien.sexp'))) continue;

        const scaleBudget = (budgets && (budgets[probe.budgetKey] || budgets[probe.legacyBudgetKey])) || {
          limit_mb: defaultBudget.limit_mb,
          max_median_ms: 1500,
          growth: probe.defaultExpectedGrowth,
          sizes: probe.defaultSizes,
        };
        const sizes = Array.isArray(scaleBudget.sizes) && scaleBudget.sizes.length === 3
          ? scaleBudget.sizes
          : probe.defaultSizes;
        const expectedGrowth = scaleBudget.growth || probe.defaultExpectedGrowth;
        const limitMb = scaleBudget.limit_mb ?? defaultBudget.limit_mb;
        const maxMedianMs = scaleBudget.max_median_ms ?? 1500;

        const scaleDir = path.join(tmpRoot, `scale_${probe.pkg}`);
        fs.mkdirSync(scaleDir, { recursive: true });
        const srcPath = path.join(scaleDir, `scale_${probe.pkg}.aln`);
        const binPath = path.join(scaleDir, `scale_${probe.pkg}_o2`);
        fs.writeFileSync(srcPath, probe.src, 'utf8');

        const libDirs = [path.join(pkgDir, 'lib')];
        if (probe.needsStdlib) libDirs.push(toolEnv.stdlib);

        const built = compileNative(toolEnv, {
          srcPath,
          libDirs,
          binPath,
          cwd: pkgDir,
          timeoutMs: opts.timeoutMs,
        });

        let points = [];
        let maxRssBytes = 0;
        let maxMedMs = 0;
        let exitCode = built.ok ? 0 : 1;

        if (built.ok) {
          for (const sz of sizes) {
            const meas = measureBinaryRuns(binPath, [String(sz)], {
              runs: opts.runs,
              cwd: pkgDir,
              env: toolEnv.env,
              timeoutMs: opts.timeoutMs,
            });
            if (meas.exitCode !== 0 && exitCode === 0) exitCode = meas.exitCode;
            if (meas.rss.max_rss_bytes > maxRssBytes) maxRssBytes = meas.rss.max_rss_bytes;
            if (meas.timing.median_ms > maxMedMs) maxMedMs = meas.timing.median_ms;
            points.push({
              n: sz,
              exit_code: meas.exitCode,
              timing: meas.timing,
              rss: meas.rss,
              stdout: meas.stdout,
              error: meas.error,
            });
          }
        } else {
          for (const sz of sizes) {
            points.push({
              n: sz,
              exit_code: 1,
              timing: { samples_ms: [], min_ms: 0, median_ms: 0, p95_ms: 0, max_ms: 0, median_us: 0 },
              rss: { tool: 'compile-failed', samples_bytes: [], max_rss_bytes: 0, median_rss_bytes: 0, max_rss_mib: null, peak_footprint_bytes: null, peak_footprint_mib: null },
              stdout: '',
              error: (built.stderr || built.stdout).slice(0, 300),
            });
          }
        }

        const p0 = points[0]?.rss.max_rss_bytes || 0;
        const p1 = points[1]?.rss.max_rss_bytes || 0;
        const p2 = points[2]?.rss.max_rss_bytes || 0;
        const commBytes = mibToBytesInt(limitMb);
        const reqBytes = opts.limitMb !== null ? mibToBytesInt(opts.limitMb) : 0;
        const medUs = Math.max(1, Math.round(maxMedMs * 1000));
        const limUs = msToUsInt(maxMedianMs);

        const pgFull = invokePerfguardCli(
          pgCliBin,
          [
            'full-gate',
            String(exitCode),
            String(maxRssBytes),
            String(commBytes),
            String(reqBytes),
            String(medUs),
            String(limUs),
            String(sizes[0]),
            String(sizes[1]),
            String(sizes[2]),
            String(p0),
            String(p1),
            String(p2),
            expectedGrowth,
          ],
          toolEnv.env,
          opts.timeoutMs,
        );

        if (!pgFull.passed) {
          failures.push({
            scope: `scaling:${probe.pkg}`,
            code: pgFull.code,
            detail: `sizes=[${sizes.join(',')}] rss=[${bytesToMiB(p0)},${bytesToMiB(p1)},${bytesToMiB(p2)}]MiB observed=${pgFull.growth} expected=${expectedGrowth} cap=${limitMb}MiB med_n2=${round3(maxMedMs)}ms (cap ${maxMedianMs}ms)`,
          });
        }

        scalingReports.push({
          package: probe.relPath,
          folder: probe.pkg,
          budget_key: probe.budgetKey,
          unit: probe.unit,
          sizes,
          expected_growth: expectedGrowth,
          build_ok: built.ok,
          compile_ms: built.compileMs,
          binary_bytes: built.binaryBytes,
          points,
          budget: {
            limit_mb: limitMb,
            max_median_ms: maxMedianMs,
          },
          verdict: pgFull,
        });
      }
    }

    const packagesPassed = pkgReports.filter((p) => p.verdict.passed).length;
    const scalingPassed = scalingReports.filter((s) => s.verdict.passed).length;
    const overallPassed = failures.length === 0;

    const report = {
      schema: 'alien-libs.perf-mem-report.v1',
      environment: {
        platform: process.platform,
        arch: process.arch,
        node_version: process.version,
        alien_version: toolEnv.alienVersion,
        rss_tool: process.platform === 'darwin' ? '/usr/bin/time -l' : '/usr/bin/time -v',
      },
      config: {
        runs: opts.runs,
        gc_size: opts.gcSize,
        check_mode: opts.check,
        limit_mb_override: opts.limitMb,
      },
      perfguard_verifier: {
        compile_ms: pgBuild.compileMs,
        binary_bytes: pgBuild.binaryBytes,
        gc64k_ok: pgGcRes.code === 0,
        gc64k_rss_mib: bytesToMiB(pgGcRes.maxRssBytes),
      },
      summary: {
        passed: overallPassed,
        packages_total: pkgReports.length,
        packages_passed: packagesPassed,
        gc64k_total: gc64kTotal,
        gc64k_passed: gc64kPassed,
        scaling_total: scalingReports.length,
        scaling_passed: scalingPassed,
        failure_count: failures.length,
      },
      packages: pkgReports,
      scaling: scalingReports,
      failures,
    };

    const md = formatMarkdown(report);
    if (opts.writeReports) {
      fs.mkdirSync(path.dirname(opts.jsonOut), { recursive: true });
      fs.mkdirSync(path.dirname(opts.mdOut), { recursive: true });
      fs.writeFileSync(opts.jsonOut, `${JSON.stringify(report, null, 2)}\n`, 'utf8');
      fs.writeFileSync(opts.mdOut, md, 'utf8');
    }

    console.log(md);
    if (opts.writeReports) {
      console.log(`Wrote JSON: ${path.relative(opts.repo, opts.jsonOut)}`);
      console.log(`Wrote Markdown: ${path.relative(opts.repo, opts.mdOut)}`);
    }

    if (opts.check && !overallPassed) {
      console.error(`\n[PERF-MEM GATE FAILED] ${failures.length} failure(s):`);
      for (const f of failures) {
        console.error(`  - ${f.scope}: ${f.code} (${f.detail})`);
      }
      process.exit(1);
    }
  } finally {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  }
}

main();
