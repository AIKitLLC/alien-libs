#!/usr/bin/env node
/**
 * tools/check_hygiene_static.mjs
 *
 * Zero-dependency Hygiene, Benchmark SKY Integrity, Formatting, Zero-Import Leaf Purity,
 * New-Package / No-Downgrade Registry Contract, and Alien v0.1.2 Forward-ABI Gate.
 * Supports both Option B (`<group>/<pkg>/alien.sexp`) and legacy (`<pkg>/alien.sexp`) layouts.
 */

import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEFAULT_REPO = path.resolve(__dirname, '..');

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

// One-way digest of private-org identifier (8 lowercase ASCII chars); never stored in plaintext.
const PRIVATE_TOKEN_LEN = 8;
const PRIVATE_TOKEN_FNV1A = 0xdaf58064;
const PRIVATE_TOKEN_SHA256 = '7affd1ebb17a38209e671ee71c01cdb065a70b60bb387b4ef58d0568b60723fd';

// Dynamically built regexes so this scanner scans itself cleanly without self-triggering.
const HYGIENE_RULES = [
  { id: 'macos_user_path', desc: 'macOS local user path', re: new RegExp('/' + 'Users/[a-zA-Z0-9._-]+') },
  { id: 'linux_home_path', desc: 'Linux non-runner home path', re: new RegExp('/' + 'home/(?!runner/)[a-zA-Z0-9._-]+') },
  {
    id: 'internal_swarm_handle',
    desc: 'internal swarm handle',
    re: new RegExp('@(?:' + 'alien' + '-opt-[a-z0-9_-]+|' + 'indep' + '-reviewer|' + 'merge' + '-shepherd)\\b', 'i'),
  },
  { id: 'secret_ghp', desc: 'GitHub classic token prefix', re: new RegExp('(?<![A-Za-z0-9_])' + 'gh' + 'p_[A-Za-z0-9_]*') },
  { id: 'secret_github_pat', desc: 'GitHub fine-grained PAT prefix', re: new RegExp('(?<![A-Za-z0-9_])' + 'github' + '_pat_[A-Za-z0-9_]*') },
  { id: 'secret_sk', desc: 'sk- API key prefix', re: new RegExp('(?<![A-Za-z0-9_-])' + 'sk' + '-[A-Za-z0-9]{20,}') },
  { id: 'secret_aiza', desc: 'Google API key prefix', re: new RegExp('(?<![A-Za-z0-9_])' + 'AI' + 'za[0-9A-Za-z_-]{35}') },
];

// Exact (relPath:sha256(trimmedLine)) baseline for pre-existing main anchor/test-fixture lines.
// Applies ONLY to whole-repo scan of unchanged legacy lines — NEVER to PR diff added lines.
const LEGACY_HYGIENE_LINE_DIGESTS = new Set([
  'security-governance/hybridbridge/lib/hybridbridge.aln:60812cd4addbafc264c54e6ed40a93f2fea586475b2e352b5dce35a1ae745300',
  'security-governance/hybridbridge/tests/hybridbridge_test.aln:739e5afd141791123ada706adeb8891d188af269a7cdfb002d428656e789421e',
  'security-governance/hybridbridge/tests/hybridbridge_test.aln:8bdff0777679ddd2ac6a370f6efd2845d945fd7956d8e747a9972b3ba46a99b8',
  'security-governance/hybridbridge/tests/hybridbridge_test.aln:8ed0a7ccd0f1dd30a8014ccf209b9e4607b5ec4f4e0aa87c49055c0e666dead6',
  'security-governance/redact/lib/redact/secret_scan.aln:7bc762b2c6e5d0c40d78919591ac208f3c7bc9e429c434548f2beb3d2582d157',
  'security-governance/redact/lib/redact/secret_scan.aln:9bed50858bc540507464512fd0135e709506ee43fea12c11ebd2578a9e394538',
  'security-governance/redact/tests/leaf_test.aln:011c1ebd43f656debda2b643695337dcfccb302ef2e5939cfd398909096b6625',
  'security-governance/redact/tests/leaf_test.aln:8cdd6de2555c774dccdcb72cd5aa769f666d3c69543d8fbc066559a25a20e61d',
  'security-governance/redact/tests/leaf_test.aln:9712510a4f9462c69a77bb40eb7399817f9649fcca3bb92985872167f48154df',
  'security-governance/redact/tests/leaf_test.aln:b74d2bc54c15504cfe9de3e9e15c2f2fc79702a745605cdce3c3e050cdbecdfc',
  'security-governance/redact/vectors/redact.jsonl:64cd47e171844b00e954a02a3aec68376d0ee9b95b75138f98a68a102a71bddd',
  'tools/bench_perf_mem.mjs:3392082e8d821a4d5a1836d518c444d9ad98898bf55ce7904e9a5eaa52c91cec',
  'vitals/downstream_pinning_matrix.md:984e4441059f43cbf0b639a4012a3079391a07521e68ac75e189dd82be4f9739',
]);

const SHA_JSON_KEYS = new Set([
  'commit',
  'git_sha',
  'gitsha',
  'head_sha',
  'headsha',
  'base_sha',
  'basesha',
  'git_commit',
  'gitcommit',
  'repo_sha',
  'reposha',
  'source_commit',
  'sourcecommit',
  'head_commit',
  'headcommit',
  'base_git_ref',
  'basegitref',
  'git_ref',
  'gitref',
]);

function sha256Hex(data) {
  return createHash('sha256').update(data).digest('hex');
}

function containsPrivateOrgToken(line) {
  if (line.length < PRIVATE_TOKEN_LEN) return false;
  const lower = line.toLowerCase();
  const n = lower.length;
  for (let i = 0; i <= n - PRIVATE_TOKEN_LEN; i++) {
    let h = 0x811c9dc5;
    let asciiAlpha = true;
    for (let j = 0; j < PRIVATE_TOKEN_LEN; j++) {
      const c = lower.charCodeAt(i + j);
      if (c < 97 || c > 122) {
        asciiAlpha = false;
        break;
      }
      h ^= c;
      h = Math.imul(h, 0x01000193) >>> 0;
    }
    if (asciiAlpha && h === PRIVATE_TOKEN_FNV1A) {
      if (sha256Hex(lower.slice(i, i + PRIVATE_TOKEN_LEN)) === PRIVATE_TOKEN_SHA256) return true;
    }
  }
  return false;
}

function scanLineHygiene(line) {
  const hits = [];
  for (const rule of HYGIENE_RULES) {
    if (rule.re.test(line)) hits.push(rule.id);
  }
  if (containsPrivateOrgToken(line)) hits.push('private_org_repo');
  return hits;
}

function parseArgs(argv) {
  const opts = {
    repo: DEFAULT_REPO,
    base: process.env.GITHUB_EVENT_NAME === 'pull_request' ? (process.env.BASE_SHA || '') : '',
    head: process.env.GITHUB_EVENT_NAME === 'pull_request' ? (process.env.HEAD_SHA || 'HEAD') : 'HEAD',
    v012Dir: process.env.ALIEN_V012_DIR || '',
    requireV012: false,
    skipV012: false,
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
    else if (a === '--v012-dir') opts.v012Dir = path.resolve(next());
    else if (a === '--require-v012') opts.requireV012 = true;
    else if (a === '--skip-v012') opts.skipV012 = true;
    else if (a === '--json') opts.json = true;
    else if (a === '--help' || a === '-h') {
      console.log(`Usage: node tools/check_hygiene_static.mjs [options]
  --repo <dir>       Repository root (default: repo containing this script)
  --base <ref>       Base git ref for PR diff checks (auto-set from BASE_SHA on pull_request)
  --head <ref>       Head git ref (default: HEAD or HEAD_SHA on pull_request)
  --v012-dir <dir>   Path to Alien v0.1.2 install root containing bin/ and lib/
  --require-v012     Fail closed if Alien v0.1.2 toolchain is unavailable
  --skip-v012        Skip Alien v0.1.2 forward-ABI check (local diagnostics only)
  --json             Emit structured JSON summary`);
      process.exit(0);
    } else {
      throw new Error(`Unknown argument: ${a}`);
    }
  }
  return opts;
}

function gitRun(repo, args, { allowFail = false } = {}) {
  const res = spawnSync('git', args, { cwd: repo, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  if (res.status !== 0 && !allowFail) {
    throw new Error(`git ${args.join(' ')} failed (${res.status}): ${(res.stderr || '').trim()}`);
  }
  return res;
}

function gitDiffFiles(repo, base, head, filterArgs = []) {
  let res = gitRun(repo, ['diff', '--name-only', ...filterArgs, `${base}...${head}`], { allowFail: true });
  if (res.status !== 0) {
    res = gitRun(repo, ['diff', '--name-only', ...filterArgs, `${base}..${head}`], { allowFail: true });
  }
  if (res.status !== 0) return [];
  return res.stdout.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
}

function gitDiffUnified(repo, base, head) {
  let res = gitRun(repo, ['diff', '-U0', '--no-color', `${base}...${head}`], { allowFail: true });
  if (res.status !== 0) {
    res = gitRun(repo, ['diff', '-U0', '--no-color', `${base}..${head}`], { allowFail: true });
  }
  return res.status === 0 ? res.stdout : '';
}

function isBinaryBuffer(buf) {
  const limit = Math.min(8192, buf.length);
  for (let i = 0; i < limit; i++) {
    if (buf[i] === 0) return true;
  }
  return false;
}

/**
 * Discovers all packages on disk, supporting both Option B (`<group>/<pkg>/alien.sexp`)
 * and legacy top-level (`<pkg>/alien.sexp`) layouts. Returns `Map<folder, relPath>`.
 */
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

function checkHygiene(repo, base, head) {
  const failures = [];
  const trackedFiles = gitRun(repo, ['ls-files', '-z']).stdout.split('\0').filter(Boolean);
  let scannedFiles = 0;

  for (const rel of trackedFiles) {
    const abs = path.join(repo, rel);
    if (!fs.existsSync(abs) || !fs.lstatSync(abs).isFile()) continue;
    const buf = fs.readFileSync(abs);
    if (isBinaryBuffer(buf)) continue;
    scannedFiles++;
    const lines = buf.toString('utf8').split(/\r?\n/);
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const hits = scanLineHygiene(line);
      if (hits.length === 0) continue;
      const key = `${rel}:${sha256Hex(line.trim())}`;
      if (LEGACY_HYGIENE_LINE_DIGESTS.has(key)) continue;
      failures.push({ scope: 'tracked', file: rel, line: i + 1, rules: hits, snippet: line.trim().slice(0, 140) });
    }
  }

  let diffAddedChecked = 0;
  if (base) {
    const patch = gitDiffUnified(repo, base, head);
    let curFile = '';
    let curLine = 0;
    for (const raw of patch.split(/\r?\n/)) {
      if (raw.startsWith('+++ b/')) {
        curFile = raw.slice(6);
      } else if (raw.startsWith('@@ ')) {
        const m = /\+(\d+)/.exec(raw);
        curLine = m ? Number.parseInt(m[1], 10) : 0;
      } else if (raw.startsWith('+') && !raw.startsWith('+++')) {
        diffAddedChecked++;
        const content = raw.slice(1);
        const hits = scanLineHygiene(content);
        if (hits.length > 0) {
          failures.push({ scope: 'pr-diff', file: curFile, line: curLine, rules: hits, snippet: content.trim().slice(0, 140) });
        }
        curLine++;
      }
    }
  }

  return { ok: failures.length === 0, scannedFiles, diffAddedChecked, failures };
}

function isExternalRepoField(repoField) {
  if (typeof repoField !== 'string') return false;
  const s = repoField.trim();
  if (!s) return false;
  const ghUrl = /github\.com\/([A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+)/i.exec(s);
  if (ghUrl) return ghUrl[1].replace(/\.git$/i, '').toLowerCase() !== 'aikitllc/alien-libs';
  if (/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(s)) return s.toLowerCase() !== 'aikitllc/alien-libs';
  return false;
}

function isExternalMdShaContext(line, matchIndex) {
  const before = line.slice(Math.max(0, matchIndex - 120), matchIndex);
  if (/AIKitLLC\/alien-libs/i.test(before)) return false;

  const ghUrls = [...before.matchAll(/github\.com\/([A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+)/gi)];
  if (ghUrls.length > 0) {
    const last = ghUrls[ghUrls.length - 1][1].replace(/\.git$/i, '').toLowerCase();
    if (last !== 'aikitllc/alien-libs') return true;
  }

  const upstreamExt = /\b(?:upstream|external\s+repo|source\s+repo)\s+`?([A-Za-z][A-Za-z0-9_-]+\/[A-Za-z][A-Za-z0-9_.-]+)`?[^`]{0,40}$/i.exec(before);
  if (upstreamExt) {
    const repo = upstreamExt[1].toLowerCase();
    if (repo !== 'aikitllc/alien-libs') return true;
  }
  return false;
}

function extractShasFromValue(val) {
  if (typeof val !== 'string') return [];
  const s = val.trim();
  if (/^[0-9a-f]{64}$/i.test(s)) return [];
  if (/^[0-9a-f]{7,40}$/i.test(s)) return [s.toLowerCase()];
  const out = [];
  for (const m of s.matchAll(/@([0-9a-f]{7,40})\b/gi)) if (m[1].length <= 40) out.push(m[1].toLowerCase());
  for (const m of s.matchAll(/\(([0-9a-f]{7,40})\)/gi)) if (m[1].length <= 40) out.push(m[1].toLowerCase());
  return out;
}

function walkBenchmarkDir(dir, out) {
  if (!fs.existsSync(dir)) return;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) walkBenchmarkDir(full, out);
    else if (ent.isFile() && (ent.name.endsWith('.md') || ent.name.endsWith('.json'))) out.push(full);
  }
}

function normalizePkgName(raw) {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim().replace(/\/+$/, '');
  const parts = trimmed.split('/');
  return parts[parts.length - 1] || '';
}

function checkBenchmarkSky(repo, diskPackages) {
  const benchDir = path.join(repo, 'benchmarks');
  const files = [];
  walkBenchmarkDir(benchDir, files);
  const shaChecks = [];
  const pkgChecks = [];
  const failures = [];
  const shaCache = new Map();

  function verifyCommitSha(sha, source, context) {
    if (!shaCache.has(sha)) {
      const res = gitRun(repo, ['cat-file', '-e', `${sha}^{commit}`], { allowFail: true });
      shaCache.set(sha, res.status === 0);
    }
    const exists = shaCache.get(sha);
    shaChecks.push({ sha, source, context, exists });
    if (!exists) failures.push({ kind: 'phantom_sha', file: source, sha, context });
  }

  function verifyClaimedPkg(pkgRaw, source, context) {
    const pkg = normalizePkgName(pkgRaw);
    if (!pkg || !PKG_NAME_RE.test(pkg)) return;
    const exists = diskPackages.has(pkg);
    pkgChecks.push({ pkg, source, context, exists });
    if (!exists) failures.push({ kind: 'phantom_package', file: source, pkg, context });
  }

  for (const abs of files) {
    const rel = path.relative(repo, abs);
    const txt = fs.readFileSync(abs, 'utf8');

    if (rel.endsWith('.json')) {
      let data;
      try {
        data = JSON.parse(txt);
      } catch (err) {
        failures.push({ kind: 'invalid_json', file: rel, error: String(err.message || err) });
        continue;
      }

      const walkShas = (node, nodePath) => {
        if (!node || typeof node !== 'object') return;
        if (Array.isArray(node)) {
          for (let i = 0; i < node.length; i++) walkShas(node[i], `${nodePath}[${i}]`);
          return;
        }
        const repoField = node.repo || node.repository || node.source_repo || node.sourceRepo || node.url || '';
        const externalObj = typeof repoField === 'string' && isExternalRepoField(repoField);
        for (const [k, v] of Object.entries(node)) {
          const kl = k.toLowerCase();
          if (!externalObj && SHA_JSON_KEYS.has(kl) && typeof v === 'string') {
            for (const sha of extractShasFromValue(v)) {
              verifyCommitSha(sha, rel, `${nodePath ? nodePath + '.' : ''}${k}=${v}`);
            }
          } else if (v && typeof v === 'object') {
            walkShas(v, nodePath ? `${nodePath}.${k}` : k);
          }
        }
      };
      walkShas(data, '');

      if (Array.isArray(data.packages)) {
        for (const item of data.packages) {
          if (item && typeof item === 'object') {
            const p = item.package || item.pkg || item.folder;
            if (p) verifyClaimedPkg(p, rel, 'packages[]');
          } else if (typeof item === 'string') {
            verifyClaimedPkg(item, rel, 'packages[]');
          }
        }
      } else if (data.packages && typeof data.packages === 'object') {
        for (const k of Object.keys(data.packages)) verifyClaimedPkg(k, rel, 'packages{}');
      }
      if (Array.isArray(data.methodology?.shippedPackages)) {
        for (const item of data.methodology.shippedPackages) {
          if (item?.pkg) verifyClaimedPkg(item.pkg, rel, 'methodology.shippedPackages[]');
        }
      }
      if (Array.isArray(data.shippedLeavesMeasured)) {
        for (const item of data.shippedLeavesMeasured) {
          if (item?.pkg) verifyClaimedPkg(item.pkg, rel, 'shippedLeavesMeasured[]');
        }
      }
      if (Array.isArray(data.mainPackagesPerfSnapshot?.packages)) {
        for (const item of data.mainPackagesPerfSnapshot.packages) {
          if (item?.pkg) verifyClaimedPkg(item.pkg, rel, 'mainPackagesPerfSnapshot.packages[]');
        }
      }
      if (Array.isArray(data.scaling)) {
        for (const item of data.scaling) {
          if (item?.package) verifyClaimedPkg(item.package, rel, 'scaling[]');
        }
      }
      if (Array.isArray(data.targets)) {
        for (const item of data.targets) {
          if (!item || typeof item !== 'object') continue;
          const kind = String(item.kind || '').toLowerCase();
          if (kind === 'aikitllc' || kind === 'alien' || kind === 'alien-lib' || kind === 'local') {
            const p = item.pkg || item.folder || item.id || item.name;
            if (p) verifyClaimedPkg(p, rel, `targets[kind=${item.kind}]`);
          }
        }
      }
    } else if (rel.endsWith('.md')) {
      const lines = txt.split(/\r?\n/);
      const mdPatterns = [
        /\bcommit\s*:?\s*(?:\*\*|\*|__|_)?\s*[: ]+\s*(?:\*\*|\*)?`([0-9a-f]{7,40})`/gi,
        /\bSHA\s*:?\s*(?:\*\*|\*|__|_)?\s*[: ]+\s*(?:\*\*|\*)?`([0-9a-f]{7,40})`/gi,
        /Repository\s*\/\s*SHA[^`]*`AIKitLLC\/alien-libs`[^`]*@[^`]*`([0-9a-f]{7,40})`/gi,
        /(?:Git\s*Ref|Base\s*Ref)[^`]*`[^`]*(?:@|\()([0-9a-f]{7,40})\)?`/gi,
        /\bmain\s*@\s*`?([0-9a-f]{7,40})`?/gi,
      ];
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        const seen = new Set();
        for (const re of mdPatterns) {
          re.lastIndex = 0;
          for (const m of line.matchAll(re)) {
            if (isExternalMdShaContext(line, m.index ?? 0)) continue;
            const sha = m[1].toLowerCase();
            if (sha.length >= 7 && sha.length <= 40 && !seen.has(sha)) {
              seen.add(sha);
              verifyCommitSha(sha, rel, `L${i + 1}: ${line.trim().slice(0, 120)}`);
            }
          }
        }
      }
    }
  }

  return {
    ok: failures.length === 0,
    filesChecked: files.length,
    shasVerified: shaChecks.length,
    packagesVerified: pkgChecks.length,
    failures,
  };
}

function resolveAlienTool(binName) {
  const homeBin = path.join(os.homedir(), '.alien', 'bin', binName);
  if (fs.existsSync(homeBin)) return homeBin;
  return binName;
}

function checkFormatting(repo) {
  const alienFmt = resolveAlienTool('alien-fmt');
  const alnFiles = gitRun(repo, ['ls-files', '*.aln']).stdout.split(/\r?\n/).filter(Boolean);
  const failures = [];

  for (const rel of alnFiles) {
    const abs = path.join(repo, rel);
    if (!fs.existsSync(abs)) continue;
    const res = spawnSync(alienFmt, ['--check', abs], { cwd: repo, encoding: 'utf8', timeout: 30000 });
    if (res.status !== 0) {
      failures.push({ file: rel, detail: (res.stderr || res.stdout || `exit ${res.status}`).trim().slice(0, 200) });
    }
  }

  return { ok: failures.length === 0, checked: alnFiles.length, legacyWarnings: [], failures };
}

function checkZeroImportLeaves(repo, diskPackages) {
  const alienExe = resolveAlienTool('alien');
  const pkgRelSet = new Set(diskPackages.values());
  const allAln = gitRun(repo, ['ls-files', '*.aln']).stdout.split(/\r?\n/).filter(Boolean).sort();
  const libFiles = allAln.filter((rel) => {
    const idx = rel.indexOf('/lib/');
    if (idx <= 0) return false;
    return pkgRelSet.has(rel.slice(0, idx));
  });

  const leaves = [];
  const failures = [];
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'alien-leaf-iso-'));

  try {
    for (const rel of libFiles) {
      const abs = path.join(repo, rel);
      if (!fs.existsSync(abs)) continue;
      const src = fs.readFileSync(abs, 'utf8');
      if (/^\s*\(import\s/m.test(src)) continue;
      leaves.push(rel);
      const isoDir = fs.mkdtempSync(path.join(tmpDir, 'mod-'));
      const isoFile = path.join(isoDir, path.basename(rel));
      fs.copyFileSync(abs, isoFile);
      const res = spawnSync(
        alienExe,
        ['--file', isoFile, '--check-only', '--caps', 'none', '--strict-types'],
        { cwd: isoDir, encoding: 'utf8', timeout: 30000 },
      );
      if (res.status !== 0) {
        failures.push({ file: rel, detail: (res.stderr || res.stdout || `exit ${res.status}`).trim().slice(0, 240) });
      }
    }
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }

  return { ok: failures.length === 0, checked: leaves.length, failures };
}

function checkNewPackageRegistry(repo, base, head, diskPackages) {
  if (!base) {
    return { ok: true, skipped: true, newPackages: [], checkedExistingPit: 0, failures: [] };
  }
  const failures = [];
  const regPath = path.join(repo, 'registry', 'registry.json');
  if (!fs.existsSync(regPath)) {
    return { ok: false, skipped: false, newPackages: [], checkedExistingPit: 0, failures: [{ pkg: '<repo>', reason: 'registry/registry.json missing' }] };
  }
  const headReg = JSON.parse(fs.readFileSync(regPath, 'utf8'));
  const headRegMap = new Map((headReg.packages || []).map((p) => [p.folder, p]));

  const baseRegMap = new Map();
  const baseRegShow = gitRun(repo, ['show', `${base}:registry/registry.json`], { allowFail: true });
  if (baseRegShow.status === 0) {
    try {
      const baseReg = JSON.parse(baseRegShow.stdout);
      for (const p of baseReg.packages || []) {
        if (p?.folder) baseRegMap.set(p.folder, p);
      }
    } catch {
      // Base had malformed registry; fall through.
    }
  }

  const baseDiskFolders = new Set();
  const baseTreeRes = gitRun(repo, ['ls-tree', '-r', '--name-only', base], { allowFail: true });
  if (baseTreeRes.status === 0) {
    for (const f of baseTreeRes.stdout.split(/\r?\n/)) {
      const m = /^(?:[a-z][a-z0-9_-]{0,31}\/)?([a-z][a-z0-9_-]{0,31})\/alien\.sexp$/.exec(f.trim());
      if (m) baseDiskFolders.add(m[1]);
    }
  }

  let checkedExistingPit = 0;
  for (const [pkg, baseEntry] of baseRegMap.entries()) {
    if (baseEntry.pit_gated !== true) continue;
    if (!diskPackages.has(pkg)) continue;
    checkedExistingPit++;
    const headEntry = headRegMap.get(pkg);
    if (!headEntry) {
      failures.push({ pkg, reason: 'previously pit_gated package removed from registry/registry.json while still on disk' });
      continue;
    }
    if (headEntry.pit_gated !== true) {
      failures.push({ pkg, reason: `pit_gated downgrade forbidden (was true, got ${JSON.stringify(headEntry.pit_gated)})` });
    }
    if (typeof headEntry.alien_pit_bps !== 'number' || headEntry.alien_pit_bps < 9000) {
      failures.push({ pkg, reason: `pit_gated package alien_pit_bps downgraded below 9000 (got ${JSON.stringify(headEntry.alien_pit_bps)})` });
    }
    if (headEntry.unviable !== 0) {
      failures.push({ pkg, reason: `pit_gated package unviable must remain 0 (got ${JSON.stringify(headEntry.unviable)})` });
    }
  }

  const newPkgs = new Set();
  for (const folder of headRegMap.keys()) {
    if (baseRegShow.status === 0 && !baseRegMap.has(folder)) newPkgs.add(folder);
  }
  for (const folder of diskPackages.keys()) {
    if (baseTreeRes.status === 0 && !baseDiskFolders.has(folder)) newPkgs.add(folder);
  }

  const sortedNew = [...newPkgs].sort();
  for (const pkg of sortedNew) {
    const entry = headRegMap.get(pkg);
    if (!entry) {
      failures.push({ pkg, reason: 'new package missing from registry/registry.json' });
    } else {
      if (entry.pit_gated !== true) failures.push({ pkg, reason: `pit_gated must be true (got ${JSON.stringify(entry.pit_gated)})` });
      if (typeof entry.alien_pit_bps !== 'number' || entry.alien_pit_bps < 9000) {
        failures.push({ pkg, reason: `alien_pit_bps must be >= 9000 (got ${JSON.stringify(entry.alien_pit_bps)})` });
      }
      if (entry.unviable !== 0) failures.push({ pkg, reason: `unviable must be 0 (got ${JSON.stringify(entry.unviable)})` });
    }
    const pkgRel = diskPackages.get(pkg) || pkg;
    for (const lic of ['LICENSE-MIT', 'LICENSE-APACHE']) {
      const licPath = path.join(repo, pkgRel, lic);
      if (!fs.existsSync(licPath) || fs.statSync(licPath).size < 100) {
        failures.push({ pkg, reason: `missing or empty ${pkgRel}/${lic}` });
      }
    }
  }

  return { ok: failures.length === 0, skipped: false, newPackages: sortedNew, checkedExistingPit, failures };
}

function resolveV012Install(explicitDir) {
  const candidates = [];
  if (explicitDir) candidates.push(explicitDir);
  candidates.push(path.join(os.homedir(), '.alien'));
  for (const dir of candidates) {
    const alienBin = path.join(dir, 'bin', 'alien');
    const libDir = path.join(dir, 'lib');
    if (!fs.existsSync(alienBin) || !fs.existsSync(libDir)) continue;
    const res = spawnSync(alienBin, ['--version'], { encoding: 'utf8', timeout: 10000 });
    const ver = (res.stdout || '').trim();
    if (res.status === 0 && /\bv?0\.1\.2\b/.test(ver)) {
      return { root: dir, binDir: path.join(dir, 'bin'), libDir, version: ver };
    }
  }
  return null;
}

function checkForwardAbiV012(repo, base, head, diskPackages, v012Dir, requireV012) {
  const install = resolveV012Install(v012Dir);
  if (!install) {
    if (requireV012) {
      return { ok: false, version: 'missing', tested: [], failures: [{ pkg: '<toolchain>', detail: 'Alien v0.1.2 not found (--require-v012 set)' }] };
    }
    return { ok: true, skipped: true, version: 'unavailable', tested: [], failures: [] };
  }

  const abiPath = path.join(repo, 'registry', 'alien_abi.json');
  let legacyV011Only = new Set(['flowmatch', 'rope']);
  if (fs.existsSync(abiPath)) {
    try {
      const abi = JSON.parse(fs.readFileSync(abiPath, 'utf8'));
      if (abi.legacyVersionNotes && typeof abi.legacyVersionNotes === 'object') {
        legacyV011Only = new Set(Object.keys(abi.legacyVersionNotes));
      }
    } catch {
      // keep default
    }
  }

  // Build reverse lookup relPath -> folder
  const pkgEntries = [...diskPackages.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  let targets = [];
  if (base) {
    const touchedFiles = gitDiffFiles(repo, base, head);
    const touchedPkgs = new Set();
    for (const f of touchedFiles) {
      for (const [folder, relPath] of pkgEntries) {
        if (f === relPath || f.startsWith(`${relPath}/`)) {
          touchedPkgs.add(folder);
          break;
        }
      }
    }
    targets = [...touchedPkgs].sort();
    if (targets.length === 0) {
      targets = ['perfguard', 'regcheck'].filter((p) => diskPackages.has(p));
    }
  } else {
    targets = pkgEntries.map(([folder]) => folder).filter((p) => !legacyV011Only.has(p));
  }

  const fakeHome = fs.mkdtempSync(path.join(os.tmpdir(), 'alien-v012-home-'));
  const failures = [];
  const passed = [];
  try {
    fs.symlinkSync(install.root, path.join(fakeHome, '.alien'));
    const env = {
      ...process.env,
      HOME: fakeHome,
      STDLIB: install.libDir,
      PATH: `${install.binDir}:${process.env.PATH || '/usr/bin:/bin'}`,
    };
    const verifyRes = spawnSync(path.join(fakeHome, '.alien', 'bin', 'alien'), ['--version'], { env, encoding: 'utf8' });
    const verifiedVer = (verifyRes.stdout || '').trim();
    if (!/\bv?0\.1\.2\b/.test(verifiedVer)) {
      throw new Error(`Expected alien v0.1.2 under isolated HOME, got: ${verifiedVer}`);
    }

    for (const pkg of targets) {
      const pkgRel = diskPackages.get(pkg) || pkg;
      const res = spawnSync('make', ['-C', pkgRel, `STDLIB=${install.libDir}`, 'test'], {
        cwd: repo,
        env,
        encoding: 'utf8',
        timeout: 120000,
        maxBuffer: 16 * 1024 * 1024,
      });
      if (res.status === 0) passed.push(pkg);
      else failures.push({ pkg: pkgRel, detail: (res.stderr || res.stdout || `exit ${res.status}`).trim().slice(-300) });
    }
  } finally {
    fs.rmSync(fakeHome, { recursive: true, force: true });
  }

  return {
    ok: failures.length === 0,
    skipped: false,
    version: install.version,
    legacySkipped: base ? [] : [...legacyV011Only].sort(),
    tested: targets,
    passedCount: passed.length,
    failures,
  };
}

function resolveEffectiveDiffRefs(repo, base, head) {
  if (!base) return { base: '', head: head || 'HEAD' };
  const p2 = gitRun(repo, ['rev-parse', '--verify', 'HEAD^2'], { allowFail: true });
  const hRes = gitRun(repo, ['rev-parse', '--verify', head || 'HEAD'], { allowFail: true });
  if (p2.status === 0 && hRes.status === 0 && p2.stdout.trim() === hRes.stdout.trim()) {
    const p1 = gitRun(repo, ['rev-parse', '--verify', 'HEAD^1'], { allowFail: true });
    if (p1.status === 0 && p1.stdout.trim()) return { base: p1.stdout.trim(), head: 'HEAD' };
  }
  return { base, head: head || 'HEAD' };
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  const eff = resolveEffectiveDiffRefs(opts.repo, opts.base, opts.head);
  opts.base = eff.base;
  opts.head = eff.head;
  const diskPackages = discoverDiskPackages(opts.repo);

  const hygiene = checkHygiene(opts.repo, opts.base, opts.head);
  const sky = checkBenchmarkSky(opts.repo, diskPackages);
  const fmt = checkFormatting(opts.repo);
  const leaves = checkZeroImportLeaves(opts.repo, diskPackages);
  const newPkgReg = checkNewPackageRegistry(opts.repo, opts.base, opts.head, diskPackages);
  const forwardAbi = opts.skipV012
    ? { ok: true, skipped: true, version: 'skipped', tested: [], failures: [] }
    : checkForwardAbiV012(opts.repo, opts.base, opts.head, diskPackages, opts.v012Dir, opts.requireV012);

  const allOk = hygiene.ok && sky.ok && fmt.ok && leaves.ok && newPkgReg.ok && forwardAbi.ok;
  const report = {
    ok: allOk,
    repo: opts.repo,
    base: opts.base || null,
    head: opts.head,
    diskPackageCount: diskPackages.size,
    checks: { hygiene, sky, fmt, leaves, newPkgReg, forwardAbi },
  };

  if (opts.json) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(`[hygiene] ${hygiene.ok ? 'PASS' : 'FAIL'} (tracked=${hygiene.scannedFiles}, diff_added=${hygiene.diffAddedChecked}, violations=${hygiene.failures.length})`);
    for (const f of hygiene.failures.slice(0, 20)) console.error(`  FAIL [${f.scope}] ${f.file}:${f.line} (${f.rules.join(',')}): ${f.snippet}`);
    if (hygiene.failures.length > 20) console.error(`  ... and ${hygiene.failures.length - 20} more hygiene violations`);

    console.log(`[benchmark-sky] ${sky.ok ? 'PASS' : 'FAIL'} (files=${sky.filesChecked}, shas=${sky.shasVerified}, pkgs=${sky.packagesVerified}, violations=${sky.failures.length})`);
    for (const f of sky.failures.slice(0, 20)) console.error(`  FAIL [${f.kind}] ${f.file}: ${f.sha || f.pkg || f.error} (${f.context || ''})`);

    console.log(`[alien-fmt] ${fmt.ok ? 'PASS' : 'FAIL'} (checked=${fmt.checked}, legacy_baseline=0, violations=${fmt.failures.length})`);
    for (const f of fmt.failures) console.error(`  FAIL ${f.file}: ${f.detail}`);

    console.log(`[zero-import-leaves] ${leaves.ok ? 'PASS' : 'FAIL'} (checked=${leaves.checked}, violations=${leaves.failures.length})`);
    for (const f of leaves.failures) console.error(`  FAIL ${f.file}: ${f.detail}`);

    console.log(`[new-pkg-registry] ${newPkgReg.ok ? 'PASS' : 'FAIL'} (${newPkgReg.skipped ? 'push-mode' : `new_pkgs=${newPkgReg.newPackages.length}, existing_pit=${newPkgReg.checkedExistingPit}`}, violations=${newPkgReg.failures.length})`);
    for (const f of newPkgReg.failures) console.error(`  FAIL ${f.pkg}: ${f.reason}`);

    console.log(
      `[forward-abi-v0.1.2] ${forwardAbi.ok ? 'PASS' : 'FAIL'} (${forwardAbi.skipped ? 'skipped' : `ver=${forwardAbi.version}, tested=${forwardAbi.tested.length}, passed=${forwardAbi.passedCount}`}, violations=${forwardAbi.failures.length})`,
    );
    for (const f of forwardAbi.failures) console.error(`  FAIL ${f.pkg}: ${f.detail}`);

    console.log(allOk ? '[PASS] Hygiene, SKY & Static Contract Gate' : '[FAIL] Hygiene, SKY & Static Contract Gate');
  }

  process.exit(allOk ? 0 : 1);
}

main();
