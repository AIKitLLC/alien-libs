#!/usr/bin/env node
/**
 * tools/check_pit_diff.mjs
 *
 * Zero-dependency Real K=2 Alien-PIT Diff Mutation Gate for AIKitLLC/alien-libs.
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

const MIN_SCORE_FLOOR_BPS = 9000;
const STANDARD_LOC_THRESHOLD = 1000;
const SELF_CHECK_PKG = 'perfguard';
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
    pkgs: [],
    files: [],
    jobs: Math.max(1, Math.min(8, os.cpus().length || 2)),
    minScoreBps: MIN_SCORE_FLOOR_BPS,
    timeoutSec: 10,
    alienPit: '',
    selfCheck: false,
    json: false,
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
    else if (a === '--pkg') {
      for (const p of next().split(',')) if (p.trim()) opts.pkgs.push(p.trim());
    } else if (a === '--file') opts.files.push(next().trim());
    else if (a === '--jobs') opts.jobs = Number.parseInt(next(), 10);
    else if (a === '--min-score') opts.minScoreBps = Number.parseInt(next(), 10);
    else if (a === '--timeout') opts.timeoutSec = Number.parseInt(next(), 10);
    else if (a === '--alien-pit') opts.alienPit = path.resolve(next());
    else if (a === '--self-check') opts.selfCheck = true;
    else if (a === '--json') opts.json = true;
    else if (a === '--help' || a === '-h') {
      console.log(`Usage: node tools/check_pit_diff.mjs [options]
  --repo <dir>         Repository root (default: repo containing this script)
  --base <ref>         Base git ref for PR diff discovery (auto-set from BASE_SHA on PR)
  --head <ref>         Head git ref (default: HEAD or HEAD_SHA on PR)
  --pkg <a,b>          Run K=2 alien-pit on all lib/**/*.aln of named package(s)
  --file <relpath>     Run K=2 alien-pit on explicit package lib .aln target
  --jobs <N>           Parallel worker count (default: min(8, nproc))
  --min-score <bps>    Minimum score gate in bps (default: 9000; cannot be < 9000)
  --timeout <sec>      Per-mutant test timeout in seconds (default: 10)
  --alien-pit <path>   Explicit path to alien-pit binary
  --self-check         Force fast K=2 self-check on perfguard
  --json               Emit structured JSON report`);
      process.exit(0);
    } else {
      throw new Error(`Unknown argument: ${a}`);
    }
  }
  if (!Number.isInteger(opts.jobs) || opts.jobs < 1 || opts.jobs > 64) {
    throw new Error(`Invalid --jobs: ${opts.jobs}`);
  }
  if (!Number.isInteger(opts.minScoreBps) || opts.minScoreBps < MIN_SCORE_FLOOR_BPS || opts.minScoreBps > 10000) {
    throw new Error(`--min-score must be in [${MIN_SCORE_FLOOR_BPS}, 10000] (fail-closed; got ${opts.minScoreBps})`);
  }
  return opts;
}

function makeToolEnv(explicitAlienPit) {
  const home = os.homedir();
  const alienBinDir = path.join(home, '.alien', 'bin');
  const stdlib = process.env.STDLIB || path.join(home, '.alien', 'lib');
  const env = {
    ...process.env,
    PATH: `${alienBinDir}:${process.env.PATH || '/usr/bin:/bin'}`,
    STDLIB: stdlib,
  };
  const alienExe = fs.existsSync(path.join(alienBinDir, 'alien')) ? path.join(alienBinDir, 'alien') : 'alien';
  const alienPitExe = explicitAlienPit
    || (fs.existsSync(path.join(alienBinDir, 'alien-pit')) ? path.join(alienBinDir, 'alien-pit') : 'alien-pit');

  const verRes = spawnSync(alienPitExe, ['version'], { env, encoding: 'utf8', timeout: 10000 });
  if (verRes.status !== 0) {
    throw new Error(`alien-pit not executable at "${alienPitExe}": ${(verRes.stderr || verRes.stdout || '').trim()}`);
  }
  return { env, stdlib, alienExe, alienPitExe, alienPitVersion: (verRes.stdout || '').trim() };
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

function walkAlnFiles(dir, out) {
  if (!fs.existsSync(dir)) return;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) walkAlnFiles(full, out);
    else if (ent.isFile() && ent.name.endsWith('.aln')) out.push(full);
  }
}

function discoverPackageLibs(repo, pkgRel) {
  const files = [];
  walkAlnFiles(path.join(repo, pkgRel, 'lib'), files);
  return files.map((f) => path.relative(repo, f)).sort();
}

function discoverPackageTests(repo, pkgRel) {
  const pkgAbs = path.join(repo, pkgRel);
  const files = [];
  walkAlnFiles(path.join(pkgAbs, 'tests'), files);
  return files.map((f) => path.relative(pkgAbs, f)).sort();
}

function resolvePkgForFile(relFile, diskPackages) {
  for (const [folder, pkgRel] of diskPackages.entries()) {
    if (relFile.startsWith(`${pkgRel}/`)) return { folder, pkgRel };
  }
  return null;
}

function loadBaseRegistryMap(repo, base) {
  const res = spawnSync('git', ['show', `${base}:registry/registry.json`], {
    cwd: repo,
    encoding: 'utf8',
    maxBuffer: 16 * 1024 * 1024,
  });
  if (res.status !== 0) return new Map();
  try {
    const reg = JSON.parse(res.stdout);
    return new Map((reg.packages || []).map((p) => [p.folder, p]));
  } catch {
    return new Map();
  }
}

function discoverDiffLibTargets(repo, base, head, headRegMap, diskPackages) {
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
  if (res.status !== 0) {
    throw new Error(`git diff failed for ${base}..${head}: ${(res.stderr || '').trim()}`);
  }
  const targets = new Set();
  const fullPkgs = new Set();

  for (const line of res.stdout.split(/\r?\n/)) {
    const rel = line.trim();
    if (!rel) continue;
    const owner = resolvePkgForFile(rel, diskPackages);
    if (!owner) continue;
    const sub = rel.slice(owner.pkgRel.length + 1);
    if (/^lib\/.+\.aln$/.test(sub)) {
      if (fs.existsSync(path.join(repo, rel))) targets.add(rel);
    } else if (/^(?:tests\/.+\.aln|Makefile)$/.test(sub)) {
      fullPkgs.add(owner.folder);
    }
  }

  const baseRegMap = loadBaseRegistryMap(repo, base);
  for (const [pkg, headEntry] of headRegMap.entries()) {
    if (!diskPackages.has(pkg)) continue;
    const baseEntry = baseRegMap.get(pkg);
    const newlyGated = headEntry.pit_gated === true && baseEntry?.pit_gated !== true;
    const bpsIncreased =
      headEntry.pit_gated === true
      && typeof headEntry.alien_pit_bps === 'number'
      && (typeof baseEntry?.alien_pit_bps !== 'number' || headEntry.alien_pit_bps > baseEntry.alien_pit_bps);
    if (newlyGated || bpsIncreased) fullPkgs.add(pkg);
  }

  for (const pkg of fullPkgs) {
    const pkgRel = diskPackages.get(pkg);
    if (!pkgRel) continue;
    for (const lib of discoverPackageLibs(repo, pkgRel)) targets.add(lib);
  }

  return [...targets].sort();
}

function shQuote(s) {
  return `'${String(s).replace(/'/g, `'\\''`)}'`;
}

function buildCommandsForPkg(repo, pkgRel, testRelPaths, toolEnv) {
  const pkgDir = path.join(repo, pkgRel);
  const mkPath = path.join(pkgDir, 'Makefile');
  const mkText = fs.existsSync(mkPath) ? fs.readFileSync(mkPath, 'utf8') : '';

  const buildParts = ['mkdir -p build'];
  const runParts = [];

  for (let i = 0; i < testRelPaths.length; i++) {
    const rel = testRelPaths[i];
    const testBase = path.basename(rel);
    const hasNonStrictLine = mkText
      .split(/\r?\n/)
      .some((l) => l.includes(testBase) && l.includes('alien') && !l.includes('--strict-types'));
    const strictFlag = hasNonStrictLine ? '' : '--strict-types ';
    const outBin = `build/pit_t_${i}`;
    buildParts.push(
      `${shQuote(toolEnv.alienExe)} -O1 ${strictFlag}--lib-dir lib --lib-dir ${shQuote(toolEnv.stdlib)} --file ${shQuote(rel)} --bin ${shQuote(outBin)}`,
    );
    runParts.push(`./${outBin}`);
  }

  return { buildCmd: buildParts.join(' && '), testCmd: runParts.join(' && ') };
}

function copyPkgToTemp(srcPkgDir) {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'alien-pit-stage-'));
  fs.cpSync(srcPkgDir, tmpDir, {
    recursive: true,
    filter: (src) => {
      const base = path.basename(src);
      return base !== '.git' && base !== 'build' && base !== 'node_modules';
    },
  });
  return tmpDir;
}

function survivorKey(m) {
  return `${m.id}:${m.kind}:${m.line}:${m.col}:${m.fn}`;
}

function runSinglePitPass(repo, pkgRel, targetRelToPkg, kinds, cmds, opts, toolEnv, passIdx) {
  const stageDir = copyPkgToTemp(path.join(repo, pkgRel));
  const reportFile = path.join(stageDir, `pit_k${passIdx}.json`);
  try {
    const args = [
      'run',
      '--target',
      targetRelToPkg,
      '--build-cmd',
      cmds.buildCmd,
      '--test-cmd',
      cmds.testCmd,
      '--kinds',
      kinds,
      '--jobs',
      String(opts.jobs),
      '--timeout',
      String(opts.timeoutSec),
      '--stage-dir',
      '.',
      '--stage-exclude',
      '.git,build',
      '--quiet',
      '--json',
      reportFile,
    ];
    const res = spawnSync(toolEnv.alienPitExe, args, {
      cwd: stageDir,
      env: toolEnv.env,
      encoding: 'utf8',
      timeout: 600000,
      maxBuffer: 32 * 1024 * 1024,
    });
    if (!fs.existsSync(reportFile)) {
      return {
        ok: false,
        error: `alien-pit K=${passIdx} produced no JSON report (exit=${res.status}): ${(res.stderr || res.stdout || '').trim().slice(0, 400)}`,
      };
    }
    const report = JSON.parse(fs.readFileSync(reportFile, 'utf8'));
    if (res.status !== 0 && res.status !== 2) {
      return {
        ok: false,
        error: `alien-pit K=${passIdx} exited ${res.status}: ${(res.stderr || res.stdout || '').trim().slice(0, 400)}`,
        report,
      };
    }
    return { ok: true, report };
  } finally {
    fs.rmSync(stageDir, { recursive: true, force: true });
  }
}

function symmetricDiffCount(setA, setB) {
  let diff = 0;
  for (const x of setA) if (!setB.has(x)) diff++;
  for (const x of setB) if (!setA.has(x)) diff++;
  return diff;
}

function loadRegistryMap(repo) {
  const regPath = path.join(repo, 'registry', 'registry.json');
  if (!fs.existsSync(regPath)) return new Map();
  try {
    const reg = JSON.parse(fs.readFileSync(regPath, 'utf8'));
    return new Map((reg.packages || []).map((p) => [p.folder, p]));
  } catch {
    return new Map();
  }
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

function resolveSelfCheckTarget(diskPackages) {
  const pkgRel = diskPackages.get(SELF_CHECK_PKG);
  if (!pkgRel) throw new Error(`Self-check package "${SELF_CHECK_PKG}" not found on disk`);
  return `${pkgRel}/lib/${SELF_CHECK_PKG}.aln`;
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  const eff = resolveEffectiveDiffRefs(opts.repo, opts.base, opts.head);
  opts.base = eff.base;
  opts.head = eff.head;
  const toolEnv = makeToolEnv(opts.alienPit);
  const diskPackages = discoverDiskPackages(opts.repo);
  const regMap = loadRegistryMap(opts.repo);

  let mode = 'self-check';
  let targets = [];

  if (opts.selfCheck) {
    mode = 'self-check';
    targets = [resolveSelfCheckTarget(diskPackages)];
  } else if (opts.pkgs.length > 0 || opts.files.length > 0) {
    mode = 'explicit';
    const set = new Set();
    for (const rawPkg of opts.pkgs) {
      const folder = rawPkg.replace(/\/+$/, '').split('/').pop();
      const pkgRel = diskPackages.get(folder);
      if (!pkgRel) throw new Error(`Unknown package "${rawPkg}" in ${opts.repo}`);
      for (const lib of discoverPackageLibs(opts.repo, pkgRel)) set.add(lib);
    }
    for (const f of opts.files) {
      const rel = path.isAbsolute(f) ? path.relative(opts.repo, f) : f;
      if (!fs.existsSync(path.join(opts.repo, rel))) throw new Error(`Target file not found: ${rel}`);
      set.add(rel);
    }
    targets = [...set].sort();
  } else if (opts.base) {
    const diffTargets = discoverDiffLibTargets(opts.repo, opts.base, opts.head, regMap, diskPackages);
    if (diffTargets.length > 0) {
      mode = 'pr-diff';
      targets = diffTargets;
    } else {
      mode = 'pr-self-check';
      targets = [resolveSelfCheckTarget(diskPackages)];
    }
  } else {
    mode = 'main-self-check';
    targets = [resolveSelfCheckTarget(diskPackages)];
  }

  const results = [];
  const failures = [];
  const pkgStats = new Map();

  for (const relLib of targets) {
    const owner = resolvePkgForFile(relLib, diskPackages);
    if (!owner) {
      failures.push({ target: relLib, reasons: ['cannot resolve owning package directory'] });
      continue;
    }
    const { folder: pkg, pkgRel } = owner;
    const targetRelToPkg = path.relative(path.join(opts.repo, pkgRel), path.join(opts.repo, relLib));
    const absLib = path.join(opts.repo, relLib);
    const loc = fs.readFileSync(absLib, 'utf8').split(/\r?\n/).length;
    const kinds = loc <= STANDARD_LOC_THRESHOLD ? 'all' : 'standard';

    const tests = discoverPackageTests(opts.repo, pkgRel);
    if (tests.length === 0) {
      failures.push({ target: relLib, reasons: [`no test files found under ${pkgRel}/tests/`] });
      continue;
    }
    const cmds = buildCommandsForPkg(opts.repo, pkgRel, tests, toolEnv);

    const k1 = runSinglePitPass(opts.repo, pkgRel, targetRelToPkg, kinds, cmds, opts, toolEnv, 1);
    const k2 = k1.ok
      ? runSinglePitPass(opts.repo, pkgRel, targetRelToPkg, kinds, cmds, opts, toolEnv, 2)
      : { ok: false, error: 'skipped after K=1 failure' };

    const targetReasons = [];
    if (!k1.ok) targetReasons.push(k1.error);
    if (!k2.ok) targetReasons.push(k2.error);

    let entry = { pkg, pkgRel, target: relLib, loc, kinds, tests, ok: false, reasons: targetReasons };

    if (k1.ok && k2.ok) {
      const r1 = k1.report;
      const r2 = k2.report;
      const s1 = new Set((r1.survived_mutants || []).map(survivorKey));
      const s2 = new Set((r2.survived_mutants || []).map(survivorKey));
      const flakySurvivors = symmetricDiffCount(s1, s2);
      const flakyMeta = (r1.score_bps !== r2.score_bps || r1.total !== r2.total || r1.unviable !== r2.unviable) ? 1 : 0;
      const flaky = flakySurvivors + flakyMeta;
      const measuredBps = Math.min(r1.score_bps, r2.score_bps);
      const unviable = Math.max(r1.unviable || 0, r2.unviable || 0);

      if ((r1.total || 0) <= 0 || (r2.total || 0) <= 0) targetReasons.push(`zero mutants discovered (total=${r1.total})`);
      if (measuredBps < opts.minScoreBps) {
        targetReasons.push(`score_bps ${measuredBps} < required ${opts.minScoreBps} (killed=${r1.killed}+${r1.timeout}/${r1.total}, survived=${r1.survived})`);
      }
      if (unviable > 0) targetReasons.push(`unviable=${unviable} > 0`);
      if (flaky > 0) targetReasons.push(`K1 vs K2 non-deterministic (flaky=${flaky}, k1_bps=${r1.score_bps}, k2_bps=${r2.score_bps})`);

      const pkgLibs = discoverPackageLibs(opts.repo, pkgRel);
      const regEntry = regMap.get(pkg);
      if (pkgLibs.length === 1 && regEntry && regEntry.pit_gated === true && typeof regEntry.alien_pit_bps === 'number') {
        if (regEntry.alien_pit_bps > measuredBps) {
          targetReasons.push(`registry inflation: registry.json declares alien_pit_bps=${regEntry.alien_pit_bps} > live measured ${measuredBps}`);
        }
      }

      if (!pkgStats.has(pkg)) pkgStats.set(pkg, { allLibsCount: pkgLibs.length, measuredLibs: 0, killedPlusTimeout: 0, total: 0 });
      const ps = pkgStats.get(pkg);
      ps.measuredLibs += 1;
      ps.killedPlusTimeout += Math.min((r1.killed || 0) + (r1.timeout || 0), (r2.killed || 0) + (r2.timeout || 0));
      ps.total += Math.max(r1.total || 0, r2.total || 0);

      entry = {
        pkg,
        pkgRel,
        target: relLib,
        loc,
        kinds,
        tests,
        total: r1.total,
        k1_score_bps: r1.score_bps,
        k2_score_bps: r2.score_bps,
        score_bps: measuredBps,
        killed: r1.killed,
        timeout: r1.timeout,
        survived: r1.survived,
        unviable,
        flaky,
        k1_elapsed_ms: r1.elapsed_ms,
        k2_elapsed_ms: r2.elapsed_ms,
        ok: targetReasons.length === 0,
        reasons: targetReasons,
      };
    }

    results.push(entry);
    if (!entry.ok) failures.push({ target: relLib, reasons: entry.reasons });
  }

  for (const [pkg, ps] of pkgStats.entries()) {
    if (ps.allLibsCount > 1 && ps.measuredLibs === ps.allLibsCount && ps.total > 0) {
      const combinedBps = Math.floor((ps.killedPlusTimeout * 10000) / ps.total);
      const regEntry = regMap.get(pkg);
      if (regEntry && regEntry.pit_gated === true && typeof regEntry.alien_pit_bps === 'number') {
        if (regEntry.alien_pit_bps > combinedBps) {
          failures.push({
            target: `${pkg} (combined ${ps.measuredLibs} libs)`,
            reasons: [`registry inflation: registry.json declares alien_pit_bps=${regEntry.alien_pit_bps} > live combined ${combinedBps}`],
          });
        }
      }
    }
  }

  const allOk = failures.length === 0 && results.length > 0;
  const output = { ok: allOk, mode, alien_pit_version: toolEnv.alienPitVersion, min_score_bps: opts.minScoreBps, jobs: opts.jobs, results, failures };

  if (opts.json) {
    console.log(JSON.stringify(output, null, 2));
  } else {
    console.log(`[pit-diff-gate] mode=${mode} tool="${toolEnv.alienPitVersion}" targets=${targets.length} jobs=${opts.jobs} min_score=${opts.minScoreBps} bps`);
    for (const r of results) {
      if (typeof r.score_bps === 'number') {
        console.log(
          `  [${r.ok ? 'PASS' : 'FAIL'}] ${r.target} (${r.loc} LOC, --kinds ${r.kinds}): K1=${r.k1_score_bps} K2=${r.k2_score_bps} bps (killed=${r.killed}+${r.timeout}/${r.total}, surv=${r.survived}, unv=${r.unviable}, flaky=${r.flaky}, ${r.k1_elapsed_ms}+${r.k2_elapsed_ms} ms)`,
        );
      } else {
        console.log(`  [FAIL] ${r.target} (${r.loc} LOC, --kinds ${r.kinds}): execution error`);
      }
      for (const reason of r.reasons) console.error(`    -> ${reason}`);
    }
    for (const f of failures) {
      if (!results.some((r) => r.target === f.target)) console.error(`  [FAIL] ${f.target}: ${f.reasons.join('; ')}`);
    }
    console.log(allOk ? '[PASS] PIT Diff Mutation Gate' : '[FAIL] PIT Diff Mutation Gate');
  }

  process.exit(allOk ? 0 : 1);
}

main();
