#!/usr/bin/env node
/**
 * Deterministic Alien-PIT mutation & full verification gate runner for Pure-Alien packages.
 *
 * Discovers every `<pkg>/alien.sexp` package and every `<pkg>/lib/**\/*.aln` module,
 * runs `alien-pit run --kinds all`, verifies K-run flaky stability, dual-GC execution
 * (default GC + `--gc-size 65536`), formatting (`alien-fmt --check`), standalone leaf
 * purity (`--caps none --strict-types`), `make -C <pkg> test`, and repo hygiene.
 *
 * Never edits any package source files; all PIT builds/mutations execute in private
 * temporary staging directories.
 */

import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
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
    fileFilter: null,
    kRuns: 1,
    minScore: 0,
    maxUnviable: null,
    jobs: 8,
    pkgConcurrency: 1,
    timeout: 8,
    kinds: 'all',
    schemata: false,
    directTestsOnly: false,
    fullGate: false,
    skipPit: false,
    skipGc: false,
    outDir: null,
    summaryJson: null,
    summaryMd: null,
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
    } else if (a === '--file') opts.fileFilter = next();
    else if (a === '--k-runs') opts.kRuns = Number.parseInt(next(), 10);
    else if (a === '--min-score') opts.minScore = Number.parseInt(next(), 10);
    else if (a === '--max-unviable') opts.maxUnviable = Number.parseInt(next(), 10);
    else if (a === '--jobs') opts.jobs = Number.parseInt(next(), 10);
    else if (a === '--pkg-concurrency') opts.pkgConcurrency = Number.parseInt(next(), 10);
    else if (a === '--timeout') opts.timeout = Number.parseInt(next(), 10);
    else if (a === '--kinds') opts.kinds = next();
    else if (a === '--schemata') opts.schemata = true;
    else if (a === '--direct-tests-only') opts.directTestsOnly = true;
    else if (a === '--full-gate') opts.fullGate = true;
    else if (a === '--skip-pit') opts.skipPit = true;
    else if (a === '--skip-gc') opts.skipGc = true;
    else if (a === '--out-dir') opts.outDir = path.resolve(next());
    else if (a === '--summary-json') opts.summaryJson = path.resolve(next());
    else if (a === '--summary-md') opts.summaryMd = path.resolve(next());
    else if (a === '--help' || a === '-h') {
      console.log(`Usage: node tools/run_alien_pit_all.mjs [options]
  --repo <dir>             Repository root (default: parent of tools/)
  --git-ref <ref>          Export clean snapshot from git archive <ref>
  --pkg <a,b>              Only run selected package(s) (repeatable)
  --exclude-pkg <a,b>      Exclude selected package(s) (repeatable)
  --file <rel>             Filter target lib file substring (e.g. lib/fbank/fft.aln)
  --k-runs <N>             Number of independent PIT runs per file (default: 1)
  --min-score <bps>        Minimum mutation score in bps (default: 0; gate: 10000)
  --max-unviable <N>       Maximum allowed unviable mutants per file (default: 0 when min-score>=10000)
  --jobs <N>               Parallel workers per alien-pit invocation (default: 8)
  --pkg-concurrency <N>    Packages to process concurrently (default: 1)
  --timeout <sec>          Per-mutant test timeout in seconds (default: 8)
  --kinds <spec>           Mutation kinds (default: all)
  --schemata               Pass --schemata to alien-pit (not recommended for --caps none leaves)
  --direct-tests-only      Only run test files that directly import the target module
  --full-gate              Run alien-fmt, leaf purity, make test, dual-GC, hygiene, and PIT
  --skip-pit               Skip alien-pit mutation execution (run checks/GC only)
  --skip-gc                Skip dual-GC execution
  --out-dir <dir>          Directory for per-file JSON/MD reports and summary
  --summary-json <path>    Write summary JSON to explicit path
  --summary-md <path>      Write summary Markdown to explicit path`);
      process.exit(0);
    } else {
      throw new Error(`Unknown argument: ${a}`);
    }
  }
  if (opts.maxUnviable === null && opts.minScore >= 10000) {
    opts.maxUnviable = 0;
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
    alienBin,
    pitBin: process.env.ALIEN_PIT_BIN || path.join(localBin, 'alien-pit'),
  };
}

function runCmdAsync(cmd, args, { cwd, env, timeoutMs = 0 } = {}) {
  return new Promise((resolve) => {
    const t0 = Date.now();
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
      resolve({ code: -1, stdout, stderr: `${stderr}\n${err.message}`, elapsedMs: Date.now() - t0, timedOut });
    });
    child.on('close', (code) => {
      if (timer) clearTimeout(timer);
      resolve({ code: code ?? -1, stdout, stderr, elapsedMs: Date.now() - t0, timedOut });
    });
  });
}

function walkAln(dir) {
  const results = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkAln(full));
    } else if (entry.isFile() && entry.name.endsWith('.aln')) {
      results.push(full);
    }
  }
  return results.sort();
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

/**
 * Strip Alien line comments (;) and string literals so import extraction never triggers on docs/tests.
 */
function stripCommentsAndStrings(src) {
  let out = '';
  let inStr = false;
  let esc = false;
  let inCmt = false;
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (inCmt) {
      if (ch === '\n') {
        inCmt = false;
        out += '\n';
      }
      continue;
    }
    if (inStr) {
      if (esc) {
        esc = false;
      } else if (ch === '\\') {
        esc = true;
      } else if (ch === '"') {
        inStr = false;
        out += '""';
      }
      continue;
    }
    if (ch === ';') {
      inCmt = true;
      continue;
    }
    if (ch === '"') {
      inStr = true;
      continue;
    }
    out += ch;
  }
  return out;
}

function extractImports(filePath) {
  const raw = fs.readFileSync(filePath, 'utf8');
  const cleaned = stripCommentsAndStrings(raw);
  const imports = new Set();
  const re = /\(\s*import\s+([A-Za-z0-9_.\-/]+)/g;
  let m;
  while ((m = re.exec(cleaned)) !== null) {
    imports.add(m[1]);
  }
  return [...imports].sort();
}

function relLibToModule(relLibPath) {
  // lib/foo/bar.aln -> foo.bar
  const norm = relLibPath.replace(/\\/g, '/').replace(/^lib\//, '').replace(/\.aln$/, '');
  return norm.split('/').join('.');
}

function findStdlibModules(stdlibDir) {
  const mods = new Set();
  if (!fs.existsSync(stdlibDir)) return mods;
  const hasTopicFolders = fs.existsSync(path.join(stdlibDir, 'TOPIC-FOLDERS'));
  for (const f of walkAln(stdlibDir)) {
    const rel = path.relative(stdlibDir, f).replace(/\\/g, '/').replace(/\.aln$/, '');
    const parts = rel.split('/');
    mods.add(parts.join('.'));
    if (hasTopicFolders) {
      const stripped = parts.filter((seg) => !seg.endsWith('_mods'));
      if (stripped.length > 0) mods.add(stripped.join('.'));
    }
  }
  return mods;
}

function mapTestsForModule(pkgDir, libFiles, testFiles, targetRel, directOnly) {
  const targetMod = relLibToModule(targetRel);

  // Build reverse dependency graph among package lib modules: mod -> modules that import it.
  const reverseDeps = new Map();
  for (const lf of libFiles) {
    const rel = path.relative(pkgDir, lf).replace(/\\/g, '/');
    const mod = relLibToModule(rel);
    for (const imp of extractImports(lf)) {
      if (!reverseDeps.has(imp)) reverseDeps.set(imp, new Set());
      reverseDeps.get(imp).add(mod);
    }
  }

  // BFS all package modules that equal or transitively depend on targetMod.
  const coveredMods = new Set([targetMod]);
  if (!directOnly) {
    const queue = [targetMod];
    while (queue.length > 0) {
      const cur = queue.shift();
      const parents = reverseDeps.get(cur);
      if (!parents) continue;
      for (const p of parents) {
        if (!coveredMods.has(p)) {
          coveredMods.add(p);
          queue.push(p);
        }
      }
    }
  }

  const matched = [];
  for (const tf of testFiles) {
    const imps = extractImports(tf);
    if (imps.some((m) => coveredMods.has(m))) {
      matched.push(path.relative(pkgDir, tf).replace(/\\/g, '/'));
    }
  }
  // Order leaf/unit tests before vectors/oracle tests so fast tests fail first.
  matched.sort((a, b) => {
    const rank = (s) => (s.includes('leaf') ? 0 : s.includes('oracle') || s.includes('vectors') ? 2 : 1);
    const ra = rank(a);
    const rb = rank(b);
    return ra !== rb ? ra - rb : a.localeCompare(b);
  });
  return matched;
}

function copyPkgToTemp(pkgDir, pkgName) {
  const tmpBase = fs.mkdtempSync(path.join(os.tmpdir(), `alien-pit-stage-${pkgName}-`));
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

function parsePitStdout(stdout) {
  // Matches:
  //   [KILLED] #1 (cond_neg) better? L9: or -> and (322ms)
  //   [UNVIABLE] #2 (bool_const) progress L8: t -> nil (223ms)
  //   [SURVIVED] #5 (boundary) better? L9: fx< -> fx<= (312ms)
  //   [TIMEOUT] #8 (arith) sift L12: fx+ -> fx- (10250ms)
  const verdicts = new Map();
  const unviableList = [];
  const lines = stdout.split(/\r?\n/);
  const re = /^\s*\[(KILLED|SURVIVED|TIMEOUT|UNVIABLE|EQUIVALENT)\]\s+#(\d+)\s+\(([^)]+)\)\s+(\S+)\s+L(\d+):\s+(.+?)\s+\((\d+)ms\)\s*$/;
  for (const line of lines) {
    const m = re.exec(line);
    if (!m) continue;
    const status = m[1];
    const id = Number.parseInt(m[2], 10);
    const kind = m[3];
    const fn = m[4];
    const lineNum = Number.parseInt(m[5], 10);
    const mutation = m[6];
    const elapsedMs = Number.parseInt(m[7], 10);
    verdicts.set(id, { id, status, kind, fn, line: lineNum, mutation, elapsedMs });
    if (status === 'UNVIABLE') {
      unviableList.push({ id, kind, fn, line: lineNum, mutation, elapsed_ms: elapsedMs });
    }
  }
  return { verdicts, unviableList };
}

function checkPackageHygiene(pkgDir, pkgName, stdlibMods) {
  const required = ['LICENSE-MIT', 'LICENSE-APACHE', 'alien.sexp', 'README.md', 'Makefile'];
  const missingFiles = required.filter((f) => !fs.existsSync(path.join(pkgDir, f)));

  const libFiles = walkAln(path.join(pkgDir, 'lib'));
  const testFiles = walkAln(path.join(pkgDir, 'tests'));
  const crossFolderImports = [];
  const pitIgnorePragmas = [];
  const hostPathLeaks = [];

  for (const lf of libFiles) {
    const rel = path.relative(pkgDir, lf).replace(/\\/g, '/');
    const imps = extractImports(lf);
    for (const imp of imps) {
      const own = imp === pkgName || imp.startsWith(`${pkgName}.`);
      const inStdlib = stdlibMods.has(imp);
      if (!own && !inStdlib) {
        crossFolderImports.push({ file: rel, import: imp });
      }
    }
    const raw = fs.readFileSync(lf, 'utf8');
    const lines = raw.split(/\r?\n/);
    for (let i = 0; i < lines.length; i++) {
      if (/;\s*@?pit[:-]ignore/.test(lines[i])) {
        pitIgnorePragmas.push({ file: rel, line: i + 1, text: lines[i].trim() });
      }
    }
  }

  // Scan all non-binary package files (excluding build/) for concrete macOS host home paths
  const hostPathRe = new RegExp(`/${'Us' + 'ers'}/[A-Za-z0-9._-]+/`);
  const scanDir = (d) => {
    for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
      if (entry.name === 'build' || entry.name === '.git') continue;
      const full = path.join(d, entry.name);
      if (entry.isDirectory()) {
        scanDir(full);
      } else if (entry.isFile()) {
        const ext = path.extname(entry.name);
        if (['.aln', '.sexp', '.md', '.jsonl', '.txt', '.json', ''].includes(ext)) {
          const text = fs.readFileSync(full, 'utf8');
          const lines = text.split(/\r?\n/);
          for (let i = 0; i < lines.length; i++) {
            if (hostPathRe.test(lines[i])) {
              hostPathLeaks.push({
                file: path.relative(pkgDir, full).replace(/\\/g, '/'),
                line: i + 1,
              });
            }
          }
        }
      }
    }
  };
  scanDir(pkgDir);

  return {
    ok: missingFiles.length === 0 && crossFolderImports.length === 0 && hostPathLeaks.length === 0,
    missingFiles,
    crossFolderImports,
    hostPathLeaks,
    pitIgnorePragmas,
    libFilesCount: libFiles.length,
    testFilesCount: testFiles.length,
  };
}

async function checkFmtAndPurity(pkgDir, pkgName, toolEnv) {
  const libFiles = walkAln(path.join(pkgDir, 'lib'));
  const testFiles = walkAln(path.join(pkgDir, 'tests'));
  const allAln = [...libFiles, ...testFiles];

  const fmtFailures = [];
  for (const f of allAln) {
    const res = await runCmdAsync('alien-fmt', ['--check', f], { cwd: pkgDir, env: toolEnv.env });
    if (res.code !== 0) {
      fmtFailures.push(path.relative(pkgDir, f).replace(/\\/g, '/'));
    }
  }

  const purityChecks = [];
  let purityOk = true;
  for (const lf of libFiles) {
    const rel = path.relative(pkgDir, lf).replace(/\\/g, '/');
    const imps = extractImports(lf);
    if (imps.length === 0) {
      // Pure standalone leaf: copy alone into isolated temp dir with ZERO --lib-dir!
      const isoDir = fs.mkdtempSync(path.join(os.tmpdir(), 'alien-leaf-iso-'));
      try {
        const dst = path.join(isoDir, path.basename(lf));
        fs.copyFileSync(lf, dst);
        const res = await runCmdAsync(
          'alien',
          ['--check-only', '--caps', 'none', '--strict-types', '--file', dst],
          { cwd: isoDir, env: toolEnv.env },
        );
        const ok = res.code === 0;
        if (!ok) purityOk = false;
        purityChecks.push({
          file: rel,
          mode: 'standalone-leaf',
          ok,
          error: ok ? null : (res.stderr || res.stdout).trim().slice(0, 300),
        });
      } finally {
        fs.rmSync(isoDir, { recursive: true, force: true });
      }
    } else {
      const res = await runCmdAsync(
        'alien',
        ['--check-only', '--caps', 'none', '--strict-types', '--lib-dir', 'lib', '--lib-dir', toolEnv.stdlib, '--file', rel],
        { cwd: pkgDir, env: toolEnv.env },
      );
      const ok = res.code === 0;
      if (!ok) purityOk = false;
      purityChecks.push({
        file: rel,
        mode: 'caps-none-module',
        ok,
        error: ok ? null : (res.stderr || res.stdout).trim().slice(0, 300),
      });
    }
  }

  // Also run `make check` and `make test` on a staged copy (or live pkgDir for make test)
  const makeCheckRes = await runCmdAsync('make', ['-C', pkgDir, 'check'], { env: toolEnv.env });
  const makeTestRes = await runCmdAsync('make', ['-C', pkgDir, 'test'], { env: toolEnv.env });

  return {
    fmtOk: fmtFailures.length === 0,
    fmtFailures,
    purityOk: purityOk && makeCheckRes.code === 0,
    purityChecks,
    makeCheckOk: makeCheckRes.code === 0,
    makeCheckError: makeCheckRes.code === 0 ? null : (makeCheckRes.stderr || makeCheckRes.stdout).trim().slice(0, 300),
    makeTestOk: makeTestRes.code === 0,
    makeTestMs: makeTestRes.elapsedMs,
    makeTestError: makeTestRes.code === 0 ? null : (makeTestRes.stderr || makeTestRes.stdout).trim().slice(0, 300),
  };
}

async function runDualGcCheck(pkgDir, pkgName, toolEnv) {
  const testFiles = walkAln(path.join(pkgDir, 'tests'));
  const results = [];
  let allOk = true;
  const { tmpBase, stageDir } = copyPkgToTemp(pkgDir, pkgName);
  try {
    const buildDir = path.join(stageDir, 'build_gc');
    fs.mkdirSync(buildDir, { recursive: true });
    for (let i = 0; i < testFiles.length; i++) {
      const rel = path.relative(pkgDir, testFiles[i]).replace(/\\/g, '/');
      const binPath = path.join(buildDir, `t_${i}_o2`);
      const buildRes = await runCmdAsync(
        'alien',
        ['-O2', '--strict-types', '--lib-dir', 'lib', '--lib-dir', toolEnv.stdlib, '--file', rel, '--bin', binPath],
        { cwd: stageDir, env: toolEnv.env },
      );
      if (buildRes.code !== 0) {
        allOk = false;
        results.push({
          testFile: rel,
          buildOk: false,
          defaultGcOk: false,
          gc65536Ok: false,
          error: (buildRes.stderr || buildRes.stdout).trim().slice(0, 300),
        });
        continue;
      }
      const defRes = await runCmdAsync(binPath, [], { cwd: stageDir, env: toolEnv.env, timeoutMs: 30000 });
      const gcRes = await runCmdAsync(binPath, ['--gc-size', '65536'], { cwd: stageDir, env: toolEnv.env, timeoutMs: 30000 });
      const ok = defRes.code === 0 && gcRes.code === 0;
      if (!ok) allOk = false;
      results.push({
        testFile: rel,
        buildOk: true,
        buildMs: buildRes.elapsedMs,
        defaultGcOk: defRes.code === 0,
        defaultGcMs: defRes.elapsedMs,
        gc65536Ok: gcRes.code === 0,
        gc65536Ms: gcRes.elapsedMs,
        error: ok ? null : (`default(${defRes.code}): ${(defRes.stderr || defRes.stdout).trim().slice(0, 150)} | gc64k(${gcRes.code}): ${(gcRes.stderr || gcRes.stdout).trim().slice(0, 150)}`),
      });
    }
  } finally {
    fs.rmSync(tmpBase, { recursive: true, force: true });
  }
  return { ok: allOk, tests: results };
}

async function runPitForFile(pkgDir, pkgName, targetRel, matchedTests, opts, toolEnv) {
  const effectiveTests = matchedTests.length > 0
    ? matchedTests
    : walkAln(path.join(pkgDir, 'tests')).slice(0, 1).map((f) => path.relative(pkgDir, f).replace(/\\/g, '/'));

  if (effectiveTests.length === 0) {
    return {
      pkg: pkgName,
      file: targetRel,
      tests: [],
      status: 'NO_TESTS',
      pass: false,
      total: 0,
      killed: 0,
      timeout: 0,
      survived: 0,
      unviable: 0,
      suppressed: 0,
      scoreBps: 0,
      scorePct: 0,
      flakyCount: 0,
      flakyMutants: [],
      survivedMutants: [],
      unviableMutants: [],
      kRuns: opts.kRuns,
      runs: [],
    };
  }

  const buildParts = effectiveTests.map((tf, idx) =>
    `alien -O1 --strict-types --lib-dir lib --lib-dir "$STDLIB" --file ${tf} --bin build/t${idx}`
  );
  const buildCmd = `mkdir -p build && ${buildParts.join(' && ')}`;
  const testCmd = effectiveTests.map((_, idx) => `./build/t${idx}`).join(' && ');

  const runResults = [];
  for (let k = 1; k <= opts.kRuns; k++) {
    const { tmpBase, stageDir } = copyPkgToTemp(pkgDir, pkgName);
    const jsonOut = path.join(tmpBase, 'report.json');
    const mdOut = path.join(tmpBase, 'report.md');
    try {
      const pitArgs = [
        'run',
        '--target', targetRel,
        '--kinds', opts.kinds,
        '--build-cmd', buildCmd,
        '--test-cmd', testCmd,
        '--jobs', String(opts.jobs),
        '--timeout', String(opts.timeout),
        '--stage-dir', '.',
        '--stage-exclude', '.git,build,.alien_xao_cache',
        '--json', jsonOut,
        '--md', mdOut,
      ];
      if (opts.schemata) pitArgs.push('--schemata');
      if (opts.minScore > 0) pitArgs.push('--min-score', String(opts.minScore));

      const res = await runCmdAsync(toolEnv.pitBin, pitArgs, { cwd: stageDir, env: toolEnv.env });
      const parsedOut = parsePitStdout(res.stdout);
      let jsonReport = null;
      let mdReport = '';
      if (fs.existsSync(jsonOut)) {
        jsonReport = JSON.parse(fs.readFileSync(jsonOut, 'utf8'));
      }
      if (fs.existsSync(mdOut)) {
        mdReport = fs.readFileSync(mdOut, 'utf8');
      }

      const baselineFailed = !jsonReport || /FAIL: baseline/.test(res.stdout) || /FAIL: baseline/.test(res.stderr);
      runResults.push({
        runIndex: k,
        exitCode: res.code,
        elapsedMs: res.elapsedMs,
        baselineFailed,
        jsonReport,
        mdReport,
        verdicts: parsedOut.verdicts,
        unviableList: parsedOut.unviableList,
        errorSnippet: baselineFailed ? (res.stdout + '\n' + res.stderr).trim().slice(0, 400) : null,
      });

      // Save raw per-run report if outDir requested
      if (opts.outDir && jsonReport) {
        const filesDir = path.join(opts.outDir, 'files');
        fs.mkdirSync(filesDir, { recursive: true });
        const slug = `${pkgName}__${targetRel.replace(/[^A-Za-z0-9_.-]/g, '_')}`;
        const suffix = opts.kRuns > 1 ? `.k${k}` : '';
        fs.writeFileSync(path.join(filesDir, `${slug}${suffix}.json`), JSON.stringify(jsonReport, null, 2) + '\n');
        fs.writeFileSync(path.join(filesDir, `${slug}${suffix}.md`), mdReport);
      }
    } finally {
      fs.rmSync(tmpBase, { recursive: true, force: true });
    }
  }

  // K-run classification
  const anyBaselineFail = runResults.some((r) => r.baselineFailed);
  if (anyBaselineFail) {
    return {
      pkg: pkgName,
      file: targetRel,
      tests: effectiveTests,
      status: 'BASELINE_FLAKY',
      pass: false,
      total: 0,
      killed: 0,
      timeout: 0,
      survived: 0,
      unviable: 0,
      suppressed: 0,
      scoreBps: 0,
      scorePct: 0,
      flakyCount: 0,
      flakyMutants: [],
      survivedMutants: [],
      unviableMutants: [],
      kRuns: opts.kRuns,
      error: runResults.find((r) => r.baselineFailed)?.errorSnippet || 'baseline failed',
      runs: runResults.map((r) => ({ runIndex: r.runIndex, elapsedMs: r.elapsedMs, baselineFailed: r.baselineFailed })),
    };
  }

  // Aggregate mutant status across K runs
  const allIds = new Set();
  for (const r of runResults) {
    for (const id of r.verdicts.keys()) allIds.add(id);
  }
  const flakyMutants = [];
  for (const id of [...allIds].sort((a, b) => a - b)) {
    const statuses = runResults.map((r) => {
      const v = r.verdicts.get(id);
      if (!v) return 'MISSING';
      // Normalize KILLED and TIMEOUT as both-killed for flaky comparison, but track exact status too
      return v.status === 'TIMEOUT' ? 'KILLED' : v.status;
    });
    const unique = new Set(statuses);
    if (unique.size > 1) {
      const sample = runResults[0].verdicts.get(id) || runResults[runResults.length - 1].verdicts.get(id);
      flakyMutants.push({
        id,
        fn: sample?.fn || '?',
        line: sample?.line || 0,
        kind: sample?.kind || '?',
        mutation: sample?.mutation || '?',
        statuses: runResults.map((r) => r.verdicts.get(id)?.status || 'MISSING'),
      });
    }
  }

  const lastJson = runResults[runResults.length - 1].jsonReport;
  const minScoreBps = Math.min(...runResults.map((r) => r.jsonReport.score_bps));
  const maxSurvived = Math.max(...runResults.map((r) => r.jsonReport.survived));
  const maxUnviable = Math.max(...runResults.map((r) => r.jsonReport.unviable));

  // Union of survived mutants across K runs (deduped by id)
  const survMap = new Map();
  for (const r of runResults) {
    for (const sm of r.jsonReport.survived_mutants || []) {
      survMap.set(sm.id, sm);
    }
  }
  const survivedMutants = [...survMap.values()].sort((a, b) => a.id - b.id);

  // Union of unviable mutants across K runs
  const unvMap = new Map();
  for (const r of runResults) {
    for (const um of r.unviableList) {
      unvMap.set(um.id, um);
    }
  }
  const unviableMutants = [...unvMap.values()].sort((a, b) => a.id - b.id);

  const unviablePass = opts.maxUnviable === null ? true : maxUnviable <= opts.maxUnviable;
  const scorePass = minScoreBps >= opts.minScore && (opts.minScore < 10000 || maxSurvived === 0);
  const flakyPass = flakyMutants.length === 0;
  const pass = scorePass && unviablePass && flakyPass;

  let status = 'PASS';
  if (flakyMutants.length > 0) status = 'FLAKY_SUSPECT';
  else if (!pass) status = 'FAIL';
  else if (opts.kRuns >= 2 && minScoreBps === 10000 && maxSurvived === 0 && maxUnviable === 0) status = 'KILLED_CONFIRMED';

  return {
    pkg: pkgName,
    file: targetRel,
    tests: effectiveTests,
    status,
    pass,
    total: lastJson.total,
    killed: lastJson.killed,
    timeout: lastJson.timeout,
    survived: maxSurvived,
    unviable: maxUnviable,
    suppressed: lastJson.suppressed || 0,
    scoreBps: minScoreBps,
    scorePct: Number((minScoreBps / 100).toFixed(2)),
    byKind: lastJson.by_kind || {},
    elapsedMs: runResults.reduce((s, r) => s + r.elapsedMs, 0),
    flakyCount: flakyMutants.length,
    flakyMutants,
    survivedMutants,
    unviableMutants,
    kRuns: opts.kRuns,
    runs: runResults.map((r) => ({
      runIndex: r.runIndex,
      scoreBps: r.jsonReport.score_bps,
      total: r.jsonReport.total,
      killed: r.jsonReport.killed,
      timeout: r.jsonReport.timeout,
      survived: r.jsonReport.survived,
      unviable: r.jsonReport.unviable,
      suppressed: r.jsonReport.suppressed || 0,
      elapsedMs: r.elapsedMs,
    })),
  };
}

async function processPackage(rootDir, pkgName, opts, toolEnv, stdlibMods) {
  const pkgDir = path.join(rootDir, pkgName);
  const libFiles = walkAln(path.join(pkgDir, 'lib'));
  const testFiles = walkAln(path.join(pkgDir, 'tests'));

  const hygiene = checkPackageHygiene(pkgDir, pkgName, stdlibMods);
  let gateChecks = null;
  if (opts.fullGate) {
    gateChecks = await checkFmtAndPurity(pkgDir, pkgName, toolEnv);
  }
  let gcCheck = null;
  if (!opts.skipGc) {
    gcCheck = await runDualGcCheck(pkgDir, pkgName, toolEnv);
  }

  const fileResults = [];
  if (!opts.skipPit) {
    for (const lf of libFiles) {
      const rel = path.relative(pkgDir, lf).replace(/\\/g, '/');
      if (opts.fileFilter && !rel.includes(opts.fileFilter)) continue;
      const matchedTests = mapTestsForModule(pkgDir, libFiles, testFiles, rel, opts.directTestsOnly);
      console.error(`[pit] ${pkgName}/${rel} (tests: ${matchedTests.join(', ') || 'fallback'}, k=${opts.kRuns}, jobs=${opts.jobs})...`);
      const res = await runPitForFile(pkgDir, pkgName, rel, matchedTests, opts, toolEnv);
      console.error(
        `[pit] DONE ${pkgName}/${rel}: ${res.killed + res.timeout}/${res.total} ` +
        `(${res.scoreBps} bps, surv=${res.survived}, unv=${res.unviable}, sup=${res.suppressed}, flaky=${res.flakyCount}, ${res.elapsedMs}ms) -> ${res.status}`,
      );
      fileResults.push(res);
    }
  }

  const totalMutants = fileResults.reduce((s, r) => s + r.total, 0);
  const totalKilled = fileResults.reduce((s, r) => s + r.killed, 0);
  const totalTimeout = fileResults.reduce((s, r) => s + r.timeout, 0);
  const totalSurvived = fileResults.reduce((s, r) => s + r.survived, 0);
  const totalUnviable = fileResults.reduce((s, r) => s + r.unviable, 0);
  const totalSuppressed = fileResults.reduce((s, r) => s + r.suppressed, 0);
  const totalFlaky = fileResults.reduce((s, r) => s + r.flakyCount, 0);
  const viable = totalMutants - totalUnviable;
  const pkgScoreBps = viable === 0 ? 10000 : Math.floor(((totalKilled + totalTimeout) * 10000) / viable);

  const pitOk = fileResults.every((r) => r.pass);
  const gcOk = gcCheck ? gcCheck.ok : true;
  const fullGateOk = gateChecks
    ? (gateChecks.fmtOk && gateChecks.purityOk && gateChecks.makeTestOk)
    : true;
  const pkgPass = hygiene.ok && gcOk && fullGateOk && pitOk;

  return {
    pkg: pkgName,
    pass: pkgPass,
    totalMutants,
    killed: totalKilled,
    timeout: totalTimeout,
    survived: totalSurvived,
    unviable: totalUnviable,
    suppressed: totalSuppressed,
    flaky: totalFlaky,
    scoreBps: pkgScoreBps,
    scorePct: Number((pkgScoreBps / 100).toFixed(2)),
    hygiene,
    gateChecks,
    gcCheck,
    files: fileResults,
  };
}

function renderMarkdown(summary) {
  const lines = [];
  lines.push(`# Alien-PIT Verification Summary`);
  lines.push('');
  lines.push(`- **Generated**: ${summary.generatedAt}`);
  lines.push(`- **Git Ref**: \`${summary.gitRef}\``);
  lines.push(`- **Toolchain**: \`${summary.toolchain.alienVersion}\` | \`${summary.toolchain.pitVersion}\``);
  lines.push(`- **Mode**: \`kinds=${summary.config.kinds}\`, \`k_runs=${summary.config.kRuns}\`, \`min_score=${summary.config.minScore} bps\`, \`schemata=${summary.config.schemata}\`, \`full_gate=${summary.config.fullGate}\``);
  lines.push(`- **Packages**: **${summary.totals.packagesPassed}/${summary.totals.packagesTotal}** PASS`);
  lines.push(`- **Mutants**: **${summary.totals.killed + summary.totals.timeout}/${summary.totals.totalMutants}** killed+timeout (**${summary.totals.scorePct.toFixed(2)}%**, ${summary.totals.scoreBps} bps) | Survived: **${summary.totals.survived}** | Unviable: **${summary.totals.unviable}** | Suppressed: **${summary.totals.suppressed}** | Flaky: **${summary.totals.flaky}**`);
  lines.push('');
  lines.push(`## Per-File Results`);
  lines.push('');
  lines.push(`| Package | File | Killed+TO / Total | Score (bps) | Survived | Unviable | Suppressed | Flaky | Dual-GC | Gate | Status |`);
  lines.push(`|---|---|---:|---:|---:|---:|---:|---:|---|---|---|`);

  for (const p of summary.packages) {
    const gcStr = p.gcCheck ? (p.gcCheck.ok ? 'PASS' : 'FAIL') : 'SKIP';
    const gateStr = p.gateChecks
      ? ((p.gateChecks.fmtOk && p.gateChecks.purityOk && p.gateChecks.makeTestOk && p.hygiene.ok) ? 'PASS' : 'FAIL')
      : (p.hygiene.ok ? 'HYGIENE' : 'FAIL');
    if (p.files.length === 0) {
      lines.push(`| \`${p.pkg}\` | (skipped PIT) | - | - | - | - | - | - | ${gcStr} | ${gateStr} | ${p.pass ? 'PASS' : 'FAIL'} |`);
      continue;
    }
    for (const f of p.files) {
      lines.push(
        `| \`${p.pkg}\` | \`${f.file}\` | ${f.killed + f.timeout}/${f.total} | ${f.scoreBps} (${f.scorePct.toFixed(2)}%) | ${f.survived} | ${f.unviable} | ${f.suppressed} | ${f.flakyCount} | ${gcStr} | ${gateStr} | ${f.status} |`,
      );
    }
  }

  // Survivors & Unviables section
  const allSurvivors = [];
  const allUnviables = [];
  const allGateFails = [];
  for (const p of summary.packages) {
    if (!p.hygiene.ok || (p.gateChecks && !(p.gateChecks.fmtOk && p.gateChecks.purityOk && p.gateChecks.makeTestOk)) || (p.gcCheck && !p.gcCheck.ok)) {
      allGateFails.push(p);
    }
    for (const f of p.files) {
      for (const sm of f.survivedMutants || []) {
        allSurvivors.push({ pkg: p.pkg, file: f.file, ...sm });
      }
      for (const um of f.unviableMutants || []) {
        allUnviables.push({ pkg: p.pkg, file: f.file, ...um });
      }
    }
  }

  if (allGateFails.length > 0) {
    lines.push('');
    lines.push(`## Non-PIT Gate / Hygiene / GC Failures`);
    lines.push('');
    for (const p of allGateFails) {
      lines.push(`- \`${p.pkg}\`:`);
      if (!p.hygiene.ok) lines.push(`  - hygiene: missing=${JSON.stringify(p.hygiene.missingFiles)}, crossImports=${JSON.stringify(p.hygiene.crossFolderImports)}, hostPaths=${JSON.stringify(p.hygiene.hostPathLeaks)}`);
      if (p.gateChecks && !p.gateChecks.fmtOk) lines.push(`  - alien-fmt --check FAIL: ${p.gateChecks.fmtFailures.join(', ')}`);
      if (p.gateChecks && !p.gateChecks.purityOk) lines.push(`  - purity/check FAIL: ${JSON.stringify(p.gateChecks.purityChecks.filter((c) => !c.ok))} ${p.gateChecks.makeCheckError || ''}`);
      if (p.gateChecks && !p.gateChecks.makeTestOk) lines.push(`  - make test FAIL: ${p.gateChecks.makeTestError}`);
      if (p.gcCheck && !p.gcCheck.ok) lines.push(`  - dual-GC FAIL: ${JSON.stringify(p.gcCheck.tests.filter((t) => !(t.buildOk && t.defaultGcOk && t.gc65536Ok)))}`);
    }
  }

  if (allSurvivors.length > 0) {
    lines.push('');
    lines.push(`## Surviving Mutants (${allSurvivors.length})`);
    lines.push('');
    lines.push(`| Package | File | ID | Fn | Line | Kind | Mutation | Source |`);
    lines.push(`|---|---|---:|---|---:|---|---|---|`);
    for (const s of allSurvivors) {
      const src = (s.source_line || '').replace(/\|/g, '\\|').trim().slice(0, 90);
      const mut = `\`${s.orig}\` -> \`${s.repl}\``.replace(/\|/g, '\\|');
      lines.push(`| \`${s.pkg}\` | \`${s.file}\` | #${s.id} | \`${s.fn}\` | L${s.line}:${s.col} | \`${s.kind}\` | ${mut} | \`${src}\` |`);
    }
  }

  if (allUnviables.length > 0) {
    lines.push('');
    lines.push(`## Unviable Mutants (${allUnviables.length})`);
    lines.push('');
    lines.push(`| Package | File | ID | Fn | Line | Kind | Mutation |`);
    lines.push(`|---|---|---:|---|---:|---|---|`);
    for (const u of allUnviables) {
      lines.push(`| \`${u.pkg}\` | \`${u.file}\` | #${u.id} | \`${u.fn}\` | L${u.line} | \`${u.kind}\` | \`${u.mutation}\` |`);
    }
  }

  lines.push('');
  return lines.join('\n');
}

async function runPool(items, concurrency, worker) {
  const results = new Array(items.length);
  let nextIdx = 0;
  const runners = [];
  const n = Math.max(1, Math.min(concurrency, items.length));
  for (let w = 0; w < n; w++) {
    runners.push((async () => {
      while (true) {
        const idx = nextIdx++;
        if (idx >= items.length) break;
        results[idx] = await worker(items[idx], idx);
      }
    })());
  }
  await Promise.all(runners);
  return results;
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const toolEnv = makeEnv();
  const stdlibMods = findStdlibModules(toolEnv.stdlib);

  let alienVersion = 'unknown';
  let pitVersion = 'unknown';
  try {
    alienVersion = execFileSync('alien', ['--version'], { env: toolEnv.env, encoding: 'utf8' }).trim();
  } catch { /* ignore */ }
  try {
    pitVersion = execFileSync(toolEnv.pitBin, ['version'], { env: toolEnv.env, encoding: 'utf8' }).trim();
  } catch { /* ignore */ }

  let workRoot = opts.repo;
  let gitCleanupDir = null;
  let resolvedGitRef = 'working-tree';

  try {
    const sha = execFileSync('git', ['-C', opts.repo, 'rev-parse', '--short', opts.gitRef || 'HEAD'], { encoding: 'utf8' }).trim();
    resolvedGitRef = opts.gitRef ? `${opts.gitRef} (${sha})` : `working-tree@${sha}`;
  } catch { /* ignore */ }

  if (opts.gitRef) {
    gitCleanupDir = fs.mkdtempSync(path.join(os.tmpdir(), 'alien-pit-gitref-'));
    execFileSync('sh', ['-c', `git -C "${opts.repo}" archive "${opts.gitRef}" | tar -x -C "${gitCleanupDir}"`]);
    workRoot = gitCleanupDir;
  }

  try {
    const pkgs = discoverPackages(workRoot, opts);
    if (pkgs.length === 0) {
      throw new Error('No packages matched filters.');
    }

    const t0 = Date.now();
    const pkgResults = await runPool(pkgs, opts.pkgConcurrency, (pkgName) =>
      processPackage(workRoot, pkgName, opts, toolEnv, stdlibMods),
    );

    const totalMutants = pkgResults.reduce((s, p) => s + p.totalMutants, 0);
    const totalKilled = pkgResults.reduce((s, p) => s + p.killed, 0);
    const totalTimeout = pkgResults.reduce((s, p) => s + p.timeout, 0);
    const totalSurvived = pkgResults.reduce((s, p) => s + p.survived, 0);
    const totalUnviable = pkgResults.reduce((s, p) => s + p.unviable, 0);
    const totalSuppressed = pkgResults.reduce((s, p) => s + p.suppressed, 0);
    const totalFlaky = pkgResults.reduce((s, p) => s + p.flaky, 0);
    const viable = totalMutants - totalUnviable;
    const scoreBps = viable === 0 ? 10000 : Math.floor(((totalKilled + totalTimeout) * 10000) / viable);
    const packagesPassed = pkgResults.filter((p) => p.pass).length;

    const summary = {
      generatedAt: new Date().toISOString(),
      gitRef: resolvedGitRef,
      elapsedMs: Date.now() - t0,
      toolchain: { alienVersion, pitVersion },
      config: {
        kinds: opts.kinds,
        kRuns: opts.kRuns,
        minScore: opts.minScore,
        maxUnviable: opts.maxUnviable,
        jobs: opts.jobs,
        pkgConcurrency: opts.pkgConcurrency,
        timeout: opts.timeout,
        schemata: opts.schemata,
        fullGate: opts.fullGate,
      },
      totals: {
        packagesTotal: pkgResults.length,
        packagesPassed,
        totalMutants,
        killed: totalKilled,
        timeout: totalTimeout,
        survived: totalSurvived,
        unviable: totalUnviable,
        suppressed: totalSuppressed,
        flaky: totalFlaky,
        scoreBps,
        scorePct: Number((scoreBps / 100).toFixed(2)),
      },
      packages: pkgResults,
    };

    const md = renderMarkdown(summary);
    if (opts.outDir) {
      fs.mkdirSync(opts.outDir, { recursive: true });
      fs.writeFileSync(path.join(opts.outDir, 'summary.json'), JSON.stringify(summary, null, 2) + '\n');
      fs.writeFileSync(path.join(opts.outDir, 'summary.md'), md);
    }
    if (opts.summaryJson) {
      fs.mkdirSync(path.dirname(opts.summaryJson), { recursive: true });
      fs.writeFileSync(opts.summaryJson, JSON.stringify(summary, null, 2) + '\n');
    }
    if (opts.summaryMd) {
      fs.mkdirSync(path.dirname(opts.summaryMd), { recursive: true });
      fs.writeFileSync(opts.summaryMd, md);
    }

    console.log(md);

    const allPass = packagesPassed === pkgResults.length;
    process.exit(allPass ? 0 : 1);
  } finally {
    if (gitCleanupDir) {
      fs.rmSync(gitCleanupDir, { recursive: true, force: true });
    }
  }
}

main().catch((err) => {
  console.error(err?.stack || String(err));
  process.exit(2);
});
