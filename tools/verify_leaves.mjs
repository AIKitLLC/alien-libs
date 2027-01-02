#!/usr/bin/env node
/**
 * tools/verify_leaves.mjs -- Pure-Alien Leaf Purity, Format, Make, Triple-GC & Hygiene Auditor
 *
 * Audits every `.aln` file across all discovered `<pkg>/alien.sexp` packages (or `--pkg` subset):
 *   1. `alien-fmt --check` across all `lib/` and `tests/` `.aln` files
 *   2. Isolated leaf purity check (`alien --check-only --caps none --strict-types`):
 *      - Zero-import leaves (both `lib/<pkg>/*.aln` and standalone `lib/<pkg>.aln`) are copied ALONE
 *        to a fresh temporary directory with ZERO `--lib-dir` flags.
 *      - Stdlib-only leaves are copied ALONE to a fresh temporary directory with ONLY `--lib-dir $STDLIB`.
 *      - Package facades / internal-composition modules are verified in an isolated staged copy with
 *        `--lib-dir lib --lib-dir $STDLIB` and checked for ZERO cross-package imports.
 *   3. `make -C <staged-pkg> check && make -C <staged-pkg> test`
 *   4. Triple-GC execution of every `-O2` compiled test binary under:
 *      - default GC
 *      - `--gc-size 65536`
 *      - `--gc-size 16384`
 *   5. Repo & package hygiene: 0 host-home path leaks, 0 cross-folder imports, required metadata files,
 *      and `pit-ignore` pragma inventory.
 *
 * Never edits any package source files; all checks execute in private temporary directories.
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
    pkgConcurrency: 4,
    skipGc: false,
    skipMake: false,
    allowGc16kFail: false,
    timeoutMs: 30000,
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
    } else if (a === '--pkg-concurrency') opts.pkgConcurrency = Number.parseInt(next(), 10);
    else if (a === '--timeout-ms') opts.timeoutMs = Number.parseInt(next(), 10);
    else if (a === '--skip-gc') opts.skipGc = true;
    else if (a === '--skip-make') opts.skipMake = true;
    else if (a === '--allow-gc16k-fail') opts.allowGc16kFail = true;
    else if (a === '--json') opts.jsonOut = path.resolve(next());
    else if (a === '--md') opts.mdOut = path.resolve(next());
    else if (a === '--help' || a === '-h') {
      console.log(`Usage: node tools/verify_leaves.mjs [options]
  --repo <dir>             Repository root (default: parent of tools/)
  --git-ref <ref>          Audit clean snapshot from git archive <ref>
  --pkg <a,b>              Only audit selected package(s) (repeatable)
  --exclude-pkg <a,b>      Exclude selected package(s) (repeatable)
  --pkg-concurrency <N>    Packages audited in parallel (default: 4)
  --timeout-ms <ms>        Per-test binary timeout in ms (default: 30000)
  --skip-gc                Skip Triple-GC test binary execution
  --skip-make              Skip make check && make test
  --allow-gc16k-fail       Report --gc-size 16384 failures without failing exit status
  --json <path>            Write JSON report
  --md <path>              Write Markdown report`);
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
      if (esc) esc = false;
      else if (ch === '\\') esc = true;
      else if (ch === '"') {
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

function copyPkgToTemp(pkgDir, pkgName) {
  const tmpBase = fs.mkdtempSync(path.join(os.tmpdir(), `alien-verify-leaf-${pkgName}-`));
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

function scanHostPathLeaks(pkgDir) {
  const hostPrefix = '/' + 'Us' + 'ers/';
  const hostPathRe = new RegExp(`${hostPrefix}[A-Za-z0-9._-]+/`);
  const leaks = [];
  const walk = (d) => {
    for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
      if (entry.name === 'build' || entry.name === '.git') continue;
      const full = path.join(d, entry.name);
      if (entry.isDirectory()) {
        walk(full);
      } else if (entry.isFile()) {
        const ext = path.extname(entry.name);
        if (['.aln', '.sexp', '.md', '.jsonl', '.txt', '.json', '.mjs', '.js', '.toml', ''].includes(ext)) {
          const text = fs.readFileSync(full, 'utf8');
          const lines = text.split(/\r?\n/);
          for (let i = 0; i < lines.length; i++) {
            if (hostPathRe.test(lines[i])) {
              leaks.push({
                file: path.relative(pkgDir, full).replace(/\\/g, '/'),
                line: i + 1,
              });
            }
          }
        }
      }
    }
  };
  walk(pkgDir);
  return leaks;
}

function countLoc(filePath) {
  const text = fs.readFileSync(filePath, 'utf8');
  if (!text) return 0;
  return text.split(/\r?\n/).length - (text.endsWith('\n') ? 1 : 0);
}

async function auditPackage(rootDir, pkgName, opts, toolEnv, stdlibMods) {
  const pkgDir = path.join(rootDir, pkgName);
  const { tmpBase, stageDir } = copyPkgToTemp(pkgDir, pkgName);

  try {
    const requiredFiles = ['LICENSE-MIT', 'LICENSE-APACHE', 'alien.sexp', 'README.md', 'Makefile'];
    const missingFiles = requiredFiles.filter((f) => !fs.existsSync(path.join(stageDir, f)));
    const hostPathLeaks = scanHostPathLeaks(stageDir);

    const libFiles = walkAln(path.join(stageDir, 'lib'));
    const testFiles = walkAln(path.join(stageDir, 'tests'));
    const allAln = [...libFiles, ...testFiles];

    // 1. Format check across all lib/ and tests/ .aln files
    const fmtFailures = [];
    for (const f of allAln) {
      const res = await runCmdAsync('alien-fmt', ['--check', f], { cwd: stageDir, env: toolEnv.env });
      if (res.code !== 0) {
        fmtFailures.push(path.relative(stageDir, f).replace(/\\/g, '/'));
      }
    }

    // 2. Leaf purity & isolated standalone compilation + cross-folder import audit + pragma inventory
    const crossFolderImports = [];
    const pitIgnorePragmas = [];
    const leafAudits = [];

    for (const lf of libFiles) {
      const rel = path.relative(stageDir, lf).replace(/\\/g, '/');
      const imps = extractImports(lf);
      const loc = countLoc(lf);
      const ownImports = [];
      const stdlibImports = [];
      const illegalImports = [];

      for (const imp of imps) {
        const isOwn = imp === pkgName || imp.startsWith(`${pkgName}.`);
        const isStd = stdlibMods.has(imp);
        if (isOwn) ownImports.push(imp);
        else if (isStd) stdlibImports.push(imp);
        else {
          illegalImports.push(imp);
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

      let kind;
      let checkOk = false;
      let checkError = null;
      let checkMs = 0;

      if (imps.length === 0) {
        kind = 'zero-import-leaf';
        const isoDir = fs.mkdtempSync(path.join(os.tmpdir(), 'alien-iso-leaf-'));
        try {
          const dst = path.join(isoDir, path.basename(lf));
          fs.copyFileSync(lf, dst);
          const res = await runCmdAsync(
            'alien',
            ['--check-only', '--caps', 'none', '--strict-types', '--file', dst],
            { cwd: isoDir, env: toolEnv.env },
          );
          checkOk = res.code === 0;
          checkMs = res.elapsedMs;
          if (!checkOk) checkError = (res.stderr || res.stdout).trim().slice(0, 300);
        } finally {
          fs.rmSync(isoDir, { recursive: true, force: true });
        }
      } else if (ownImports.length === 0 && illegalImports.length === 0) {
        kind = 'stdlib-only-leaf';
        const isoDir = fs.mkdtempSync(path.join(os.tmpdir(), 'alien-iso-stdleaf-'));
        try {
          const dst = path.join(isoDir, path.basename(lf));
          fs.copyFileSync(lf, dst);
          const res = await runCmdAsync(
            'alien',
            ['--check-only', '--caps', 'none', '--strict-types', '--lib-dir', toolEnv.stdlib, '--file', dst],
            { cwd: isoDir, env: toolEnv.env },
          );
          checkOk = res.code === 0;
          checkMs = res.elapsedMs;
          if (!checkOk) checkError = (res.stderr || res.stdout).trim().slice(0, 300);
        } finally {
          fs.rmSync(isoDir, { recursive: true, force: true });
        }
      } else {
        kind = rel === `lib/${pkgName}.aln` ? 'package-facade' : 'internal-composed';
        const res = await runCmdAsync(
          'alien',
          ['--check-only', '--caps', 'none', '--strict-types', '--lib-dir', 'lib', '--lib-dir', toolEnv.stdlib, '--file', rel],
          { cwd: stageDir, env: toolEnv.env },
        );
        checkOk = res.code === 0 && illegalImports.length === 0;
        checkMs = res.elapsedMs;
        if (res.code !== 0) checkError = (res.stderr || res.stdout).trim().slice(0, 300);
        else if (illegalImports.length > 0) checkError = `cross-folder imports: ${illegalImports.join(', ')}`;
      }

      leafAudits.push({
        file: rel,
        loc,
        kind,
        imports: imps,
        ownImports,
        stdlibImports,
        illegalImports,
        checkOk,
        checkMs,
        checkError,
      });
    }

    // 3. `make check` and `make test` in isolated staged copy
    let makeCheck = { skipped: opts.skipMake, ok: true, elapsedMs: 0, error: null };
    let makeTest = { skipped: opts.skipMake, ok: true, elapsedMs: 0, error: null };
    if (!opts.skipMake) {
      const cRes = await runCmdAsync('make', ['-C', stageDir, 'check'], { env: toolEnv.env });
      makeCheck = {
        skipped: false,
        ok: cRes.code === 0,
        elapsedMs: cRes.elapsedMs,
        error: cRes.code === 0 ? null : (cRes.stderr || cRes.stdout).trim().slice(0, 300),
      };
      const tRes = await runCmdAsync('make', ['-C', stageDir, 'test'], { env: toolEnv.env });
      makeTest = {
        skipped: false,
        ok: tRes.code === 0,
        elapsedMs: tRes.elapsedMs,
        error: tRes.code === 0 ? null : (tRes.stderr || tRes.stdout).trim().slice(0, 300),
      };
    }

    // 4. Triple-GC execution (`default`, `--gc-size 65536`, `--gc-size 16384`) on all -O2 test binaries
    const gcTests = [];
    let defaultGcAllOk = true;
    let gc65536AllOk = true;
    let gc16384AllOk = true;
    if (!opts.skipGc) {
      const buildDir = path.join(stageDir, 'build_triple_gc');
      fs.mkdirSync(buildDir, { recursive: true });
      for (let i = 0; i < testFiles.length; i++) {
        const rel = path.relative(stageDir, testFiles[i]).replace(/\\/g, '/');
        const binPath = path.join(buildDir, `test_${i}_o2`);
        const buildRes = await runCmdAsync(
          'alien',
          ['-O2', '--strict-types', '--lib-dir', 'lib', '--lib-dir', toolEnv.stdlib, '--file', rel, '--bin', binPath],
          { cwd: stageDir, env: toolEnv.env },
        );
        if (buildRes.code !== 0) {
          defaultGcAllOk = false;
          gc65536AllOk = false;
          gc16384AllOk = false;
          gcTests.push({
            testFile: rel,
            buildOk: false,
            defaultGcOk: false,
            gc65536Ok: false,
            gc16384Ok: false,
            error: (buildRes.stderr || buildRes.stdout).trim().slice(0, 300),
          });
          continue;
        }
        const defRes = await runCmdAsync(binPath, [], { cwd: stageDir, env: toolEnv.env, timeoutMs: opts.timeoutMs });
        const gc64Res = await runCmdAsync(binPath, ['--gc-size', '65536'], { cwd: stageDir, env: toolEnv.env, timeoutMs: opts.timeoutMs });
        const gc16Res = await runCmdAsync(binPath, ['--gc-size', '16384'], { cwd: stageDir, env: toolEnv.env, timeoutMs: opts.timeoutMs });

        const defOk = defRes.code === 0;
        const gc64Ok = gc64Res.code === 0;
        const gc16Ok = gc16Res.code === 0;
        if (!defOk) defaultGcAllOk = false;
        if (!gc64Ok) gc65536AllOk = false;
        if (!gc16Ok) gc16384AllOk = false;

        const errs = [];
        if (!defOk) errs.push(`default(${defRes.code}): ${(defRes.stderr || defRes.stdout).trim().slice(0, 120)}`);
        if (!gc64Ok) errs.push(`gc64k(${gc64Res.code}): ${(gc64Res.stderr || gc64Res.stdout).trim().slice(0, 120)}`);
        if (!gc16Ok) errs.push(`gc16k(${gc16Res.code}): ${(gc16Res.stderr || gc16Res.stdout).trim().slice(0, 120)}`);

        gcTests.push({
          testFile: rel,
          buildOk: true,
          buildMs: buildRes.elapsedMs,
          defaultGcOk: defOk,
          defaultGcMs: defRes.elapsedMs,
          gc65536Ok: gc64Ok,
          gc65536Ms: gc64Res.elapsedMs,
          gc16384Ok: gc16Ok,
          gc16384Ms: gc16Res.elapsedMs,
          error: errs.length > 0 ? errs.join(' | ') : null,
        });
      }
    }

    const fmtOk = fmtFailures.length === 0;
    const purityOk = leafAudits.every((l) => l.checkOk) && crossFolderImports.length === 0;
    const hygieneOk = missingFiles.length === 0 && crossFolderImports.length === 0 && hostPathLeaks.length === 0;
    const gcGateOk = defaultGcAllOk && gc65536AllOk && (opts.allowGc16kFail || gc16384AllOk);
    const pass = fmtOk && purityOk && hygieneOk && makeCheck.ok && makeTest.ok && gcGateOk;

    return {
      pkg: pkgName,
      pass,
      libFilesCount: libFiles.length,
      testFilesCount: testFiles.length,
      zeroImportLeafCount: leafAudits.filter((l) => l.kind === 'zero-import-leaf').length,
      stdlibLeafCount: leafAudits.filter((l) => l.kind === 'stdlib-only-leaf').length,
      facadeCount: leafAudits.filter((l) => l.kind === 'package-facade' || l.kind === 'internal-composed').length,
      totalLibLoc: leafAudits.reduce((s, l) => s + l.loc, 0),
      fmtOk,
      fmtFailures,
      purityOk,
      leafAudits,
      hygieneOk,
      missingFiles,
      crossFolderImports,
      hostPathLeaks,
      pitIgnorePragmas,
      makeCheck,
      makeTest,
      tripleGc: {
        skipped: opts.skipGc,
        defaultGcOk: defaultGcAllOk,
        gc65536Ok: gc65536AllOk,
        gc16384Ok: gc16384AllOk,
        allOk: defaultGcAllOk && gc65536AllOk && gc16384AllOk,
        tests: gcTests,
      },
    };
  } finally {
    fs.rmSync(tmpBase, { recursive: true, force: true });
  }
}

async function runPool(items, concurrency, worker) {
  const results = new Array(items.length);
  let nextIdx = 0;
  const n = Math.max(1, Math.min(concurrency, items.length));
  await Promise.all(
    Array.from({ length: n }, async () => {
      while (true) {
        const idx = nextIdx++;
        if (idx >= items.length) break;
        results[idx] = await worker(items[idx], idx);
      }
    }),
  );
  return results;
}

function renderMarkdown(report) {
  const lines = [];
  lines.push('# Pure-Alien Leaf Purity, Format, Make & Triple-GC Verification');
  lines.push('');
  lines.push(`- **Generated**: ${report.generatedAt}`);
  lines.push(`- **Git Ref**: \`${report.gitRef}\``);
  lines.push(`- **Toolchain**: \`${report.toolchain.alienVersion}\``);
  lines.push(`- **Packages**: **${report.totals.packagesPassed}/${report.totals.packagesTotal}** PASS (${report.totals.totalLibFiles} lib files, ${report.totals.zeroImportLeaves} zero-import leaves, ${report.totals.stdlibLeaves} stdlib-only leaves, ${report.totals.totalLibLoc} total lib LOC)`);
  lines.push(`- **Gates**: fmt=${report.totals.fmtPassed}/${report.totals.packagesTotal} | purity=${report.totals.purityPassed}/${report.totals.packagesTotal} | make=${report.totals.makePassed}/${report.totals.packagesTotal} | GC(def/64k/16k)=${report.totals.gcDefaultPassed}/${report.totals.gc64kPassed}/${report.totals.gc16kPassed} of ${report.totals.packagesTotal} | host-leaks=${report.totals.totalHostLeaks} | cross-imports=${report.totals.totalCrossImports} | pit-pragmas=${report.totals.totalPitPragmas}`);
  lines.push('');
  lines.push('| Package | Libs (0-imp/std/fac) | LOC | Fmt | Purity | Make | GC def | GC 64K | GC 16K | Leaks | Pragmas | Status |');
  lines.push('|---|---:|---:|---|---|---|---|---|---|---:|---:|---|');
  for (const p of report.packages) {
    const gcD = p.tripleGc.skipped ? 'SKIP' : (p.tripleGc.defaultGcOk ? 'PASS' : 'FAIL');
    const gc64 = p.tripleGc.skipped ? 'SKIP' : (p.tripleGc.gc65536Ok ? 'PASS' : 'FAIL');
    const gc16 = p.tripleGc.skipped ? 'SKIP' : (p.tripleGc.gc16384Ok ? 'PASS' : 'FAIL');
    const mk = p.makeCheck.skipped ? 'SKIP' : ((p.makeCheck.ok && p.makeTest.ok) ? 'PASS' : 'FAIL');
    lines.push(
      `| \`${p.pkg}\` | ${p.libFilesCount} (${p.zeroImportLeafCount}/${p.stdlibLeafCount}/${p.facadeCount}) | ${p.totalLibLoc} | ${p.fmtOk ? 'PASS' : 'FAIL'} | ${p.purityOk ? 'PASS' : 'FAIL'} | ${mk} | ${gcD} | ${gc64} | ${gc16} | ${p.hostPathLeaks.length} | ${p.pitIgnorePragmas.length} | ${p.pass ? 'PASS' : 'FAIL'} |`,
    );
  }

  const failed = report.packages.filter((p) => !p.pass || !p.tripleGc.allOk);
  if (failed.length > 0) {
    lines.push('');
    lines.push('## Findings / Failures');
    lines.push('');
    for (const p of failed) {
      lines.push(`- \`${p.pkg}\`:`);
      if (!p.fmtOk) lines.push(`  - fmt FAIL: ${p.fmtFailures.join(', ')}`);
      if (!p.purityOk) {
        for (const l of p.leafAudits.filter((x) => !x.checkOk)) {
          lines.push(`  - purity FAIL \`${l.file}\` (${l.kind}): ${l.checkError}`);
        }
      }
      if (!p.hygieneOk) {
        lines.push(`  - hygiene FAIL: missing=${JSON.stringify(p.missingFiles)}, crossImports=${JSON.stringify(p.crossFolderImports)}, hostLeaks=${JSON.stringify(p.hostPathLeaks)}`);
      }
      if (!p.makeCheck.ok) lines.push(`  - make check FAIL: ${p.makeCheck.error}`);
      if (!p.makeTest.ok) lines.push(`  - make test FAIL: ${p.makeTest.error}`);
      if (!p.tripleGc.allOk) {
        for (const t of p.tripleGc.tests.filter((x) => !(x.buildOk && x.defaultGcOk && x.gc65536Ok && x.gc16384Ok))) {
          lines.push(`  - Triple-GC \`${t.testFile}\`: def=${t.defaultGcOk} 64k=${t.gc65536Ok} 16k=${t.gc16384Ok} err=${t.error}`);
        }
      }
    }
  }
  lines.push('');
  return lines.join('\n');
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const toolEnv = makeEnv();
  const stdlibMods = findStdlibModules(toolEnv.stdlib);

  let alienVersion = 'unknown';
  try {
    alienVersion = execFileSync('alien', ['--version'], { env: toolEnv.env, encoding: 'utf8' }).trim();
  } catch { /* ignore */ }

  let workRoot = opts.repo;
  let gitCleanupDir = null;
  let resolvedGitRef = 'working-tree';
  try {
    const sha = execFileSync('git', ['-C', opts.repo, 'rev-parse', '--short', opts.gitRef || 'HEAD'], { encoding: 'utf8' }).trim();
    resolvedGitRef = opts.gitRef ? `${opts.gitRef} (${sha})` : `working-tree@${sha}`;
  } catch { /* ignore */ }

  if (opts.gitRef) {
    gitCleanupDir = fs.mkdtempSync(path.join(os.tmpdir(), 'alien-verify-gitref-'));
    execFileSync('sh', ['-c', `git -C "${opts.repo}" archive "${opts.gitRef}" | tar -x -C "${gitCleanupDir}"`]);
    workRoot = gitCleanupDir;
  }

  try {
    const pkgs = discoverPackages(workRoot, opts);
    if (pkgs.length === 0) throw new Error('No packages matched filters.');

    const t0 = Date.now();
    const results = await runPool(pkgs, opts.pkgConcurrency, (pkgName) =>
      auditPackage(workRoot, pkgName, opts, toolEnv, stdlibMods),
    );

    const totals = {
      packagesTotal: results.length,
      packagesPassed: results.filter((r) => r.pass).length,
      totalLibFiles: results.reduce((s, r) => s + r.libFilesCount, 0),
      zeroImportLeaves: results.reduce((s, r) => s + r.zeroImportLeafCount, 0),
      stdlibLeaves: results.reduce((s, r) => s + r.stdlibLeafCount, 0),
      facades: results.reduce((s, r) => s + r.facadeCount, 0),
      totalLibLoc: results.reduce((s, r) => s + r.totalLibLoc, 0),
      fmtPassed: results.filter((r) => r.fmtOk).length,
      purityPassed: results.filter((r) => r.purityOk).length,
      makePassed: results.filter((r) => r.makeCheck.ok && r.makeTest.ok).length,
      gcDefaultPassed: results.filter((r) => r.tripleGc.defaultGcOk).length,
      gc64kPassed: results.filter((r) => r.tripleGc.gc65536Ok).length,
      gc16kPassed: results.filter((r) => r.tripleGc.gc16384Ok).length,
      totalHostLeaks: results.reduce((s, r) => s + r.hostPathLeaks.length, 0),
      totalCrossImports: results.reduce((s, r) => s + r.crossFolderImports.length, 0),
      totalPitPragmas: results.reduce((s, r) => s + r.pitIgnorePragmas.length, 0),
    };

    const report = {
      generatedAt: new Date().toISOString(),
      gitRef: resolvedGitRef,
      elapsedMs: Date.now() - t0,
      toolchain: { alienVersion },
      config: {
        skipGc: opts.skipGc,
        skipMake: opts.skipMake,
        allowGc16kFail: opts.allowGc16kFail,
      },
      totals,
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
    process.exit(totals.packagesPassed === totals.packagesTotal ? 0 : 1);
  } finally {
    if (gitCleanupDir) fs.rmSync(gitCleanupDir, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error(err?.stack || String(err));
  process.exit(2);
});
