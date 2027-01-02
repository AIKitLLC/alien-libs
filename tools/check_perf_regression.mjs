#!/usr/bin/env node
/**
 * tools/check_perf_regression.mjs
 *
 * Zero-dependency O(n^2) Time-Complexity, Hot-Path DoS Probe, and Paired Base-vs-Head
 * Performance & OS Peak RSS Regression Gate for AIKitLLC/alien-libs.
 * Supports both Option B (`<group>/<pkg>/alien.sexp`) and legacy (`<pkg>/alien.sexp`) layouts.
 */

import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEFAULT_REPO = path.resolve(__dirname, '..');

const MIB = 1048576;
const PKG_NAME_RE = /^[a-z][a-z0-9_-]{0,31}$/;
const SKIP_TOP_DIRS = new Set([
  '.git',
  '.github',
  'ade',
  'benchmarks',
  'build',
  'cabi',
  'node_modules',
  'registry',
  'tools',
  'vitals',
]);

function parseArgs(argv) {
  const opts = {
    repo: DEFAULT_REPO,
    base: process.env.GITHUB_EVENT_NAME === 'pull_request' ? (process.env.BASE_SHA || '') : '',
    head: process.env.GITHUB_EVENT_NAME === 'pull_request' ? (process.env.HEAD_SHA || 'HEAD') : 'HEAD',
    skipPaired: false,
    onlyPaired: false,
    json: false,
    timeoutMs: 120000,
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const next = () => {
      if (i + 1 >= argv.length) throw new Error(`Missing value for ${a}`);
      return argv[++i];
    };
    if (a === '--repo') opts.repo = path.resolve(next());
    else if (a === '--base') opts.base = next().trim();
    else if (a === '--head') opts.head = next().trim();
    else if (a === '--skip-paired') opts.skipPaired = true;
    else if (a === '--only-paired') opts.onlyPaired = true;
    else if (a === '--timeout-ms') opts.timeoutMs = Number.parseInt(next(), 10);
    else if (a === '--json') opts.json = true;
    else if (a === '--help' || a === '-h') {
      console.log(`Usage: node tools/check_perf_regression.mjs [options]
  --repo <dir>         Repository root (default: repo containing this script)
  --base <ref>         Base git ref for paired regression check (auto-set from BASE_SHA on PR)
  --head <ref>         Head git ref (default: HEAD or HEAD_SHA on PR)
  --skip-paired        Skip Check B paired base-vs-head worktree comparison
  --only-paired        Run only Check B paired comparison
  --timeout-ms <ms>    Per-command timeout in ms (default: 120000)
  --json               Emit structured JSON report`);
      process.exit(0);
    } else {
      throw new Error(`Unknown argument: ${a}`);
    }
  }
  return opts;
}

function round3(n) {
  return Math.round(n * 1000) / 1000;
}

function discoverDiskPackages(repo) {
  const map = new Map();
  for (const ent of fs.readdirSync(repo, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    if (!ent.isDirectory() || ent.name.startsWith('.') || SKIP_TOP_DIRS.has(ent.name)) continue;
    const topDir = path.join(repo, ent.name);
    if (PKG_NAME_RE.test(ent.name) && fs.existsSync(path.join(topDir, 'alien.sexp'))) {
      map.set(ent.name, ent.name);
      continue;
    }
    for (const sub of fs.readdirSync(topDir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      if (!sub.isDirectory() || !PKG_NAME_RE.test(sub.name)) continue;
      if (fs.existsSync(path.join(topDir, sub.name, 'alien.sexp'))) {
        map.set(sub.name, `${ent.name}/${sub.name}`);
      }
    }
  }
  return map;
}

function makeToolEnv() {
  const home = os.homedir();
  const alienBinDir = path.join(home, '.alien', 'bin');
  const stdlib = process.env.STDLIB || path.join(home, '.alien', 'lib');
  const env = {
    ...process.env,
    PATH: `${alienBinDir}:${process.env.PATH || '/usr/bin:/bin'}`,
    STDLIB: stdlib,
  };
  const alienExe = fs.existsSync(path.join(alienBinDir, 'alien')) ? path.join(alienBinDir, 'alien') : 'alien';
  const verRes = spawnSync(alienExe, ['--version'], { env, encoding: 'utf8', timeout: 10000 });
  return { env, stdlib, alienExe, alienVersion: verRes.status === 0 ? (verRes.stdout || '').trim() : 'unknown' };
}

function compileNative(toolEnv, { srcPath, libDirs, binPath, cwd, strictTypes = true, timeoutMs = 120000 }) {
  const args = ['-O2'];
  if (strictTypes) args.push('--strict-types');
  for (const ld of libDirs) args.push('--lib-dir', ld);
  args.push('--file', srcPath, '--bin', binPath);
  const res = spawnSync(toolEnv.alienExe, args, {
    cwd,
    env: toolEnv.env,
    encoding: 'utf8',
    timeout: timeoutMs,
    maxBuffer: 16 * 1024 * 1024,
  });
  return {
    ok: res.status === 0 && fs.existsSync(binPath),
    stderr: (res.stderr || '').trim(),
    stdout: (res.stdout || '').trim(),
  };
}

function parseTimeRssBytes(stderr, platform) {
  if (platform === 'darwin') {
    const m = /^\s*(\d+)\s+maximum resident set size\b/m.exec(stderr);
    return m ? Number.parseInt(m[1], 10) : 0;
  }
  if (platform === 'linux') {
    const m = /Maximum resident set size \(kbytes\):\s*(\d+)/.exec(stderr);
    return m ? Number.parseInt(m[1], 10) * 1024 : 0;
  }
  return 0;
}

function runDirect(binPath, args, { cwd, env, timeoutMs }) {
  const t0 = process.hrtime.bigint();
  const res = spawnSync(binPath, args, { cwd, env, encoding: 'utf8', timeout: timeoutMs, maxBuffer: 16 * 1024 * 1024 });
  const wallMs = Number(process.hrtime.bigint() - t0) / 1e6;
  return { code: res.status === null ? -1 : res.status, wallMs, stdout: (res.stdout || '').trim(), stderr: (res.stderr || '').trim() };
}

function runWithRss(binPath, args, { cwd, env, timeoutMs }) {
  if (!fs.existsSync('/usr/bin/time')) return { code: -1, maxRssBytes: 0, stderr: '/usr/bin/time not found' };
  const flag = process.platform === 'darwin' ? '-l' : '-v';
  const res = spawnSync('/usr/bin/time', [flag, binPath, ...args], {
    cwd,
    env,
    encoding: 'utf8',
    timeout: timeoutMs,
    maxBuffer: 16 * 1024 * 1024,
  });
  return {
    code: res.status === null ? -1 : res.status,
    maxRssBytes: parseTimeRssBytes(res.stderr || '', process.platform),
    stderr: (res.stderr || '').trim(),
  };
}

// ---- Check A: O(n^2) Time-Complexity & Hot-Path DoS Probes ----

function generateTokenizerFixtureJson() {
  const alphabet = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRS';
  const vocab = {};
  let nextId = 0;
  for (let i = 0; i < alphabet.length; i++) vocab[alphabet[i]] = nextId++;
  const merges = [];
  const total = alphabet.length * alphabet.length;
  for (let k = 0; k < total; k++) {
    const idx = (k * 733 + 17) % total;
    const a = alphabet[Math.floor(idx / alphabet.length)];
    const b = alphabet[idx % alphabet.length];
    vocab[a + b] = nextId++;
    merges.push(`${a} ${b}`);
  }
  return JSON.stringify({
    version: '1.0',
    truncation: null,
    padding: null,
    added_tokens: [],
    normalizer: null,
    pre_tokenizer: null,
    post_processor: null,
    decoder: null,
    model: { type: 'BPE', vocab, merges },
  });
}

function generateNonPeriodicText(len) {
  const alphabet = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRS';
  const chars = new Array(len);
  let x = 0x1234567;
  for (let i = 0; i < len; i++) {
    x = (Math.imul(x, 1103515245) + 12345) & 0x7fffffff;
    chars[i] = alphabet[x % alphabet.length];
  }
  return chars.join('');
}

function runTokenizerProbe(repo, diskPackages, toolEnv, tmpDir, timeoutMs) {
  const pkgRel = diskPackages.get('tokenizer');
  if (!pkgRel) return { name: 'tokenizer', ok: true, skipped: true, reason: 'tokenizer package absent' };
  const pkgDir = path.join(repo, pkgRel);
  if (!fs.existsSync(path.join(pkgDir, 'lib', 'tokenizer.aln'))) {
    return { name: 'tokenizer', ok: true, skipped: true, reason: 'tokenizer.aln absent' };
  }
  const jsonPath = path.join(tmpDir, 'tok_2025.json');
  const txt1000Path = path.join(tmpDir, 'tok_1000.txt');
  const txt2500Path = path.join(tmpDir, 'tok_2500.txt');
  const txt5000Path = path.join(tmpDir, 'tok_5000.txt');
  fs.writeFileSync(jsonPath, generateTokenizerFixtureJson(), 'utf8');
  fs.writeFileSync(txt1000Path, generateNonPeriodicText(1000), 'utf8');
  fs.writeFileSync(txt2500Path, generateNonPeriodicText(2500), 'utf8');
  fs.writeFileSync(txt5000Path, generateNonPeriodicText(5000), 'utf8');

  const probeSrc = `;;; Native -O2 single-piece BPE O(L^2) scaling probe (L = 1000 / 2500 / 5000, 2,025 merge rules)
(import tokenizer :as tk)

(def- min-i64 ((a i64) (b i64)) -> i64 (if (fx< a b) a b))

(def- time-encode ((tok tk/Tokenizer) (s str) (reps i64) (best i64) (chk i64)) -> (pair i64 i64) !io
  (if (fx<= reps 0)
    (cons best chk)
    (let* ((t0 (sys-time-ns))
           (ids (tk/tokenizer-encode tok s))
           (t1 (sys-time-ns))
           (dt (fx- t1 t0))
           (c (len ids)))
      (time-encode tok s (fx- reps 1) (if (fx< best 0) dt (min-i64 best dt)) (fx+ chk c)))))

(def xa-cli-main () -> i64 (!io !fs-ro)
  (let* ((tok (tk/tokenizer-from-json (read-file ${JSON.stringify(jsonPath)})))
         (s1 (read-file ${JSON.stringify(txt1000Path)}))
         (s2 (read-file ${JSON.stringify(txt2500Path)}))
         (s5 (read-file ${JSON.stringify(txt5000Path)}))
         (_w (len (tk/tokenizer-encode tok s5)))
         (r1 (time-encode tok s1 3 -1 0))
         (r2 (time-encode tok s2 3 -1 0))
         (r5 (time-encode tok s5 3 -1 0)))
    (print (cat "{\\"t1000_ns\\":" (str (car r1))
                ",\\"t2500_ns\\":" (str (car r2))
                ",\\"t5000_ns\\":" (str (car r5))
                ",\\"chk\\":" (str (fx+ (cdr r1) (fx+ (cdr r2) (cdr r5)))) "}"))
    0))
`;
  const srcPath = path.join(tmpDir, 'probe_tokenizer.aln');
  const binPath = path.join(tmpDir, 'probe_tokenizer');
  fs.writeFileSync(srcPath, probeSrc, 'utf8');
  const comp = compileNative(toolEnv, { srcPath, libDirs: [path.join(pkgDir, 'lib'), toolEnv.stdlib], binPath, cwd: pkgDir, timeoutMs });
  if (!comp.ok) return { name: 'tokenizer', ok: false, error: `compile failed: ${comp.stderr.slice(0, 300)}` };
  const run = runDirect(binPath, [], { cwd: pkgDir, env: toolEnv.env, timeoutMs });
  if (run.code !== 0) return { name: 'tokenizer', ok: false, error: `run failed (${run.code}): ${run.stderr.slice(0, 300)}` };
  const parsed = JSON.parse(run.stdout.split(/\r?\n/).pop());
  const t1000Ms = parsed.t1000_ns / 1e6;
  const t2500Ms = parsed.t2500_ns / 1e6;
  const t5000Ms = parsed.t5000_ns / 1e6;
  const ratio = t5000Ms / Math.max(t1000Ms, 0.001);
  const reasons = [];
  if (typeof parsed.chk !== 'number' || parsed.chk <= 0) reasons.push(`invalid non-positive checksum chk=${JSON.stringify(parsed.chk)}`);
  if (ratio > 12.0) reasons.push(`t(5000)/t(1000) = ${round3(ratio)}x > 12.0x (O(L^2) DoS regression)`);
  if (t5000Ms > 15.0) reasons.push(`t(5000) = ${round3(t5000Ms)} ms > 15.0 ms ceiling`);
  return { name: 'tokenizer', ok: reasons.length === 0, t1000_ms: round3(t1000Ms), t2500_ms: round3(t2500Ms), t5000_ms: round3(t5000Ms), ratio_5000_1000: round3(ratio), chk: parsed.chk, reasons };
}

function runMembudgetProbe(repo, diskPackages, toolEnv, tmpDir, timeoutMs) {
  const pkgRel = diskPackages.get('membudget');
  if (!pkgRel) return { name: 'membudget', ok: true, skipped: true, reason: 'membudget package absent' };
  const pkgDir = path.join(repo, pkgRel);
  if (!fs.existsSync(path.join(pkgDir, 'lib', 'membudget.aln'))) {
    return { name: 'membudget', ok: true, skipped: true, reason: 'membudget.aln absent' };
  }
  const probeSrc = `;;; Native -O2 membudget hot-path probe (200,000 calls of mb-kv-bytes-per-block)
(import membudget :as mb)

(def- min-i64 ((a i64) (b i64)) -> i64 (if (fx< a b) a b))

(def- hot-loop ((i i64) (n i64) (acc i64)) -> i64
  (if (fx>= i n)
    acc
    (let* ((heads (fx+ 4 (fxand i 7)))
           (hdim (fx+ 64 (fxshl (fxand i 3) 5)))
           (bsize (fx+ 16 (fxand i 15)))
           (kvx (fx+ 200 (fxshl (fxand i 4095) 2)))
           (v (mb/mb-kv-bytes-per-block heads hdim bsize kvx)))
      (hot-loop (fx+ i 1) n (fx+ acc (fxand v 1048575))))))

(def- bench-rounds ((reps i64) (best i64) (chk i64)) -> (pair i64 i64) !io
  (if (fx<= reps 0)
    (cons best chk)
    (let* ((t0 (sys-time-ns))
           (c (hot-loop 0 200000 0))
           (t1 (sys-time-ns))
           (dt (fx- t1 t0)))
      (bench-rounds (fx- reps 1) (if (fx< best 0) dt (min-i64 best dt)) (fx+ chk c)))))

(def xa-cli-main () -> i64 !io
  (let* ((_w (hot-loop 0 10000 0))
         (r (bench-rounds 3 -1 0)))
    (print (cat "{\\"min_ns\\":" (str (car r)) ",\\"chk\\":" (str (cdr r)) "}"))
    0))
`;
  const srcPath = path.join(tmpDir, 'probe_membudget.aln');
  const binPath = path.join(tmpDir, 'probe_membudget');
  fs.writeFileSync(srcPath, probeSrc, 'utf8');
  const comp = compileNative(toolEnv, { srcPath, libDirs: [path.join(pkgDir, 'lib'), toolEnv.stdlib], binPath, cwd: pkgDir, timeoutMs });
  if (!comp.ok) return { name: 'membudget', ok: false, error: `compile failed: ${comp.stderr.slice(0, 300)}` };
  const run = runDirect(binPath, [], { cwd: pkgDir, env: toolEnv.env, timeoutMs });
  if (run.code !== 0) return { name: 'membudget', ok: false, error: `run failed (${run.code}): ${run.stderr.slice(0, 300)}` };
  const parsed = JSON.parse(run.stdout.split(/\r?\n/).pop());
  const minMs = parsed.min_ns / 1e6;
  const reasons = [];
  if (typeof parsed.chk !== 'number' || parsed.chk <= 0) reasons.push(`invalid non-positive checksum chk=${JSON.stringify(parsed.chk)}`);
  if (minMs > 10.0) reasons.push(`200,000 calls took ${round3(minMs)} ms > 10.0 ms ceiling`);
  return { name: 'membudget', ok: reasons.length === 0, min_ms: round3(minMs), calls: 200000, chk: parsed.chk, reasons };
}

function runRedactProbe(repo, diskPackages, toolEnv, tmpDir, timeoutMs) {
  const pkgRel = diskPackages.get('redact');
  if (!pkgRel) return { name: 'redact', ok: true, skipped: true, reason: 'redact package absent' };
  const pkgDir = path.join(repo, pkgRel);
  if (!fs.existsSync(path.join(pkgDir, 'lib', 'redact.aln'))) {
    return { name: 'redact', ok: true, skipped: true, reason: 'redact.aln absent' };
  }
  const probeSrc = `;;; Native -O2 redact hot-path probe (5,000 calls of redact-telemetry)
(import redact :as rd)

(def- min-i64 ((a i64) (b i64)) -> i64 (if (fx< a b) a b))

(def- hot-loop ((i i64) (n i64) (line0 str) (line1 str) (acc i64)) -> i64
  (if (fx>= i n)
    acc
    (let* ((s (if (fx= (fxand i 1) 0) line0 line1))
           (out (rd/redact-telemetry s)))
      (hot-loop (fx+ i 1) n line0 line1 (fx+ acc (len out))))))

(def- bench-rounds ((reps i64) (line0 str) (line1 str) (best i64) (chk i64)) -> (pair i64 i64) !io
  (if (fx<= reps 0)
    (cons best chk)
    (let* ((t0 (sys-time-ns))
           (c (hot-loop 0 5000 line0 line1 0))
           (t1 (sys-time-ns))
           (dt (fx- t1 t0)))
      (bench-rounds (fx- reps 1) line0 line1 (if (fx< best 0) dt (min-i64 best dt)) (fx+ chk c)))))

(def xa-cli-main () -> i64 !io
  (let* ((line0 "INFO request completed cleanly for alice@example.org at 198.51.100.42 trace abcdef0123456789abcdef0123456789 path /var/log/app/worker/service/trace/span/event")
         (line1 "WARN session refreshed cleanly for bob@example.org at 203.0.113.77 trace 0123456789abcdef0123456789abcdef path /srv/cluster/gateway/auth/token/refresh/worker/audit")
         (_w (hot-loop 0 200 line0 line1 0))
         (r (bench-rounds 3 line0 line1 -1 0)))
    (print (cat "{\\"min_ns\\":" (str (car r)) ",\\"chk\\":" (str (cdr r)) "}"))
    0))
`;
  const srcPath = path.join(tmpDir, 'probe_redact.aln');
  const binPath = path.join(tmpDir, 'probe_redact');
  fs.writeFileSync(srcPath, probeSrc, 'utf8');
  const comp = compileNative(toolEnv, { srcPath, libDirs: [path.join(pkgDir, 'lib'), toolEnv.stdlib], binPath, cwd: pkgDir, timeoutMs });
  if (!comp.ok) return { name: 'redact', ok: false, error: `compile failed: ${comp.stderr.slice(0, 300)}` };
  const run = runDirect(binPath, [], { cwd: pkgDir, env: toolEnv.env, timeoutMs });
  if (run.code !== 0) return { name: 'redact', ok: false, error: `run failed (${run.code}): ${run.stderr.slice(0, 300)}` };
  const parsed = JSON.parse(run.stdout.split(/\r?\n/).pop());
  const minMs = parsed.min_ns / 1e6;
  const reasons = [];
  if (typeof parsed.chk !== 'number' || parsed.chk <= 0) reasons.push(`invalid non-positive checksum chk=${JSON.stringify(parsed.chk)}`);
  if (minMs > 40.0) reasons.push(`5,000 calls took ${round3(minMs)} ms > 40.0 ms ceiling`);
  return { name: 'redact', ok: reasons.length === 0, min_ms: round3(minMs), calls: 5000, chk: parsed.chk, reasons };
}

function runStatbenchProbe(repo, diskPackages, toolEnv, tmpDir, timeoutMs) {
  const pkgRel = diskPackages.get('statbench');
  if (!pkgRel) return { name: 'statbench', ok: true, skipped: true, reason: 'statbench package absent' };
  const pkgDir = path.join(repo, pkgRel);
  if (!fs.existsSync(path.join(pkgDir, 'lib', 'statbench.aln'))) {
    return { name: 'statbench', ok: true, skipped: true, reason: 'statbench.aln absent' };
  }
  const probeSrc = `;;; Native -O2 statbench adversarial O(n log n) heapsort probe (n = 4000 / 16000)
(import statbench :as sb)

(def- min-i64 ((a i64) (b i64)) -> i64 (if (fx< a b) a b))

(def- mk-organ ((i i64) (n i64) (half i64) (v !f64-vec)) -> f64-vec
  (if (fx>= i n) v (mk-organ (fx+ i 1) n half (f64-vec-set v i (if (fx< i half) (f64 i) (f64 (fx- n i)))))))

(def- mk-rev ((i i64) (n i64) (v !f64-vec)) -> f64-vec
  (if (fx>= i n) v (mk-rev (fx+ i 1) n (f64-vec-set v i (f64 (fx- n i))))))

(def- mk-eq ((i i64) (n i64) (v !f64-vec)) -> f64-vec
  (if (fx>= i n) v (mk-eq (fx+ i 1) n (f64-vec-set v i 42.0))))

(def- time-sort ((xs &f64-vec) (reps i64) (best i64) (chk i64)) -> (pair i64 i64) !io
  (if (fx<= reps 0)
    (cons best chk)
    (let* ((t0 (sys-time-ns))
           (ys (sb/sb-sort-f64 xs))
           (t1 (sys-time-ns))
           (dt (fx- t1 t0)))
      (time-sort xs (fx- reps 1) (if (fx< best 0) dt (min-i64 best dt)) (fx+ chk (f64-vec-len ys))))))

(def xa-cli-main () -> i64 !io
  (let* ((o4 (mk-organ 0 4000 2000 (f64-vec-make 4000 0.0)))
         (o16 (mk-organ 0 16000 8000 (f64-vec-make 16000 0.0)))
         (r4 (mk-rev 0 4000 (f64-vec-make 4000 0.0)))
         (r16 (mk-rev 0 16000 (f64-vec-make 16000 0.0)))
         (e4 (mk-eq 0 4000 (f64-vec-make 4000 0.0)))
         (e16 (mk-eq 0 16000 (f64-vec-make 16000 0.0)))
         (_w (f64-vec-len (sb/sb-sort-f64 o4)))
         (to4 (time-sort o4 3 -1 0))
         (to16 (time-sort o16 3 -1 0))
         (tr4 (time-sort r4 3 -1 0))
         (tr16 (time-sort r16 3 -1 0))
         (te4 (time-sort e4 3 -1 0))
         (te16 (time-sort e16 3 -1 0)))
    (print (cat "{\\"organ4_ns\\":" (str (car to4))
                ",\\"organ16_ns\\":" (str (car to16))
                ",\\"rev4_ns\\":" (str (car tr4))
                ",\\"rev16_ns\\":" (str (car tr16))
                ",\\"eq4_ns\\":" (str (car te4))
                ",\\"eq16_ns\\":" (str (car te16))
                ",\\"chk\\":" (str (fx+ (cdr to16) (fx+ (cdr tr16) (cdr te16)))) "}"))
    0))
`;
  const srcPath = path.join(tmpDir, 'probe_statbench.aln');
  const binPath = path.join(tmpDir, 'probe_statbench');
  fs.writeFileSync(srcPath, probeSrc, 'utf8');
  const comp = compileNative(toolEnv, { srcPath, libDirs: [path.join(pkgDir, 'lib'), toolEnv.stdlib], binPath, cwd: pkgDir, timeoutMs });
  if (!comp.ok) return { name: 'statbench', ok: false, error: `compile failed: ${comp.stderr.slice(0, 300)}` };
  const run = runDirect(binPath, [], { cwd: pkgDir, env: toolEnv.env, timeoutMs });
  if (run.code !== 0) return { name: 'statbench', ok: false, error: `run failed (${run.code}): ${run.stderr.slice(0, 300)}` };
  const parsed = JSON.parse(run.stdout.split(/\r?\n/).pop());
  const organ4 = parsed.organ4_ns / 1e6;
  const organ16 = parsed.organ16_ns / 1e6;
  const rev4 = parsed.rev4_ns / 1e6;
  const rev16 = parsed.rev16_ns / 1e6;
  const eq4 = parsed.eq4_ns / 1e6;
  const eq16 = parsed.eq16_ns / 1e6;
  const rOrgan = organ16 / Math.max(organ4, 0.05);
  const rRev = rev16 / Math.max(rev4, 0.05);
  const rEq = eq16 / Math.max(eq4, 0.05);
  const reasons = [];
  if (typeof parsed.chk !== 'number' || parsed.chk <= 0) reasons.push(`invalid non-positive checksum chk=${JSON.stringify(parsed.chk)}`);
  if (rOrgan > 9.0) reasons.push(`organ-pipe t(16k)/t(4k) = ${round3(rOrgan)}x > 9.0x`);
  if (rRev > 9.0) reasons.push(`reverse t(16k)/t(4k) = ${round3(rRev)}x > 9.0x`);
  if (rEq > 9.0) reasons.push(`all-equal t(16k)/t(4k) = ${round3(rEq)}x > 9.0x`);
  return {
    name: 'statbench',
    ok: reasons.length === 0,
    organ_4k_ms: round3(organ4),
    organ_16k_ms: round3(organ16),
    organ_ratio: round3(rOrgan),
    rev_4k_ms: round3(rev4),
    rev_16k_ms: round3(rev16),
    rev_ratio: round3(rRev),
    eq_4k_ms: round3(eq4),
    eq_16k_ms: round3(eq16),
    eq_ratio: round3(rEq),
    reasons,
  };
}

// ---- Check B: Paired Base-vs-Head Regression Check ----

function discoverModifiedLibPackages(repo, base, head, diskPackages) {
  let res = spawnSync('git', ['diff', '--name-only', `${base}...${head}`], {
    cwd: repo,
    encoding: 'utf8',
    maxBuffer: 16 * 1024 * 1024,
  });
  if (res.status !== 0) {
    res = spawnSync('git', ['diff', '--name-only', `${base}..${head}`], {
      cwd: repo,
      encoding: 'utf8',
      maxBuffer: 16 * 1024 * 1024,
    });
  }
  if (res.status !== 0) throw new Error(`git diff failed for ${base}..${head}: ${(res.stderr || '').trim()}`);
  const pkgs = new Set();
  for (const line of res.stdout.split(/\r?\n/)) {
    const rel = line.trim();
    if (!rel) continue;
    for (const [folder, pkgRel] of diskPackages.entries()) {
      if (rel.startsWith(`${pkgRel}/lib/`) && rel.endsWith('.aln')) {
        pkgs.add(folder);
        break;
      }
    }
  }
  return [...pkgs].sort();
}

function discoverTests(pkgDir) {
  const testsDir = path.join(pkgDir, 'tests');
  if (!fs.existsSync(testsDir)) return [];
  const out = [];
  const walk = (d) => {
    for (const ent of fs.readdirSync(d, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      const full = path.join(d, ent.name);
      if (ent.isDirectory()) walk(full);
      else if (ent.isFile() && ent.name.endsWith('.aln')) out.push(path.relative(pkgDir, full));
    }
  };
  walk(testsDir);
  return out;
}

function compilePackageTestWithCompat(toolEnv, pkgDir, testSrcPath, testRel, buildDir, tag, timeoutMs) {
  const binPath = path.join(buildDir, `${tag}_o2`);
  const libDirs = [path.join(pkgDir, 'lib'), toolEnv.stdlib];
  const mkPath = path.join(pkgDir, 'Makefile');
  const mkText = fs.existsSync(mkPath) ? fs.readFileSync(mkPath, 'utf8') : '';
  const testBase = path.basename(testRel);
  const strictTypes = !mkText
    .split(/\r?\n/)
    .some((l) => l.includes(testBase) && l.includes('alien') && !l.includes('--strict-types'));

  const first = compileNative(toolEnv, { srcPath: testSrcPath, libDirs, binPath, cwd: pkgDir, strictTypes, timeoutMs });
  if (first.ok) return { ...first, binPath };

  const errTxt = `${first.stderr}\n${first.stdout}`;
  const rawSrc = fs.readFileSync(testSrcPath, 'utf8');
  if (/Arity mismatch:\s*eq expects 3 arguments,\s*got 2/.test(errTxt) && /\(def-\s+eq\s+/.test(rawSrc)) {
    const compatSrc = path.join(buildDir, `${tag}_compat_${testBase}`);
    const patched = rawSrc.replace(/\(def-\s+eq(\s+)/g, '(def- __pr_eq$1').replace(/\(eq(\s+)/g, '(__pr_eq$1');
    fs.writeFileSync(compatSrc, patched, 'utf8');
    const retry = compileNative(toolEnv, { srcPath: compatSrc, libDirs, binPath, cwd: pkgDir, strictTypes, timeoutMs });
    return { ...retry, binPath };
  }
  return { ...first, binPath };
}

function runPairedBaseVsHead(repo, base, head, diskPackages, toolEnv, tmpDir, timeoutMs) {
  if (!base) return { ok: true, skipped: true, reason: 'no base ref (push mode)', comparisons: [], failures: [] };
  const modifiedPkgs = discoverModifiedLibPackages(repo, base, head, diskPackages);
  if (modifiedPkgs.length === 0) return { ok: true, skipped: true, reason: 'no modified package lib .aln in diff', comparisons: [], failures: [] };

  const worktreeDir = path.join(tmpDir, 'base_worktree');
  const wtAdd = spawnSync('git', ['worktree', 'add', '--detach', worktreeDir, base], { cwd: repo, encoding: 'utf8', timeout: 60000 });
  if (wtAdd.status !== 0) {
    return {
      ok: false,
      skipped: false,
      comparisons: [],
      failures: [{ pkg: '<git-worktree>', reason: `git worktree add failed for ${base}: ${(wtAdd.stderr || '').trim()}` }],
    };
  }

  const comparisons = [];
  const failures = [];
  try {
    const basePackages = discoverDiskPackages(worktreeDir);
    for (const pkg of modifiedPkgs) {
      const baseRel = basePackages.get(pkg);
      const headRel = diskPackages.get(pkg);
      if (!baseRel || !headRel) continue;
      const basePkgDir = path.join(worktreeDir, baseRel);
      const headPkgDir = path.join(repo, headRel);
      const baseTests = discoverTests(basePkgDir);
      const headTests = new Set(discoverTests(headPkgDir));
      const commonTests = baseTests.filter((t) => headTests.has(t));
      if (commonTests.length === 0) continue;

      const buildDir = path.join(tmpDir, `paired_${pkg}`);
      fs.mkdirSync(buildDir, { recursive: true });

      for (let ti = 0; ti < commonTests.length; ti++) {
        const testRel = commonTests[ti];
        const baseTestPath = path.join(basePkgDir, testRel);
        const headTestPath = path.join(headPkgDir, testRel);
        const baseComp = compilePackageTestWithCompat(toolEnv, basePkgDir, baseTestPath, testRel, buildDir, `base_${ti}`, timeoutMs);
        let headComp = compilePackageTestWithCompat(toolEnv, headPkgDir, baseTestPath, testRel, buildDir, `head_${ti}`, timeoutMs);
        if (!headComp.ok) {
          headComp = compilePackageTestWithCompat(toolEnv, headPkgDir, headTestPath, testRel, buildDir, `head_${ti}_alt`, timeoutMs);
        }

        if (!baseComp.ok) {
          comparisons.push({ pkg, test: testRel, ok: true, skipped: true, reason: 'base test failed to compile on current toolchain' });
          continue;
        }
        if (!headComp.ok) {
          const reason = `head test compile failed: ${headComp.stderr.slice(0, 200)}`;
          comparisons.push({ pkg, test: testRel, ok: false, reasons: [reason] });
          failures.push({ pkg, test: testRel, reason });
          continue;
        }

        const bw = runDirect(baseComp.binPath, [], { cwd: basePkgDir, env: toolEnv.env, timeoutMs });
        const hw = runDirect(headComp.binPath, [], { cwd: headPkgDir, env: toolEnv.env, timeoutMs });
        if (bw.code !== 0 || hw.code !== 0) {
          const reason = `warmup failed (base=${bw.code}, head=${hw.code})`;
          comparisons.push({ pkg, test: testRel, ok: false, reasons: [reason] });
          failures.push({ pkg, test: testRel, reason });
          continue;
        }

        const baseMs = [];
        const headMs = [];
        const baseRss = [];
        const headRss = [];
        let runErr = null;
        for (let r = 0; r < 5; r++) {
          const order = r % 2 === 0 ? ['base', 'head'] : ['head', 'base'];
          for (const side of order) {
            const bin = side === 'base' ? baseComp.binPath : headComp.binPath;
            const cwd = side === 'base' ? basePkgDir : headPkgDir;
            const d = runDirect(bin, [], { cwd, env: toolEnv.env, timeoutMs });
            if (d.code !== 0) { runErr = `${side} round ${r} exited ${d.code}`; break; }
            const m = runWithRss(bin, [], { cwd, env: toolEnv.env, timeoutMs });
            if (m.code !== 0) { runErr = `${side} timed round ${r} exited ${m.code}`; break; }
            if (side === 'base') {
              baseMs.push(d.wallMs);
              if (m.maxRssBytes > 0) baseRss.push(m.maxRssBytes);
            } else {
              headMs.push(d.wallMs);
              if (m.maxRssBytes > 0) headRss.push(m.maxRssBytes);
            }
          }
          if (runErr) break;
        }

        if (runErr) {
          comparisons.push({ pkg, test: testRel, ok: false, reasons: [runErr] });
          failures.push({ pkg, test: testRel, reason: runErr });
          continue;
        }

        const baseMinMs = Math.min(...baseMs);
        const headMinMs = Math.min(...headMs);
        const baseMaxRss = baseRss.length ? Math.max(...baseRss) : 0;
        const headMaxRss = headRss.length ? Math.max(...headRss) : 0;
        const maxAllowedMs = Math.max(baseMinMs * 1.60, baseMinMs + 3.0);
        const maxAllowedRss = Math.max(baseMaxRss * 1.40, baseMaxRss + MIB);

        const reasons = [];
        if (headMinMs > maxAllowedMs) {
          reasons.push(`latency regression: head_min=${round3(headMinMs)} ms > limit ${round3(maxAllowedMs)} ms (base_min=${round3(baseMinMs)} ms)`);
        }
        if (baseMaxRss > 0 && headMaxRss > maxAllowedRss) {
          reasons.push(`RSS regression: head_max_rss=${round3(headMaxRss / MIB)} MiB > limit ${round3(maxAllowedRss / MIB)} MiB (base_max_rss=${round3(baseMaxRss / MIB)} MiB)`);
        }

        const rec = {
          pkg,
          test: testRel,
          ok: reasons.length === 0,
          base_min_ms: round3(baseMinMs),
          head_min_ms: round3(headMinMs),
          max_allowed_ms: round3(maxAllowedMs),
          base_max_rss_bytes: baseMaxRss,
          head_max_rss_bytes: headMaxRss,
          max_allowed_rss_bytes: Math.round(maxAllowedRss),
          reasons,
        };
        comparisons.push(rec);
        for (const reason of reasons) failures.push({ pkg, test: testRel, reason });
      }
    }
  } finally {
    spawnSync('git', ['worktree', 'remove', '--force', worktreeDir], { cwd: repo, encoding: 'utf8' });
    fs.rmSync(worktreeDir, { recursive: true, force: true });
  }

  return { ok: failures.length === 0, skipped: false, comparisons, failures };
}

function resolveEffectiveDiffRefs(repo, base, head) {
  if (!base) return { base: '', head: head || 'HEAD' };
  const p2 = spawnSync('git', ['rev-parse', '--verify', 'HEAD^2'], { cwd: repo, encoding: 'utf8' });
  const hRes = spawnSync('git', ['rev-parse', '--verify', head || 'HEAD'], { cwd: repo, encoding: 'utf8' });
  if (p2.status === 0 && hRes.status === 0 && p2.stdout.trim() === hRes.stdout.trim()) {
    const p1 = spawnSync('git', ['rev-parse', '--verify', 'HEAD^1'], { cwd: repo, encoding: 'utf8' });
    if (p1.status === 0 && p1.stdout.trim()) return { base: p1.stdout.trim(), head: 'HEAD' };
  }
  return { base, head: head || 'HEAD' };
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  const eff = resolveEffectiveDiffRefs(opts.repo, opts.base, opts.head);
  opts.base = eff.base;
  opts.head = eff.head;
  const toolEnv = makeToolEnv();
  const diskPackages = discoverDiskPackages(opts.repo);
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'alien-perf-reg-'));

  try {
    const probes = [];
    if (!opts.onlyPaired) {
      probes.push(runTokenizerProbe(opts.repo, diskPackages, toolEnv, tmpDir, opts.timeoutMs));
      probes.push(runMembudgetProbe(opts.repo, diskPackages, toolEnv, tmpDir, opts.timeoutMs));
      probes.push(runRedactProbe(opts.repo, diskPackages, toolEnv, tmpDir, opts.timeoutMs));
      probes.push(runStatbenchProbe(opts.repo, diskPackages, toolEnv, tmpDir, opts.timeoutMs));
    }

    const paired = opts.skipPaired
      ? { ok: true, skipped: true, reason: '--skip-paired', comparisons: [], failures: [] }
      : runPairedBaseVsHead(opts.repo, opts.base, opts.head, diskPackages, toolEnv, tmpDir, opts.timeoutMs);

    const probesOk = probes.every((p) => p.ok);
    const allOk = probesOk && paired.ok;
    const report = { ok: allOk, alien_version: toolEnv.alienVersion, platform: `${process.platform}/${process.arch}`, probes, paired };

    if (opts.json) {
      console.log(JSON.stringify(report, null, 2));
    } else {
      console.log(`[perf-regression-gate] toolchain="${toolEnv.alienVersion}" platform=${process.platform}/${process.arch}`);
      for (const p of probes) {
        if (p.skipped) console.log(`  [SKIP] probe:${p.name} (${p.reason})`);
        else if (p.name === 'tokenizer') console.log(`  [${p.ok ? 'PASS' : 'FAIL'}] probe:tokenizer L=1k/2.5k/5k=${p.t1000_ms}/${p.t2500_ms}/${p.t5000_ms} ms ratio=${p.ratio_5000_1000}x (limits: <=12.0x, <=15.0 ms)`);
        else if (p.name === 'membudget') console.log(`  [${p.ok ? 'PASS' : 'FAIL'}] probe:membudget 200k calls=${p.min_ms} ms (limit: <=10.0 ms)`);
        else if (p.name === 'redact') console.log(`  [${p.ok ? 'PASS' : 'FAIL'}] probe:redact 5k calls=${p.min_ms} ms (limit: <=40.0 ms)`);
        else if (p.name === 'statbench') console.log(`  [${p.ok ? 'PASS' : 'FAIL'}] probe:statbench organ=${p.organ_4k_ms}->${p.organ_16k_ms}ms (${p.organ_ratio}x) rev=${p.rev_4k_ms}->${p.rev_16k_ms}ms (${p.rev_ratio}x) eq=${p.eq_4k_ms}->${p.eq_16k_ms}ms (${p.eq_ratio}x) (limit: <=9.0x)`);
        if (p.error) console.error(`    -> ${p.error}`);
        for (const r of p.reasons || []) console.error(`    -> ${r}`);
      }
      if (paired.skipped) console.log(`  [SKIP] paired base-vs-head (${paired.reason})`);
      else {
        console.log(`  [${paired.ok ? 'PASS' : 'FAIL'}] paired base-vs-head (comparisons=${paired.comparisons.length}, failures=${paired.failures.length})`);
        for (const c of paired.comparisons) {
          if (c.skipped) console.log(`    [SKIP] ${c.pkg}/${c.test} (${c.reason})`);
          else {
            console.log(`    [${c.ok ? 'PASS' : 'FAIL'}] ${c.pkg}/${c.test}: ms ${c.base_min_ms}->${c.head_min_ms} (lim ${c.max_allowed_ms}), rss ${round3(c.base_max_rss_bytes / MIB)}->${round3(c.head_max_rss_bytes / MIB)} MiB (lim ${round3(c.max_allowed_rss_bytes / MIB)} MiB)`);
            for (const r of c.reasons || []) console.error(`      -> ${r}`);
          }
        }
      }
      console.log(allOk ? '[PASS] Perf & O(n^2) Regression Gate' : '[FAIL] Perf & O(n^2) Regression Gate');
    }

    process.exit(allOk ? 0 : 1);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

main();
