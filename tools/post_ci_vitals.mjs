#!/usr/bin/env node
/**
 * tools/post_ci_vitals.mjs
 *
 * Automated, tamper-proof CI Vitals measurer & idempotent GitHub comment upserter (#8033 SKY).
 * Zero external dependencies (pure Node 22 ESM).
 *
 * Architecture:
 *   - Detects modified packages across BOTH flat (`<pkg>/lib/**`, `<pkg>/alien.sexp`) and
 *     Option B 6-group (`<group>/<pkg>/lib/**`, `<group>/<pkg>/alien.sexp`) physical layouts.
 *   - Computes immutable `source_sha256` (bit-exact with `alien-libvitals`: single file direct SHA-256,
 *     multi-file sorted POSIX paths joined by 0x0a), `manifest_sha256`, and `pin_spec`.
 *   - Measures real CI Vitals via `tools/bench_perf_mem.mjs` (native `-O2 --strict-types`, 3+ runs,
 *     OS Peak RSS via `/usr/bin/time -v`/`-l`, `--gc-size 65536`, 3-size scaling where configured,
 *     binary size, `perfguard` budget gate) with a built-in fallback measurer for Option B nested paths.
 *   - Resolves target `[Vitals][<pkg>]` issue from PR Section 3 (`#<N>` verified against repo + title,
 *     or `AUTO` title auto-discovery on open repo issues; `push` to `main` uses `AUTO`).
 *   - Idempotently upserts `<!-- vitals-ci:v1 scope=pr-<N> pkg=<pkg> -->` (or `scope=main-<shortSha>`)
 *     on each target `[Vitals][<pkg>]` issue AND a combined summary comment on the PR itself,
 *     matching ONLY comments owned by the configured bot login to defeat comment-marker hijacking.
 *   - Fork-PR safe (runs on `pull_request`, NEVER `pull_request_target`): always writes full Vitals
 *     to `$GITHUB_STEP_SUMMARY` and optional `--summary-out`, and skips GitHub write APIs on fork PRs.
 */

import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import {
  detectModifiedPackages,
  findHostPathLeaks,
  getChangedFilesFromGit,
  parsePrSections,
  parseTargetVitalsRows,
} from './check_pr_governance.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEFAULT_REPO_ROOT = path.resolve(__dirname, '..');
const REPO_SLUG_RE = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/;
const ZERO_SHA = '0000000000000000000000000000000000000000';
const MIB = 1048576;

/**
 * Generates the canonical hidden HTML idempotency marker.
 */
export function buildVitalsMarker({ scope, pkg = null, isSummary = false }) {
  const safeScope = String(scope).replace(/[^A-Za-z0-9._-]/g, '');
  if (isSummary) {
    return `<!-- vitals-ci:v1 scope=${safeScope} summary -->`;
  }
  const safePkg = String(pkg).replace(/[^a-z0-9_-]/gi, '');
  return `<!-- vitals-ci:v1 scope=${safeScope} pkg=${safePkg} -->`;
}

/**
 * Parses `alien.sexp` manifest for `(name ...)`, `(version "...")`, and `(caps ...)`.
 */
export function parseAlienManifest(sexpText) {
  const nameMatch = /\(\s*name\s+([A-Za-z0-9_-]+)\s*\)/.exec(sexpText);
  const verMatch = /\(\s*version\s+"([^"]+)"\s*\)/.exec(sexpText);
  const capsMatch = /\(\s*caps\s+([A-Za-z0-9_-]+)\s*\)/.exec(sexpText);
  return {
    name: nameMatch ? nameMatch[1] : 'unknown',
    version: verMatch ? verMatch[1] : '0.0.0',
    caps: capsMatch ? capsMatch[1] : 'unknown',
  };
}

function listAlnFilesSorted(dir, baseDir = dir) {
  if (!fs.existsSync(dir)) return [];
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...listAlnFilesSorted(full, baseDir));
    } else if (entry.isFile() && entry.name.endsWith('.aln')) {
      out.push(path.relative(baseDir, full).replace(/\\/g, '/'));
    }
  }
  return out.sort();
}

/**
 * Computes immutable `source_sha256`, `manifest_sha256`, and `pin_spec` for a package directory.
 * Bit-exact with the `alien-libvitals` hashing convention:
 *   - 1 `.aln` file under `lib/`: direct SHA-256 of file bytes
 *   - >1 `.aln` files under `lib/`: SHA-256 of sorted files joined by single `\n` (0x0a)
 */
export function computePackagePinMetadata(repoDir, pkgInfo) {
  const resolvedRepo = path.resolve(repoDir);
  const pkgDir = path.resolve(resolvedRepo, pkgInfo.pkgPath);
  if (pkgDir !== resolvedRepo && !pkgDir.startsWith(`${resolvedRepo}${path.sep}`)) {
    throw new Error(`Refusing package path outside repository root: ${pkgInfo.pkgPath}`);
  }
  const manifestPath = path.join(pkgDir, 'alien.sexp');
  if (!fs.existsSync(manifestPath)) {
    return null;
  }
  const manifestBytes = fs.readFileSync(manifestPath);
  const manifest = parseAlienManifest(manifestBytes.toString('utf8'));
  const manifestSha256 = createHash('sha256').update(manifestBytes).digest('hex');

  const libDir = path.join(pkgDir, 'lib');
  const relLibFiles = listAlnFilesSorted(libDir, pkgDir);
  const sourceFiles = relLibFiles.map((rel) => `${pkgInfo.pkgPath}/${rel}`);

  const hash = createHash('sha256');
  const nl = Buffer.from([10]);
  for (let i = 0; i < relLibFiles.length; i += 1) {
    if (i > 0) hash.update(nl);
    hash.update(fs.readFileSync(path.join(pkgDir, relLibFiles[i])));
  }
  const sourceSha256 = relLibFiles.length > 0 ? hash.digest('hex') : '';
  const pinSpec = sourceSha256
    ? `${manifest.name}@${manifest.version}#sha256:${sourceSha256}`
    : `${manifest.name}@${manifest.version}#sha256:none`;

  return {
    folder: pkgInfo.name,
    pkgPath: pkgInfo.pkgPath,
    infraGroup: pkgInfo.infraGroup,
    manifestName: manifest.name,
    version: manifest.version,
    caps: manifest.caps,
    sourceFiles,
    sourceSha256,
    manifestSha256,
    pinSpec,
  };
}

/**
 * Determines whether a GitHub event represents a fork PR (where GITHUB_TOKEN is read-only).
 */
export function isForkPullRequest(eventName, event, repo) {
  if (eventName !== 'pull_request') return false;
  if (!event || !event.pull_request) return false;
  const headRepo = event.pull_request.head?.repo?.full_name;
  if (!headRepo) return true; // Deleted fork repo or missing head.repo -> treat as read-only fork
  return headRepo.toLowerCase() !== String(repo || '').toLowerCase();
}

function bytesToKiB(bytes) {
  if (typeof bytes !== 'number' || !Number.isFinite(bytes) || bytes <= 0) return null;
  return Math.round(bytes / 1024);
}

function fmtNum(n, decimals = 2) {
  if (typeof n !== 'number' || !Number.isFinite(n)) return 'n/a';
  return n.toFixed(decimals);
}

function extractScalingSummary(scalingEntry) {
  if (!scalingEntry || !Array.isArray(scalingEntry.points) || scalingEntry.points.length < 3) {
    return null;
  }
  const [p0, p1, p2] = scalingEntry.points;
  const [n0, n1, n2] = scalingEntry.sizes || [p0.n, p1.n, p2.n];
  const t0 = p0?.timing?.median_ms ?? 0;
  const t2 = p2?.timing?.median_ms ?? 0;
  const nsPerUnit0 = n0 > 0 && t0 > 0 ? Math.round((t0 * 1e6) / n0) : null;
  const nsPerUnit2 = n2 > 0 && t2 > 0 ? Math.round((t2 * 1e6) / n2) : null;
  const scalingRatioBps = nsPerUnit0 && nsPerUnit0 > 0 && nsPerUnit2 !== null
    ? Math.round((nsPerUnit2 / nsPerUnit0) * 10000)
    : null;
  const rssKib = scalingEntry.points.map((pt) => bytesToKiB(pt?.rss?.max_rss_bytes) ?? 0);
  return {
    unit: scalingEntry.unit || 'units',
    sizes: [n0, n1, n2],
    rssKib,
    nsPerUnit0,
    nsPerUnit2,
    scalingRatioBps,
    observedGrowth: scalingEntry.verdict?.growth || 'unknown',
    expectedGrowth: scalingEntry.expected_growth || 'unknown',
    passed: Boolean(scalingEntry.verdict?.passed),
    code: scalingEntry.verdict?.code || 'unknown',
  };
}

/**
 * Formats a tamper-proof per-package CI Vitals Markdown comment for a `[Vitals][<pkg>]` issue.
 */
export function formatPackageIssueComment({
  scope,
  pin,
  benchPkg,
  benchScaling = null,
  envInfo,
  context,
  skipBench = false,
}) {
  const marker = buildVitalsMarker({ scope, pkg: pin.folder });
  const shortSha = (context.sha || 'unknown').slice(0, 12);
  const serverUrl = (context.serverUrl || 'https://github.com').replace(/\/+$/, '');
  const commitUrl = context.sha ? `${serverUrl}/${context.repo}/commit/${context.sha}` : null;
  const runUrl = context.runId ? `${serverUrl}/${context.repo}/actions/runs/${context.runId}` : null;
  const prUrl = context.prNumber ? `${serverUrl}/${context.repo}/pull/${context.prNumber}` : null;

  const scaling = extractScalingSummary(benchScaling);
  const rssKib = benchPkg ? bytesToKiB(benchPkg.max_rss_bytes) : null;
  const gcRssKib = benchPkg?.gc64k ? bytesToKiB(benchPkg.gc64k.max_rss_bytes) : null;
  const footKib = benchPkg?.peak_footprint_bytes ? bytesToKiB(benchPkg.peak_footprint_bytes) : null;
  const binBytes = typeof benchPkg?.binary_bytes_total === 'number' ? benchPkg.binary_bytes_total : null;
  const gc64kPassed = Boolean(benchPkg?.gc64k?.ok && benchPkg?.gc64k?.perfguard_verdict?.passed !== false);
  const verdictPass = benchPkg ? Boolean(benchPkg.verdict?.passed && gc64kPassed && (!scaling || scaling.passed)) : false;
  const verdictLabel = skipBench && !benchPkg
    ? 'SKIPPED (--skip-bench)'
    : (verdictPass
      ? 'PASS'
      : `FAIL (${!benchPkg ? 'not-measured' : (!benchPkg.verdict?.passed ? benchPkg.verdict?.code : (!gc64kPassed ? 'gc64k-failed' : scaling.code))})`);

  const speedNsCell = scaling && scaling.nsPerUnit2 !== null
    ? `**${scaling.nsPerUnit2} ns/op** (${scaling.unit} at N=${scaling.sizes[2]}; suite median ${fmtNum(benchPkg?.wall_median_ms)} ms)`
    : (benchPkg
      ? `N/A (no microbench probe; native \`-O2\` test-suite wall: **${fmtNum(benchPkg.wall_median_ms)} ms** med, ${fmtNum(benchPkg.wall_min_ms)} ms min, ${fmtNum(benchPkg.wall_p95_ms)} ms p95)`
      : (skipBench ? 'SKIPPED (`--skip-bench`)' : 'not measured'));

  const scalingCell = scaling
    ? `\`${scaling.sizes.join(' / ')}\` -> RSS \`${scaling.rssKib.join(' / ')} KiB\`, growth \`${scaling.observedGrowth}\` (expected \`${scaling.expectedGrowth}\`)${scaling.scalingRatioBps !== null ? `, time ratio **\`${scaling.scalingRatioBps} bps\`**` : ''} (${scaling.passed ? 'PASS' : `FAIL: ${scaling.code}`})`
    : 'N/A (no 3-size scaling probe configured in `tools/bench_perf_mem.mjs`)';

  const rssCell = rssKib !== null
    ? `**${rssKib.toLocaleString('en-US')} KiB** (${fmtNum(benchPkg.max_rss_mib)} MiB)${footKib !== null ? ` · Foot: ${footKib.toLocaleString('en-US')} KiB` : ''}`
    : 'n/a';

  const gcCell = benchPkg?.gc64k
    ? `**${gc64kPassed ? 'PASS' : 'FAIL'}** (${gcRssKib !== null ? `${gcRssKib.toLocaleString('en-US')} KiB` : 'n/a'}, wall ${fmtNum(benchPkg.gc64k.wall_ms_total)} ms)`
    : 'n/a';

  const binCell = binBytes !== null && binBytes > 0
    ? `${binBytes.toLocaleString('en-US')} B (${fmtNum(binBytes / 1024, 1)} KiB)`
    : 'n/a';

  const lines = [
    marker,
    `### Automated CI Vitals — \`${pin.manifestName}\` (\`v${pin.version}\`)`,
    '',
    `- **Source:** ${prUrl ? `[PR #${context.prNumber}](${prUrl})` : `\`push\` to \`${context.refName || 'main'}\``} · **Commit:** ${commitUrl ? `[\`${shortSha}\`](${commitUrl})` : `\`${shortSha}\``}${runUrl ? ` · **CI Run:** [Actions #${context.runId}](${runUrl})` : ''}`,
    `- **Environment:** \`${envInfo.platform}/${envInfo.arch}\` · **Compiler:** \`${envInfo.alienVersion}\` (native \`-O2 --strict-types\`) · **RSS Tool:** \`${envInfo.rssTool}\``,
    `- **Overall CI Vitals Verdict:** **${verdictLabel}**`,
    '',
    '| Vital Category | Measured CI Value | Budget / Gate |',
    '|---|---|---|',
    `| **Speed (\`ns/op\` / Suite Wall)** | ${speedNsCell} | Cap \`<= ${benchPkg?.budget?.max_median_ms ?? 'n/a'} ms\` |`,
    `| **3-Size Scaling** | ${scalingCell} | Blocks superlinear / \`O(N^2)\` |`,
    `| **OS Peak RSS** | ${rssCell} | Cap \`<= ${benchPkg?.budget?.limit_mb ?? 'n/a'} MiB\` |`,
    `| **Constrained Heap (\`--gc-size 65536\`)** | ${gcCell} | Mandatory PASS (\`<= ${benchPkg?.budget?.gc64k_limit_mb ?? 'n/a'} MiB\`) |`,
    `| **Binary Footprint** | ${binCell} | Recorded (SKY) |`,
    `| **Capability Isolation** | \`--caps ${pin.caps} --strict-types\` | \`--caps none\` |`,
    '',
    '#### Immutable SHA-256 Pin (`libvitals` compatible)',
    '',
    '| Field | Digest / Spec |',
    '|---|---|',
    `| **Package Path** | \`${pin.pkgPath}/\`${pin.infraGroup ? ` (group: \`${pin.infraGroup}\`)` : ''} |`,
    `| **Source Files Hashed** | ${pin.sourceFiles.map((f) => `\`${f}\``).join(', ') || 'none'} |`,
    `| **\`source_sha256\`** | \`${pin.sourceSha256 || 'none'}\` |`,
    `| **\`manifest_sha256\`** | \`${pin.manifestSha256}\` |`,
    `| **Canonical \`pin_spec\`** | \`${pin.pinSpec}\` |`,
    '',
    '```text',
    `${pin.folder} ${pin.folder}-v${pin.version} ${pin.sourceSha256} ${pin.pinSpec}`,
    '```',
    '',
    '_Generated automatically by `.github/workflows/vitals-auto-comment.yml` (`tools/post_ci_vitals.mjs`) under `AIKitLLC/lumilink-be#8033` SKY (Real Measured Evidence Only)._',
  ];

  const body = `${lines.join('\n')}\n`;
  const leaks = findHostPathLeaks(body);
  if (leaks.length > 0) {
    throw new Error(`Refusing to emit CI vitals comment with leak hygiene violation: ${leaks.map((l) => l.kind).join(', ')}`);
  }
  return body;
}

/**
 * Formats the combined PR summary comment / Step Summary table.
 */
export function formatPrSummaryComment({
  scope,
  entries,
  envInfo,
  context,
  forkReadOnly = false,
  skipBench = false,
}) {
  const marker = buildVitalsMarker({ scope, isSummary: true });
  const shortSha = (context.sha || 'unknown').slice(0, 12);
  const serverUrl = (context.serverUrl || 'https://github.com').replace(/\/+$/, '');
  const runUrl = context.runId ? `${serverUrl}/${context.repo}/actions/runs/${context.runId}` : null;

  const lines = [
    marker,
    `### Automated CI Vitals Summary (\`${shortSha}\`)`,
    '',
    `- **Environment:** \`${envInfo.platform}/${envInfo.arch}\` · **Compiler:** \`${envInfo.alienVersion}\` · **RSS Tool:** \`${envInfo.rssTool}\`${runUrl ? ` · **CI Run:** [Actions #${context.runId}](${runUrl})` : ''}`,
  ];

  if (forkReadOnly) {
    lines.push('- **Fork-PR Safety Notice:** Running on a fork PR with read-only `GITHUB_TOKEN`; real CI Vitals were measured and published to `$GITHUB_STEP_SUMMARY`, and GitHub issue/PR comment writes were skipped safely.');
  }

  lines.push('');
  lines.push('| Package | Version | Wall Med (ms) | OS Peak RSS (KiB) | `--gc-size 65536` | Scaling | Binary (B) | `source_sha256` | Target `[Vitals]` Issue | Verdict |');
  lines.push('|---|---|---:|---:|---|---|---:|---|---|---|');

  for (const e of entries) {
    const rssKib = e.benchPkg ? bytesToKiB(e.benchPkg.max_rss_bytes) : null;
    const gc64kPassed = Boolean(e.benchPkg?.gc64k?.ok && e.benchPkg?.gc64k?.perfguard_verdict?.passed !== false);
    const gcCell = e.benchPkg?.gc64k
      ? `${gc64kPassed ? 'PASS' : 'FAIL'} (${bytesToKiB(e.benchPkg.gc64k.max_rss_bytes) ?? 'n/a'} KiB)`
      : 'n/a';
    const sc = extractScalingSummary(e.benchScaling);
    const scCell = sc
      ? `${sc.observedGrowth}${sc.scalingRatioBps !== null ? ` (${sc.scalingRatioBps} bps)` : ''}`
      : 'N/A';
    const shaShort = e.pin.sourceSha256 ? `\`${e.pin.sourceSha256.slice(0, 12)}...\`` : 'n/a';
    const binStr = typeof e.benchPkg?.binary_bytes_total === 'number'
      ? e.benchPkg.binary_bytes_total.toLocaleString('en-US')
      : 'n/a';
    const issueCell = e.issueStatus;
    const pass = e.benchPkg ? Boolean(e.benchPkg.verdict?.passed && gc64kPassed && (!sc || sc.passed)) : false;
    const verdictCell = skipBench && !e.benchPkg ? '**SKIPPED**' : `**${pass ? 'PASS' : 'FAIL'}**`;
    lines.push(
      `| \`${e.pin.folder}\` | \`${e.pin.version}\` | ${e.benchPkg ? fmtNum(e.benchPkg.wall_median_ms) : 'n/a'} | ${rssKib !== null ? rssKib.toLocaleString('en-US') : 'n/a'} | ${gcCell} | ${scCell} | ${binStr} | ${shaShort} | ${issueCell} | ${verdictCell} |`,
    );
  }

  const missingIssues = entries.filter((e) => e.missingVitalsIssue);
  if (missingIssues.length > 0) {
    lines.push('');
    lines.push('> **Missing `[Vitals][<pkg>]` Ledger Issue(s):** No open `[Vitals][<pkg>]` issue was found for: '
      + `${missingIssues.map((m) => `\`${m.pin.folder}\``).join(', ')}. `
      + 'Open one using `.github/ISSUE_TEMPLATE/vitals_ledger.md` so future CI runs automatically maintain its comment ledger.');
  }

  lines.push('');
  lines.push('_Automated by `.github/workflows/vitals-auto-comment.yml` (`tools/post_ci_vitals.mjs`)._');

  const body = `${lines.join('\n')}\n`;
  const leaks = findHostPathLeaks(body);
  if (leaks.length > 0) {
    throw new Error(`Refusing to emit PR summary with leak hygiene violation: ${leaks.map((l) => l.kind).join(', ')}`);
  }
  return body;
}

function validateApiBaseUrl(apiBaseUrl) {
  const u = new URL(apiBaseUrl);
  const isLocal = u.hostname === '127.0.0.1' || u.hostname === 'localhost';
  if (u.protocol !== 'https:' && !isLocal) {
    throw new Error(`Refusing non-HTTPS GitHub API base URL: ${apiBaseUrl}`);
  }
  return apiBaseUrl.replace(/\/+$/, '');
}

function parseNextLink(linkHeader) {
  if (!linkHeader) return null;
  for (const part of linkHeader.split(',')) {
    const m = /<([^>]+)>;\s*rel="next"/.exec(part.trim());
    if (m) return m[1];
  }
  return null;
}

/**
 * Creates a lightweight zero-dependency GitHub REST API client (injectable `fetchImpl` for unit tests).
 */
export function createGitHubClient({
  repo,
  token,
  apiBaseUrl = process.env.GITHUB_API_URL || 'https://api.github.com',
  fetchImpl = globalThis.fetch,
  timeoutMs = 15000,
}) {
  if (!REPO_SLUG_RE.test(repo)) {
    throw new Error(`Invalid repository slug: ${repo}`);
  }
  const base = validateApiBaseUrl(apiBaseUrl);
  const baseOrigin = new URL(base).origin;

  async function requestJson(url, { method = 'GET', body = null } = {}) {
    const headers = {
      Accept: 'application/vnd.github+json',
      'User-Agent': 'alien-libs-post-ci-vitals/1.0',
      'X-GitHub-Api-Version': '2022-11-28',
    };
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
    if (body !== null) {
      headers['Content-Type'] = 'application/json';
    }
    const res = await fetchImpl(url, {
      method,
      headers,
      body: body !== null ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(timeoutMs),
    });
    const text = await res.text();
    let data = null;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      data = { raw: text.slice(0, 200) };
    }
    if (!res.ok) {
      const msg = data?.message || `HTTP ${res.status}`;
      const err = new Error(`GitHub API ${method} ${new URL(url).pathname} failed (${res.status}): ${msg}`);
      err.status = res.status;
      throw err;
    }
    return { data, headers: res.headers };
  }

  async function listPaginated(initialUrl, maxPages = 50) {
    const items = [];
    let url = initialUrl;
    for (let page = 0; page < maxPages && url; page += 1) {
      const { data, headers } = await requestJson(url);
      if (!Array.isArray(data)) break;
      items.push(...data);
      const nextUrl = parseNextLink(headers?.get?.('link') || headers?.link);
      if (nextUrl) {
        let parsedNext;
        try {
          parsedNext = new URL(nextUrl);
        } catch {
          throw new Error('Refusing malformed pagination Link header from GitHub API');
        }
        if (parsedNext.origin !== baseOrigin || !parsedNext.href.startsWith(`${base}/`)) {
          throw new Error('Refusing cross-origin pagination Link header from GitHub API');
        }
      }
      url = nextUrl;
    }
    if (url) {
      throw new Error(
        `GitHub API pagination exceeded safety limit (${maxPages} pages) for ${new URL(initialUrl).pathname}; refusing to truncate results`,
      );
    }
    return items;
  }

  return {
    async getIssue(issueNumber) {
      const { data } = await requestJson(`${base}/repos/${repo}/issues/${issueNumber}`);
      return data;
    },
    async listOpenIssues(maxPages = 50) {
      return listPaginated(`${base}/repos/${repo}/issues?state=open&per_page=100`, maxPages);
    },
    async listIssueComments(issueNumber, maxPages = 50) {
      return listPaginated(`${base}/repos/${repo}/issues/${issueNumber}/comments?per_page=100`, maxPages);
    },
    async createIssueComment(issueNumber, body) {
      const { data } = await requestJson(`${base}/repos/${repo}/issues/${issueNumber}/comments`, {
        method: 'POST',
        body: { body },
      });
      return data;
    },
    async updateIssueComment(commentId, body) {
      const { data } = await requestJson(`${base}/repos/${repo}/issues/comments/${commentId}`, {
        method: 'PATCH',
        body: { body },
      });
      return data;
    },
  };
}

/**
 * Validates that an issue object is a legitimate `[Vitals][<pkg>]` issue (not a PR or unrelated issue).
 */
export function isMatchingVitalsIssue(issue, pkgName) {
  if (!issue || issue.pull_request) return false;
  const title = String(issue.title || '').trim();
  const exactTag = `[vitals][${pkgName.toLowerCase()}]`;
  return title.toLowerCase().startsWith(exactTag);
}

/**
 * Resolves the target `[Vitals][<pkg>]` issue number for a package.
 * - Explicit `#<N>`: validates issue exists, is open, is not a PR, and title starts with `[Vitals][<pkg>]`.
 * - `AUTO`: searches cached open issues for `[Vitals][<pkg>]`, picking lowest issue number on tie.
 */
export async function resolveTargetVitalsIssue({
  pkgName,
  targetSpec,
  ghClient,
  openIssuesCache,
}) {
  if (targetSpec && targetSpec.mode === 'issue' && targetSpec.issueNumber) {
    let issue;
    try {
      issue = await ghClient.getIssue(targetSpec.issueNumber);
    } catch (err) {
      return {
        ok: false,
        issueNumber: targetSpec.issueNumber,
        error: `Target #${targetSpec.issueNumber} could not be fetched (${err.status ? `HTTP ${err.status}` : err.message})`,
      };
    }
    if (issue.state && issue.state !== 'open') {
      return {
        ok: false,
        issueNumber: targetSpec.issueNumber,
        error: `Target #${targetSpec.issueNumber} is not open (state="${issue.state}")`,
      };
    }
    if (!isMatchingVitalsIssue(issue, pkgName)) {
      return {
        ok: false,
        issueNumber: targetSpec.issueNumber,
        error: `Target #${targetSpec.issueNumber} is not a [Vitals][${pkgName}] issue (title="${issue?.title || ''}", isPR=${Boolean(issue?.pull_request)})`,
      };
    }
    return { ok: true, issueNumber: issue.number, issue, discoveredBy: 'explicit' };
  }

  const openIssues = openIssuesCache.items ?? (openIssuesCache.items = await ghClient.listOpenIssues());
  const matches = openIssues
    .filter((iss) => isMatchingVitalsIssue(iss, pkgName))
    .sort((a, b) => a.number - b.number);
  if (matches.length === 0) {
    return { ok: true, issueNumber: null, issue: null, discoveredBy: 'auto-not-found' };
  }
  return { ok: true, issueNumber: matches[0].number, issue: matches[0], discoveredBy: 'auto' };
}

/**
 * Idempotently upserts a comment containing `marker` on `issueNumber`.
 * Only PATCHes an existing comment authored by `allowedLogins` (default `github-actions[bot]`)
 * so an external user cannot hijack updates by pasting a forged marker.
 */
export async function upsertCommentByMarker({
  ghClient,
  issueNumber,
  marker,
  body,
  allowedLogins = ['github-actions[bot]'],
}) {
  const comments = await ghClient.listIssueComments(issueNumber);
  const allowedSet = new Set(allowedLogins.map((l) => l.toLowerCase()));
  const existing = comments.find((c) => {
    const login = String(c?.user?.login || '').toLowerCase();
    const bodyStr = String(c?.body || '');
    return bodyStr.includes(marker) && (allowedSet.size === 0 || allowedSet.has(login));
  });

  if (existing) {
    const updated = await ghClient.updateIssueComment(existing.id, body);
    return { action: 'updated', commentId: updated.id, htmlUrl: updated.html_url || null };
  }
  const created = await ghClient.createIssueComment(issueNumber, body);
  return { action: 'created', commentId: created.id, htmlUrl: created.html_url || null };
}

function parseTimeTelemetryFallback(stderr, platform) {
  if (platform === 'darwin') {
    const rssM = /^\s*(\d+)\s+maximum resident set size\b/m.exec(stderr);
    const footM = /^\s*(\d+)\s+peak memory footprint\b/m.exec(stderr);
    return {
      maxRssBytes: rssM ? Number.parseInt(rssM[1], 10) : 0,
      peakFootprintBytes: footM ? Number.parseInt(footM[1], 10) : null,
    };
  }
  if (platform === 'linux') {
    const rssM = /Maximum resident set size \(kbytes\):\s*(\d+)/.exec(stderr);
    return {
      maxRssBytes: rssM ? Number.parseInt(rssM[1], 10) * 1024 : 0,
      peakFootprintBytes: null,
    };
  }
  return { maxRssBytes: 0, peakFootprintBytes: null };
}

function computeMedian(nums) {
  const s = [...nums].sort((a, b) => a - b);
  const n = s.length;
  if (n === 0) return 0;
  return n % 2 === 1 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2;
}

/**
 * Fallback native `-O2 --strict-types` measurer for Option B nested `<group>/<pkg>` packages
 * not yet discovered by flat `tools/bench_perf_mem.mjs`.
 */
function measurePackageDirectFallback(repoDir, pkgInfo, budgets, { runs = 3, gcSize = 65536 } = {}) {
  const pkgDir = path.join(repoDir, pkgInfo.pkgPath);
  const testsDir = path.join(pkgDir, 'tests');
  const testFiles = listAlnFilesSorted(testsDir, pkgDir).map((rel) => path.join(pkgDir, rel));
  const home = os.homedir();
  const alienBinDir = path.join(home, '.alien', 'bin');
  const alienExe = fs.existsSync(path.join(alienBinDir, 'alien')) ? path.join(alienBinDir, 'alien') : 'alien';
  const stdlib = process.env.STDLIB || path.join(home, '.alien', 'lib');
  const env = { ...process.env, PATH: `${alienBinDir}:${process.env.PATH || '/usr/bin:/bin'}`, STDLIB: stdlib };
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), `alien-vitals-${pkgInfo.name}-`));
  const timeFlag = process.platform === 'darwin' ? '-l' : '-v';

  const defaultBudget = (budgets && budgets._default) || { limit_mb: 12, gc64k_limit_mb: 12, max_median_ms: 250 };
  const pkgBudget = (budgets && budgets[pkgInfo.name]) || defaultBudget;
  const limitMb = pkgBudget.limit_mb ?? defaultBudget.limit_mb;
  const gc64kLimitMb = pkgBudget.gc64k_limit_mb ?? limitMb;
  const maxMedianMs = pkgBudget.max_median_ms ?? defaultBudget.max_median_ms;

  try {
    let compileMsTotal = 0;
    let binaryBytesTotal = 0;
    let wallMinTotal = 0;
    let wallMedTotal = 0;
    let wallP95Total = 0;
    let maxRssBytes = 0;
    let peakFootprintBytes = null;
    let gcOk = testFiles.length > 0;
    let gcMaxRssBytes = 0;
    let gcWallMsTotal = 0;
    let buildAllOk = testFiles.length > 0;

    for (let i = 0; i < testFiles.length; i += 1) {
      const binPath = path.join(tmpDir, `test_${i}_o2`);
      const t0 = process.hrtime.bigint();
      const comp = spawnSync(
        alienExe,
        ['-O2', '--strict-types', '--lib-dir', path.join(pkgDir, 'lib'), '--lib-dir', stdlib, '--file', testFiles[i], '--bin', binPath],
        { cwd: pkgDir, env, encoding: 'utf8', timeout: 60000 },
      );
      compileMsTotal += Number(process.hrtime.bigint() - t0) / 1e6;
      if (comp.status !== 0 || !fs.existsSync(binPath)) {
        buildAllOk = false;
        gcOk = false;
        continue;
      }
      binaryBytesTotal += fs.statSync(binPath).size;

      // Warmup
      const warm = spawnSync(binPath, [], { cwd: pkgDir, env, encoding: 'utf8', timeout: 60000 });
      if (warm.status !== 0) buildAllOk = false;

      const samples = [];
      for (let r = 0; r < runs; r += 1) {
        const s0 = process.hrtime.bigint();
        const run = spawnSync(binPath, [], { cwd: pkgDir, env, encoding: 'utf8', timeout: 60000 });
        samples.push(Number(process.hrtime.bigint() - s0) / 1e6);
        if (run.status !== 0) buildAllOk = false;
      }
      samples.sort((a, b) => a - b);
      wallMinTotal += samples[0] ?? 0;
      wallMedTotal += computeMedian(samples);
      wallP95Total += samples[Math.min(samples.length - 1, Math.ceil(0.95 * samples.length) - 1)] ?? 0;

      for (let r = 0; r < runs; r += 1) {
        const tr = spawnSync('/usr/bin/time', [timeFlag, binPath], { cwd: pkgDir, env, encoding: 'utf8', timeout: 60000 });
        if (tr.status !== 0) buildAllOk = false;
        const tel = parseTimeTelemetryFallback(tr.stderr || '', process.platform);
        if (tel.maxRssBytes > maxRssBytes) maxRssBytes = tel.maxRssBytes;
        if (tel.peakFootprintBytes !== null) {
          peakFootprintBytes = peakFootprintBytes === null ? tel.peakFootprintBytes : Math.max(peakFootprintBytes, tel.peakFootprintBytes);
        }
      }

      const g0 = process.hrtime.bigint();
      const gr = spawnSync('/usr/bin/time', [timeFlag, binPath, '--gc-size', String(gcSize)], { cwd: pkgDir, env, encoding: 'utf8', timeout: 60000 });
      gcWallMsTotal += Number(process.hrtime.bigint() - g0) / 1e6;
      const gtel = parseTimeTelemetryFallback(gr.stderr || '', process.platform);
      if (gr.status !== 0 || gtel.maxRssBytes <= 0) gcOk = false;
      if (gtel.maxRssBytes > gcMaxRssBytes) gcMaxRssBytes = gtel.maxRssBytes;
    }

    const rssOk = maxRssBytes > 0 && maxRssBytes <= limitMb * MIB;
    const gcRssOk = gcMaxRssBytes > 0 && gcMaxRssBytes <= gc64kLimitMb * MIB;
    const latOk = wallMedTotal <= maxMedianMs;
    const passed = buildAllOk && rssOk && gcOk && gcRssOk && latOk;
    const code = !buildAllOk
      ? 'build-or-test-failed'
      : (!rssOk ? 'rss-exceeded' : (!gcOk || !gcRssOk ? 'gc64k-failed' : (!latOk ? 'latency-exceeded' : 'ok')));

    return {
      package: pkgInfo.name,
      compile_ms_total: Math.round(compileMsTotal * 1000) / 1000,
      binary_bytes_total: binaryBytesTotal,
      wall_min_ms: Math.round(wallMinTotal * 1000) / 1000,
      wall_median_ms: Math.round(wallMedTotal * 1000) / 1000,
      wall_p95_ms: Math.round(wallP95Total * 1000) / 1000,
      max_rss_bytes: maxRssBytes,
      max_rss_mib: maxRssBytes > 0 ? Math.round((maxRssBytes / MIB) * 1000) / 1000 : null,
      peak_footprint_bytes: peakFootprintBytes,
      peak_footprint_mib: peakFootprintBytes ? Math.round((peakFootprintBytes / MIB) * 1000) / 1000 : null,
      gc64k: {
        gc_size: gcSize,
        ok: gcOk && gcRssOk,
        wall_ms_total: Math.round(gcWallMsTotal * 1000) / 1000,
        max_rss_bytes: gcMaxRssBytes,
        max_rss_mib: gcMaxRssBytes > 0 ? Math.round((gcMaxRssBytes / MIB) * 1000) / 1000 : null,
      },
      budget: { limit_mb: limitMb, max_median_ms: maxMedianMs, gc64k_limit_mb: gc64kLimitMb },
      verdict: { passed, code },
    };
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

/**
 * Runs `tools/bench_perf_mem.mjs` for modified packages (plus direct fallback for Option B paths).
 */
export function runBenchmarksForPackages(repoDir, modifiedPackages, { runs = 3 } = {}) {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'alien-ci-vitals-'));
  const jsonOut = path.join(tmpDir, 'bench.json');
  const mdOut = path.join(tmpDir, 'bench.md');
  const benchScript = path.join(repoDir, 'tools', 'bench_perf_mem.mjs');
  const budgetsPath = path.join(repoDir, 'ade-budgets.json');
  const budgets = fs.existsSync(budgetsPath) ? JSON.parse(fs.readFileSync(budgetsPath, 'utf8')) : null;

  try {
    let report = null;
    const targetNames = modifiedPackages.map((p) => p.pkgPath || p.name).filter(Boolean);
    if (targetNames.length > 0 && fs.existsSync(benchScript)) {
      const res = spawnSync(
        process.execPath,
        [benchScript, '--runs', String(runs), '--pkg', targetNames.join(','), '--json-out', jsonOut, '--md-out', mdOut],
        { cwd: repoDir, encoding: 'utf8', timeout: 300000, maxBuffer: 16 * 1024 * 1024 },
      );
      if (fs.existsSync(jsonOut)) {
        report = JSON.parse(fs.readFileSync(jsonOut, 'utf8'));
      } else if (modifiedPackages.every((p) => p.layout === 'flat')) {
        throw new Error(`bench_perf_mem.mjs failed without writing JSON report (exit ${res.status}): ${(res.stderr || res.stdout || '').slice(0, 400)}`);
      }
    }

    const packages = report?.packages ? [...report.packages] : [];
    const scaling = report?.scaling ? [...report.scaling] : [];
    const measuredSet = new Set();
    for (const p of packages) {
      if (p.package) measuredSet.add(p.package);
      if (p.folder) measuredSet.add(p.folder);
    }

    for (const pkgInfo of modifiedPackages) {
      if (!measuredSet.has(pkgInfo.name) && !measuredSet.has(pkgInfo.pkgPath)) {
        packages.push(measurePackageDirectFallback(repoDir, pkgInfo, budgets, { runs }));
      }
    }

    const alienBin = path.join(os.homedir(), '.alien', 'bin', 'alien');
    let alienVersion = report?.environment?.alien_version || 'unknown';
    if (alienVersion === 'unknown') {
      try {
        alienVersion = execFileSync(fs.existsSync(alienBin) ? alienBin : 'alien', ['--version'], { encoding: 'utf8' }).trim();
      } catch {
        alienVersion = 'unknown';
      }
    }

    return {
      environment: {
        platform: report?.environment?.platform || process.platform,
        arch: report?.environment?.arch || process.arch,
        alienVersion,
        rssTool: report?.environment?.rss_tool || (process.platform === 'darwin' ? '/usr/bin/time -l' : '/usr/bin/time -v'),
      },
      packages,
      scaling,
    };
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

/**
 * Orchestrates full automated CI Vitals workflow (testable with injected `ghClient` & `benchReport`).
 */
export async function executePostCiVitals({
  repoDir = DEFAULT_REPO_ROOT,
  repo = 'AIKitLLC/alien-libs',
  eventName = 'pull_request',
  event = {},
  changedFiles = [],
  explicitSha = '',
  sha = '',
  envSha = '',
  runId = '',
  serverUrl = 'https://github.com',
  token = '',
  dryRun = false,
  skipBench = false,
  benchReport = null,
  ghClient = null,
  allowedBotLogins = ['github-actions[bot]'],
  stepSummaryPath = '',
  summaryOutPath = '',
} = {}) {
  const modifiedAll = detectModifiedPackages(changedFiles, { includeManifest: true });
  const existingPackages = [];
  const deletedPackages = [];

  for (const p of modifiedAll) {
    const candidates = Array.isArray(p.candidates) && p.candidates.length > 0 ? p.candidates : [p];
    let matched = null;
    for (const cand of candidates) {
      const candidateInfo = {
        ...p,
        pkgPath: cand.pkgPath,
        infraGroup: cand.infraGroup,
        layout: cand.layout,
        files: cand.files,
      };
      const pin = computePackagePinMetadata(repoDir, candidateInfo);
      if (pin) {
        matched = { info: candidateInfo, pin };
        break;
      }
    }
    if (matched) {
      existingPackages.push(matched);
    } else {
      deletedPackages.push(p);
    }
  }

  if (existingPackages.length === 0) {
    const msg = deletedPackages.length > 0
      ? `Only deleted package(s) detected (${deletedPackages.map((d) => d.name).join(', ')}); skipping CI Vitals comment.`
      : 'No library packages modified; skipping automated CI Vitals comment.';
    if (stepSummaryPath) fs.appendFileSync(stepSummaryPath, `${msg}\n`, 'utf8');
    return { ok: true, skipped: true, reason: msg, entries: [], errors: [] };
  }

  const prNumber = eventName === 'pull_request' ? (event?.pull_request?.number ?? null) : null;
  const prBody = eventName === 'pull_request' ? (event?.pull_request?.body ?? '') : '';
  const refName = event?.ref ? String(event.ref).replace(/^refs\/heads\//, '') : 'main';
  // On pull_request, prefer explicit CLI --sha, then PR head.sha (NOT GitHub's ephemeral synthetic merge GITHUB_SHA).
  const effectiveSha = eventName === 'pull_request'
    ? (explicitSha || event?.pull_request?.head?.sha || sha || envSha || '')
    : (explicitSha || event?.after || sha || envSha || '');
  const shortSha = effectiveSha ? effectiveSha.slice(0, 12) : 'unknown';
  const scope = prNumber ? `pr-${prNumber}` : `main-${shortSha}`;
  const forkReadOnly = isForkPullRequest(eventName, event, repo);
  const canWrite = !dryRun && Boolean(token || ghClient) && (eventName === 'push' || (eventName === 'pull_request' && !forkReadOnly));

  const errors = [];

  // Parse explicit Section 3 targets when running on a PR (surface malformed/cross-repo row errors fail-closed)
  let prTargets = new Map();
  if (eventName === 'pull_request' && prBody) {
    const { sections } = parsePrSections(prBody);
    const sec3 = sections.get(3);
    if (sec3) {
      const parsed = parseTargetVitalsRows(sec3.cleanBody, { repo });
      prTargets = parsed.targets;
      if (parsed.rowErrors.length > 0) {
        errors.push(...parsed.rowErrors);
      }
    }
  }

  let measured = benchReport;
  if (!measured) {
    if (skipBench) {
      measured = {
        environment: {
          platform: process.platform,
          arch: process.arch,
          alienVersion: 'skipped',
          rssTool: process.platform === 'darwin' ? '/usr/bin/time -l' : '/usr/bin/time -v',
        },
        packages: [],
        scaling: [],
      };
    } else {
      measured = runBenchmarksForPackages(repoDir, existingPackages.map((e) => e.info));
    }
  }

  const envInfo = {
    platform: measured.environment?.platform || process.platform,
    arch: measured.environment?.arch || process.arch,
    alienVersion: measured.environment?.alienVersion || measured.environment?.alien_version || 'unknown',
    rssTool: measured.environment?.rssTool || measured.environment?.rss_tool || (process.platform === 'darwin' ? '/usr/bin/time -l' : '/usr/bin/time -v'),
  };

  const pkgBenchByName = new Map();
  for (const p of measured.packages || []) {
    if (p.package) pkgBenchByName.set(p.package, p);
    if (p.folder) pkgBenchByName.set(p.folder, p);
  }
  const scalingByName = new Map();
  for (const s of measured.scaling || []) {
    if (s.package) scalingByName.set(s.package, s);
    if (s.folder) scalingByName.set(s.folder, s);
  }
  const context = { repo, sha: effectiveSha, prNumber, refName, runId, serverUrl };

  const client = ghClient || (canWrite ? createGitHubClient({ repo, token }) : null);
  const openIssuesCache = { items: null };
  const entries = [];

  for (const { pin } of existingPackages) {
    const benchPkg = pkgBenchByName.get(pin.pkgPath) || pkgBenchByName.get(pin.folder) || null;
    const benchScaling = scalingByName.get(pin.pkgPath) || scalingByName.get(pin.folder) || null;
    const commentBody = formatPackageIssueComment({
      scope,
      pin,
      benchPkg,
      benchScaling,
      envInfo,
      context,
      skipBench,
    });

    const targetSpec = prTargets.get(pin.folder) || { mode: 'auto', issueNumber: null };
    let issueStatus = 'dry-run';
    let missingVitalsIssue = false;
    let upsertResult = null;
    let targetIssueNumber = targetSpec.issueNumber || null;

    if (!canWrite) {
      const targetLabel = targetSpec.mode === 'issue' ? `#${targetSpec.issueNumber}` : 'AUTO';
      issueStatus = dryRun
        ? `Dry-run (target: ${targetLabel})`
        : (forkReadOnly
          ? `Skipped (fork PR read-only; target: ${targetLabel})`
          : `Skipped (no GITHUB_TOKEN; target: ${targetLabel})`);
    } else {
      const resolved = await resolveTargetVitalsIssue({
        pkgName: pin.folder,
        targetSpec,
        ghClient: client,
        openIssuesCache,
      });
      if (!resolved.ok) {
        errors.push(resolved.error);
        issueStatus = `ERROR: ${resolved.error}`;
      } else if (!resolved.issueNumber) {
        missingVitalsIssue = true;
        issueStatus = 'Not found (`AUTO`) — create via `.github/ISSUE_TEMPLATE/vitals_ledger.md`';
      } else {
        targetIssueNumber = resolved.issueNumber;
        const marker = buildVitalsMarker({ scope, pkg: pin.folder });
        upsertResult = await upsertCommentByMarker({
          ghClient: client,
          issueNumber: resolved.issueNumber,
          marker,
          body: commentBody,
          allowedLogins: allowedBotLogins,
        });
        issueStatus = `[#${resolved.issueNumber}](${serverUrl}/${repo}/issues/${resolved.issueNumber}) (${upsertResult.action})`;
      }
    }

    if (!skipBench) {
      const sc = extractScalingSummary(benchScaling);
      const gc64kPassed = Boolean(benchPkg?.gc64k?.ok && benchPkg?.gc64k?.perfguard_verdict?.passed !== false);
      if (!benchPkg || !benchPkg.verdict?.passed || !gc64kPassed || (sc && !sc.passed)) {
        errors.push(`Benchmark gate failed for package "${pin.folder}" (${benchPkg?.verdict?.code || 'missing-measurement'})`);
      }
    }

    entries.push({
      pin,
      benchPkg,
      benchScaling,
      commentBody,
      targetIssueNumber,
      issueStatus,
      missingVitalsIssue,
      upsertResult,
    });
  }

  const summaryBody = formatPrSummaryComment({
    scope,
    entries,
    envInfo,
    context,
    forkReadOnly,
    skipBench,
  });

  let prCommentResult = null;
  if (canWrite && prNumber) {
    const summaryMarker = buildVitalsMarker({ scope, isSummary: true });
    prCommentResult = await upsertCommentByMarker({
      ghClient: client,
      issueNumber: prNumber,
      marker: summaryMarker,
      body: summaryBody,
      allowedLogins: allowedBotLogins,
    });
  }

  if (stepSummaryPath) {
    fs.appendFileSync(stepSummaryPath, `${summaryBody}\n`, 'utf8');
  }
  if (summaryOutPath) {
    fs.mkdirSync(path.dirname(path.resolve(summaryOutPath)), { recursive: true });
    fs.writeFileSync(summaryOutPath, summaryBody, 'utf8');
  }

  return {
    ok: errors.length === 0,
    skipped: false,
    scope,
    forkReadOnly,
    canWrite,
    entries,
    summaryBody,
    prCommentResult,
    errors,
  };
}

export function getPushChangedFiles(repoDir, beforeSha, afterSha) {
  if (!beforeSha || beforeSha === ZERO_SHA) {
    const out = execFileSync(
      'git',
      ['-c', 'core.quotePath=false', 'diff-tree', '--root', '-m', '--first-parent', '--no-commit-id', '--name-only', '-r', afterSha || 'HEAD'],
      {
        cwd: repoDir,
        encoding: 'utf8',
      },
    );
    return out.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  }
  return getChangedFilesFromGit({ repoDir, baseRef: beforeSha, headRef: afterSha || 'HEAD' });
}

function parseCliArgs(argv) {
  const opts = {
    eventPath: process.env.GITHUB_EVENT_PATH || null,
    eventName: process.env.GITHUB_EVENT_NAME || 'pull_request',
    repo: process.env.GITHUB_REPOSITORY || 'AIKitLLC/alien-libs',
    explicitSha: '',
    envSha: process.env.GITHUB_SHA || '',
    runId: process.env.GITHUB_RUN_ID || '',
    serverUrl: process.env.GITHUB_SERVER_URL || 'https://github.com',
    token: process.env.GITHUB_TOKEN || '',
    stepSummaryPath: process.env.GITHUB_STEP_SUMMARY || '',
    summaryOutPath: '',
    repoDir: DEFAULT_REPO_ROOT,
    changedFiles: null,
    benchJson: null,
    dryRun: false,
    skipBench: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    const next = () => {
      if (i + 1 >= argv.length) throw new Error(`Missing value for ${a}`);
      i += 1;
      return argv[i];
    };
    if (a === '--event-path') opts.eventPath = next();
    else if (a === '--event-name') opts.eventName = next();
    else if (a === '--repo') opts.repo = next();
    else if (a === '--sha') opts.explicitSha = next();
    else if (a === '--run-id') opts.runId = next();
    else if (a === '--repo-dir') opts.repoDir = path.resolve(next());
    else if (a === '--changed-files') opts.changedFiles = next().split(/[,\n]/).map((s) => s.trim()).filter(Boolean);
    else if (a === '--bench-json') opts.benchJson = next();
    else if (a === '--summary-out') opts.summaryOutPath = next();
    else if (a === '--dry-run') opts.dryRun = true;
    else if (a === '--skip-bench') opts.skipBench = true;
    else if (a === '--help' || a === '-h') {
      console.log(`Usage: node tools/post_ci_vitals.mjs [options]
  --event-path <path>     GitHub Actions event JSON path (default: $GITHUB_EVENT_PATH)
  --event-name <name>     pull_request | push (default: $GITHUB_EVENT_NAME)
  --repo <owner/name>     Repository slug (default: $GITHUB_REPOSITORY)
  --changed-files <a,b>   Explicit comma-separated changed files
  --bench-json <path>     Pre-computed bench_perf_mem JSON report
  --summary-out <path>    Write combined Markdown summary to path
  --dry-run               Measure and render without calling GitHub write APIs
  --skip-bench            Compute pins and render without running compiler benchmarks`);
      process.exit(0);
    } else {
      throw new Error(`Unknown argument: ${a}`);
    }
  }
  return opts;
}

async function runCli() {
  const opts = parseCliArgs(process.argv.slice(2));
  let event = {};
  if (opts.eventPath && fs.existsSync(opts.eventPath)) {
    event = JSON.parse(fs.readFileSync(opts.eventPath, 'utf8'));
    if (event.repository?.full_name) opts.repo = event.repository.full_name;
  }

  let changedFiles = opts.changedFiles;
  if (!changedFiles) {
    if (opts.eventName === 'pull_request' && event?.pull_request?.base?.sha) {
      changedFiles = getChangedFilesFromGit({
        repoDir: opts.repoDir,
        baseRef: event.pull_request.base.sha,
        headRef: event.pull_request.head?.sha || 'HEAD',
      });
    } else if (opts.eventName === 'push') {
      changedFiles = getPushChangedFiles(opts.repoDir, event.before, event.after || opts.explicitSha || opts.envSha || 'HEAD');
    } else {
      throw new Error('Must provide --changed-files or a valid GitHub Actions --event-path');
    }
  }

  const benchReport = opts.benchJson ? JSON.parse(fs.readFileSync(opts.benchJson, 'utf8')) : null;
  const res = await executePostCiVitals({
    repoDir: opts.repoDir,
    repo: opts.repo,
    eventName: opts.eventName,
    event,
    changedFiles,
    explicitSha: opts.explicitSha,
    envSha: opts.envSha,
    runId: opts.runId,
    serverUrl: opts.serverUrl,
    token: opts.token,
    dryRun: opts.dryRun,
    skipBench: opts.skipBench,
    benchReport,
    stepSummaryPath: opts.stepSummaryPath,
    summaryOutPath: opts.summaryOutPath,
  });

  if (res.skipped) {
    console.log(`[SKIP] ${res.reason}`);
    return;
  }

  console.log(res.summaryBody);
  if (opts.dryRun || opts.skipBench) {
    for (const entry of res.entries) {
      console.log('---');
      console.log(entry.commentBody);
    }
  }
  if (!res.ok) {
    console.error(`[FAIL] post_ci_vitals failed with ${res.errors.length} error(s):`);
    for (const err of res.errors) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  runCli().catch((err) => {
    console.error(`[FAIL] post_ci_vitals: ${err.message}`);
    process.exit(1);
  });
}
