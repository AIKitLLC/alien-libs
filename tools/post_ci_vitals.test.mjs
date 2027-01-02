#!/usr/bin/env node
/**
 * tools/post_ci_vitals.test.mjs
 *
 * Deterministic unit test suite for `tools/post_ci_vitals.mjs`.
 * Zero external dependencies (pure Node 22 ESM, mocked GitHub API).
 */

import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { findHostPathLeaks, getChangedFilesFromGit } from './check_pr_governance.mjs';
import {
  buildVitalsMarker,
  computePackagePinMetadata,
  createGitHubClient,
  executePostCiVitals,
  formatPackageIssueComment,
  getPushChangedFiles,
  isForkPullRequest,
  isMatchingVitalsIssue,
  resolveTargetVitalsIssue,
  upsertCommentByMarker,
} from './post_ci_vitals.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

let passed = 0;
async function test(name, fn) {
  try {
    await fn();
    passed += 1;
  } catch (err) {
    console.error(`[FAIL] ${name}: ${err.message}`);
    throw err;
  }
}

function makeFakeGhClient({ issues = [], commentsByIssue = {} } = {}) {
  const calls = [];
  let nextCommentId = 9000;
  const issueMap = new Map(issues.map((i) => [i.number, i]));
  const commentStore = new Map(
    Object.entries(commentsByIssue).map(([k, v]) => [Number(k), [...v]]),
  );

  return {
    calls,
    commentStore,
    async getIssue(num) {
      calls.push({ op: 'getIssue', num });
      const iss = issueMap.get(num);
      if (!iss) {
        const err = new Error(`Not Found #${num}`);
        err.status = 404;
        throw err;
      }
      return iss;
    },
    async listOpenIssues() {
      calls.push({ op: 'listOpenIssues' });
      return [...issueMap.values()].filter((i) => (i.state || 'open') === 'open');
    },
    async listIssueComments(num) {
      calls.push({ op: 'listIssueComments', num });
      return [...(commentStore.get(num) || [])];
    },
    async createIssueComment(num, body) {
      const id = ++nextCommentId;
      calls.push({ op: 'createIssueComment', num, id, body });
      const rec = {
        id,
        user: { login: 'github-actions[bot]' },
        body,
        html_url: `https://github.com/AIKitLLC/alien-libs/issues/${num}#issuecomment-${id}`,
      };
      const arr = commentStore.get(num) || [];
      arr.push(rec);
      commentStore.set(num, arr);
      return rec;
    },
    async updateIssueComment(commentId, body) {
      calls.push({ op: 'updateIssueComment', commentId, body });
      for (const arr of commentStore.values()) {
        const idx = arr.findIndex((c) => c.id === commentId);
        if (idx !== -1) {
          arr[idx] = { ...arr[idx], body };
          return arr[idx];
        }
      }
      throw new Error(`Comment ${commentId} not found`);
    },
  };
}

function makeFakeBenchReport(pkgName, { passedVerdict = true, withScaling = true } = {}) {
  const scaling = withScaling
    ? [
        {
          package: pkgName,
          unit: 'records (~160B/rec)',
          sizes: [4000, 12000, 24000],
          expected_growth: 'linear',
          points: [
            { n: 4000, timing: { median_ms: 10.0 }, rss: { max_rss_bytes: 3 * 1048576 } },
            { n: 12000, timing: { median_ms: 30.0 }, rss: { max_rss_bytes: 7 * 1048576 } },
            { n: 24000, timing: { median_ms: 60.0 }, rss: { max_rss_bytes: 11 * 1048576 } },
          ],
          verdict: { passed: passedVerdict, growth: 'linear', code: passedVerdict ? 'ok' : 'superlinear-growth' },
        },
      ]
    : [];
  return {
    environment: {
      platform: 'linux',
      arch: 'x64',
      alien_version: 'alien v0.1.1',
      rss_tool: '/usr/bin/time -v',
    },
    packages: [
      {
        package: pkgName,
        compile_ms_total: 1234.5,
        binary_bytes_total: 150600,
        wall_min_ms: 8.1,
        wall_median_ms: 9.4,
        wall_p95_ms: 11.2,
        max_rss_bytes: 5537792,
        max_rss_mib: 5.28,
        peak_footprint_bytes: null,
        peak_footprint_mib: null,
        gc64k: {
          gc_size: 65536,
          ok: passedVerdict,
          wall_ms_total: 9.8,
          max_rss_bytes: 5521408,
          max_rss_mib: 5.265,
        },
        budget: { limit_mb: 10, max_median_ms: 250, gc64k_limit_mb: 10 },
        verdict: { passed: passedVerdict, code: passedVerdict ? 'ok' : 'rss-exceeded' },
      },
    ],
    scaling,
  };
}

await test('buildVitalsMarker generates canonical per-package and summary markers', () => {
  assert.equal(buildVitalsMarker({ scope: 'pr-50', pkg: 'coreprinciples' }), '<!-- vitals-ci:v1 scope=pr-50 pkg=coreprinciples -->');
  assert.equal(buildVitalsMarker({ scope: 'main-0f80705abcde', pkg: 'edge_kernels_abi' }), '<!-- vitals-ci:v1 scope=main-0f80705abcde pkg=edge_kernels_abi -->');
  assert.equal(buildVitalsMarker({ scope: 'pr-50', isSummary: true }), '<!-- vitals-ci:v1 scope=pr-50 summary -->');
});

await test('computePackagePinMetadata matches live coreprinciples manifest_sha256 & multi-file libvitals hash', () => {
  const realPin = computePackagePinMetadata(REPO_ROOT, {
    name: 'coreprinciples',
    pkgPath: 'security-governance/coreprinciples',
    infraGroup: 'security-governance',
  });
  assert.equal(realPin.manifestName, 'alien-coreprinciples');
  assert.equal(realPin.version, '0.1.1');
  assert.equal(realPin.caps, 'none');
  assert.equal(realPin.manifestSha256, 'a803370865bdd3ecf12e893651122890dafaf6499aa2ff887fea43e9fa1c1ad4');
  assert.match(realPin.sourceSha256, /^[0-9a-f]{64}$/);
  assert.equal(realPin.pinSpec, `alien-coreprinciples@0.1.1#sha256:${realPin.sourceSha256}`);

  // Multi-file Option B fixture: sha256(a + "\n" + b) matching vitals/vitals_cli.aln bit-for-bit
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'vitals-pin-test-'));
  try {
    const pkgDir = path.join(tmp, 'security-governance', 'demo_leaf');
    fs.mkdirSync(path.join(pkgDir, 'lib'), { recursive: true });
    fs.writeFileSync(
      path.join(pkgDir, 'alien.sexp'),
      '(alien-package (format 1) (name alien-demo_leaf) (version "0.2.3") (caps none))\n',
    );
    fs.writeFileSync(path.join(pkgDir, 'lib', 'a.aln'), '(def a () -> i64 1)\n');
    fs.writeFileSync(path.join(pkgDir, 'lib', 'b.aln'), '(def b () -> i64 2)\n');

    const expectedSha = createHash('sha256')
      .update('(def a () -> i64 1)\n\n(def b () -> i64 2)\n')
      .digest('hex');
    const pin = computePackagePinMetadata(tmp, {
      name: 'demo_leaf',
      pkgPath: 'security-governance/demo_leaf',
      infraGroup: 'security-governance',
    });
    assert.equal(pin.sourceSha256, expectedSha);
    assert.equal(pin.pinSpec, `alien-demo_leaf@0.2.3#sha256:${expectedSha}`);
    assert.equal(pin.infraGroup, 'security-governance');
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

await test('isForkPullRequest accurately distinguishes same-repo PR, fork PR, deleted fork, and push', () => {
  assert.equal(
    isForkPullRequest('pull_request', { pull_request: { head: { repo: { full_name: 'AIKitLLC/alien-libs' } } } }, 'AIKitLLC/alien-libs'),
    false,
  );
  assert.equal(
    isForkPullRequest('pull_request', { pull_request: { head: { repo: { full_name: 'external/alien-libs' } } } }, 'AIKitLLC/alien-libs'),
    true,
  );
  assert.equal(
    isForkPullRequest('pull_request', { pull_request: { head: { repo: null } } }, 'AIKitLLC/alien-libs'),
    true,
  );
  assert.equal(isForkPullRequest('push', {}, 'AIKitLLC/alien-libs'), false);
});

await test('isMatchingVitalsIssue anchors to [Vitals][<pkg>] prefix and rejects PRs, mid-title, and unrelated issues', () => {
  assert.equal(isMatchingVitalsIssue({ number: 26, title: '[Vitals][coreprinciples] Per-Version Ledger' }, 'coreprinciples'), true);
  assert.equal(isMatchingVitalsIssue({ number: 26, title: '  [Vitals][coreprinciples] Per-Version Ledger' }, 'coreprinciples'), true);
  assert.equal(isMatchingVitalsIssue({ number: 55, title: 'Bug: [Vitals][coreprinciples] comment failed to update' }, 'coreprinciples'), false);
  assert.equal(isMatchingVitalsIssue({ number: 26, title: '[Vitals][coreprinciples] PR', pull_request: {} }, 'coreprinciples'), false);
  assert.equal(isMatchingVitalsIssue({ number: 24, title: 'Architecture: Categorize 24 libs' }, 'coreprinciples'), false);
  assert.equal(isMatchingVitalsIssue({ number: 27, title: '[Vitals][cropdiff] Per-Version Ledger' }, 'coreprinciples'), false);
});

await test('upsertCommentByMarker creates on first run, PATCHes on second run, and ignores hijacked user comments', async () => {
  const marker = buildVitalsMarker({ scope: 'pr-50', pkg: 'coreprinciples' });
  const gh = makeFakeGhClient({
    commentsByIssue: {
      26: [
        { id: 101, user: { login: 'external-attacker' }, body: `${marker}\nforged comment` },
      ],
    },
  });

  // First run: must ignore attacker's forged marker and POST a new bot-owned comment
  const first = await upsertCommentByMarker({
    ghClient: gh,
    issueNumber: 26,
    marker,
    body: `${marker}\nfirst real CI vitals`,
  });
  assert.equal(first.action, 'created');
  assert.equal(gh.calls.filter((c) => c.op === 'createIssueComment').length, 1);

  // Second run: must PATCH the bot's own comment in place (idempotent, zero spam)
  const second = await upsertCommentByMarker({
    ghClient: gh,
    issueNumber: 26,
    marker,
    body: `${marker}\nupdated real CI vitals`,
  });
  assert.equal(second.action, 'updated');
  assert.equal(second.commentId, first.commentId);
  assert.equal(gh.calls.filter((c) => c.op === 'createIssueComment').length, 1);
  assert.equal(gh.calls.filter((c) => c.op === 'updateIssueComment').length, 1);
});

await test('resolveTargetVitalsIssue validates explicit #N and auto-discovers lowest open [Vitals][<pkg>]', async () => {
  const gh = makeFakeGhClient({
    issues: [
      { number: 42, title: '[Vitals][tokenizer] Per-Version Ledger', state: 'open' },
      { number: 26, title: '[Vitals][coreprinciples] Per-Version Ledger', state: 'open' },
      { number: 24, title: 'Architecture RFC', state: 'open' },
      { number: 99, title: '[Vitals][coreprinciples] Duplicate', state: 'open' },
    ],
  });
  const cache = { items: null };

  const explicitOk = await resolveTargetVitalsIssue({
    pkgName: 'coreprinciples',
    targetSpec: { mode: 'issue', issueNumber: 26 },
    ghClient: gh,
    openIssuesCache: cache,
  });
  assert.equal(explicitOk.ok, true);
  assert.equal(explicitOk.issueNumber, 26);

  const explicitBad = await resolveTargetVitalsIssue({
    pkgName: 'coreprinciples',
    targetSpec: { mode: 'issue', issueNumber: 24 },
    ghClient: gh,
    openIssuesCache: cache,
  });
  assert.equal(explicitBad.ok, false);

  const explicitMissing = await resolveTargetVitalsIssue({
    pkgName: 'coreprinciples',
    targetSpec: { mode: 'issue', issueNumber: 99999 },
    ghClient: gh,
    openIssuesCache: cache,
  });
  assert.equal(explicitMissing.ok, false);
  assert.match(explicitMissing.error, /HTTP 404/);

  const autoFound = await resolveTargetVitalsIssue({
    pkgName: 'coreprinciples',
    targetSpec: { mode: 'auto', issueNumber: null },
    ghClient: gh,
    openIssuesCache: cache,
  });
  assert.equal(autoFound.ok, true);
  assert.equal(autoFound.issueNumber, 26);

  const autoMissing = await resolveTargetVitalsIssue({
    pkgName: 'brandnewpkg',
    targetSpec: { mode: 'auto', issueNumber: null },
    ghClient: gh,
    openIssuesCache: cache,
  });
  assert.equal(autoMissing.ok, true);
  assert.equal(autoMissing.issueNumber, null);
});

await test('executePostCiVitals upserts issue + PR comments on same-repo PR with zero leaks', async () => {
  const gh = makeFakeGhClient({
    issues: [
      { number: 26, title: '[Vitals][coreprinciples] Per-Version Benchmark, Memory Footprint, PIT & Pin Ledger', state: 'open' },
    ],
  });
  const prBody = `## 1. Root WHY & Linked Issues\nRoot WHY explained. Refs #26\n\n`
    + `## 2. Scope & Affected Packages\n| Package | Path |\n|---|---|\n| coreprinciples | security-governance/coreprinciples/ |\n\n`
    + `## 3. Target Vitals Issue(s) (For Automated CI Vitals Comment)\n| Package | Target Vitals Issue |\n|---|---|\n| \`coreprinciples\` | \`#26\` |\n`;

  const tmpSummary = path.join(os.tmpdir(), `step-summary-${Date.now()}.md`);
  try {
    const res1 = await executePostCiVitals({
      repoDir: REPO_ROOT,
      repo: 'AIKitLLC/alien-libs',
      eventName: 'pull_request',
      event: {
        pull_request: {
          number: 51,
          body: prBody,
          head: { sha: 'abcdef1234567890abcdef1234567890abcdef12', repo: { full_name: 'AIKitLLC/alien-libs' } },
        },
      },
      changedFiles: ['security-governance/coreprinciples/lib/coreprinciples.aln'],
      runId: '123456789',
      benchReport: makeFakeBenchReport('coreprinciples', { passedVerdict: true, withScaling: true }),
      ghClient: gh,
      stepSummaryPath: tmpSummary,
    });

    assert.equal(res1.ok, true, `Unexpected errors: ${res1.errors.join('; ')}`);
    assert.equal(res1.entries.length, 1);
    assert.equal(res1.entries[0].upsertResult.action, 'created');
    assert.equal(res1.prCommentResult.action, 'created');
    assert.equal(findHostPathLeaks(res1.entries[0].commentBody).length, 0);
    assert.equal(findHostPathLeaks(res1.summaryBody).length, 0);
    assert.ok(res1.entries[0].commentBody.includes('<!-- vitals-ci:v1 scope=pr-51 pkg=coreprinciples -->'));
    assert.ok(res1.entries[0].commentBody.includes('2500 ns/op'));
    assert.ok(res1.entries[0].commentBody.includes('10000 bps'));
    assert.ok(fs.readFileSync(tmpSummary, 'utf8').includes('<!-- vitals-ci:v1 scope=pr-51 summary -->'));

    // Re-run on same PR -> must PATCH both issue comment and PR summary comment (idempotent!)
    const res2 = await executePostCiVitals({
      repoDir: REPO_ROOT,
      repo: 'AIKitLLC/alien-libs',
      eventName: 'pull_request',
      event: {
        pull_request: {
          number: 51,
          body: prBody,
          head: { sha: 'fedcba0987654321fedcba0987654321fedcba09', repo: { full_name: 'AIKitLLC/alien-libs' } },
        },
      },
      changedFiles: ['security-governance/coreprinciples/lib/coreprinciples.aln'],
      runId: '123456790',
      benchReport: makeFakeBenchReport('coreprinciples', { passedVerdict: true, withScaling: false }),
      ghClient: gh,
    });
    assert.equal(res2.ok, true);
    assert.equal(res2.entries[0].upsertResult.action, 'updated');
    assert.equal(res2.prCommentResult.action, 'updated');
    assert.ok(res2.entries[0].commentBody.includes('no microbench probe'));
  } finally {
    fs.rmSync(tmpSummary, { force: true });
  }
});

await test('executePostCiVitals gracefully skips GitHub writes on fork PR while writing Step Summary', async () => {
  const gh = makeFakeGhClient({ issues: [] });
  const tmpSummary = path.join(os.tmpdir(), `fork-summary-${Date.now()}.md`);
  try {
    const res = await executePostCiVitals({
      repoDir: REPO_ROOT,
      repo: 'AIKitLLC/alien-libs',
      eventName: 'pull_request',
      event: {
        pull_request: {
          number: 77,
          body: '',
          head: { sha: '1111222233334444555566667777888899990000', repo: { full_name: 'fork-user/alien-libs' } },
        },
      },
      changedFiles: ['security-governance/coreprinciples/lib/coreprinciples.aln'],
      benchReport: makeFakeBenchReport('coreprinciples', { passedVerdict: true, withScaling: false }),
      ghClient: gh,
      stepSummaryPath: tmpSummary,
    });

    assert.equal(res.ok, true);
    assert.equal(res.forkReadOnly, true);
    assert.equal(res.canWrite, false);
    assert.equal(gh.calls.length, 0, 'Fork PR must make ZERO GitHub write/read API calls');
    assert.ok(fs.readFileSync(tmpSummary, 'utf8').includes('Fork-PR Safety Notice'));
  } finally {
    fs.rmSync(tmpSummary, { force: true });
  }
});

await test('executePostCiVitals handles missing [Vitals] issue under AUTO without creating duplicate issues', async () => {
  const gh = makeFakeGhClient({ issues: [] });
  const res = await executePostCiVitals({
    repoDir: REPO_ROOT,
    repo: 'AIKitLLC/alien-libs',
    eventName: 'pull_request',
    event: {
      pull_request: {
        number: 88,
        body: '## 3. Target Vitals Issue(s)\n| Package | Target |\n|---|---|\n| `coreprinciples` | `AUTO` |\n',
        head: { sha: 'aaaa1111bbbb2222cccc3333dddd4444eeee5555', repo: { full_name: 'AIKitLLC/alien-libs' } },
      },
    },
    changedFiles: ['security-governance/coreprinciples/lib/coreprinciples.aln'],
    benchReport: makeFakeBenchReport('coreprinciples', { passedVerdict: true, withScaling: false }),
    ghClient: gh,
  });

  assert.equal(res.ok, true);
  assert.equal(res.entries[0].missingVitalsIssue, true);
  assert.ok(res.summaryBody.includes('.github/ISSUE_TEMPLATE/vitals_ledger.md'));
  // Only the PR summary comment was created (no issue created, no issue comment posted)
  assert.equal(gh.calls.filter((c) => c.op === 'createIssueComment').length, 1);
  assert.equal(gh.calls.find((c) => c.op === 'createIssueComment').num, 88);
});

await test('executePostCiVitals detects Option B <group>/<pkg>/alien.sexp and formats main push scope', async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'vitals-optb-test-'));
  try {
    const pkgDir = path.join(tmp, 'ai-inference', 'rope');
    fs.mkdirSync(path.join(pkgDir, 'lib'), { recursive: true });
    fs.writeFileSync(path.join(pkgDir, 'alien.sexp'), '(alien-package (format 1) (name alien-rope) (version "0.1.2") (caps none))\n');
    fs.writeFileSync(path.join(pkgDir, 'lib', 'rope.aln'), '(def f () -> i64 42)\n');

    const gh = makeFakeGhClient({
      issues: [{ number: 36, title: '[Vitals][rope] Per-Version Benchmark, Memory Footprint, PIT & Pin Ledger', state: 'open' }],
    });

    const res = await executePostCiVitals({
      repoDir: tmp,
      repo: 'AIKitLLC/alien-libs',
      eventName: 'push',
      event: { ref: 'refs/heads/main', after: '1234567890abcdef1234567890abcdef12345678' },
      changedFiles: ['ai-inference/rope/alien.sexp'],
      benchReport: makeFakeBenchReport('rope', { passedVerdict: true, withScaling: false }),
      ghClient: gh,
    });

    assert.equal(res.ok, true);
    assert.equal(res.scope, 'main-1234567890ab');
    assert.equal(res.entries[0].upsertResult.action, 'created');
    assert.equal(res.prCommentResult, null);
    assert.ok(res.entries[0].commentBody.includes('<!-- vitals-ci:v1 scope=main-1234567890ab pkg=rope -->'));
    assert.ok(res.entries[0].commentBody.includes('ai-inference/rope/'));
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

await test('formatPackageIssueComment refuses leak injection', () => {
  const macPath = ['', 'Users', 'victim', 'secret'].join('/');
  assert.throws(
    () => formatPackageIssueComment({
      scope: 'pr-1',
      pin: {
        folder: 'coreprinciples',
        pkgPath: 'coreprinciples',
        infraGroup: null,
        manifestName: 'alien-coreprinciples',
        version: '0.1.0',
        caps: 'none',
        sourceFiles: [macPath],
        sourceSha256: 'a'.repeat(64),
        manifestSha256: 'b'.repeat(64),
        pinSpec: `alien-coreprinciples@0.1.0#sha256:${'a'.repeat(64)}`,
      },
      benchPkg: makeFakeBenchReport('coreprinciples').packages[0],
      envInfo: { platform: 'linux', arch: 'x64', alienVersion: 'alien v0.1.1', rssTool: '/usr/bin/time -v' },
      context: { repo: 'AIKitLLC/alien-libs', sha: 'a'.repeat(40), prNumber: 1 },
    }),
    /leak hygiene violation/,
  );
});

await test('createGitHubClient rejects cross-origin pagination prefix spoofing (api.github.com.evil.com)', async () => {
  const client = createGitHubClient({
    repo: 'AIKitLLC/alien-libs',
    token: 'test-token',
    apiBaseUrl: 'https://api.github.com',
    fetchImpl: async () => ({
      ok: true,
      status: 200,
      headers: new Headers({
        link: '<https://api.github.com.evil.com/repos/AIKitLLC/alien-libs/issues?page=2>; rel="next"',
      }),
      text: async () => '[]',
    }),
  });
  await assert.rejects(() => client.listOpenIssues(), /cross-origin pagination/);
});

await test('P1-1: executePostCiVitals resolves live Option B path on flat -> Option B migration PR', async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'vitals-move-test-'));
  try {
    const newDir = path.join(tmp, 'security-governance', 'redact');
    fs.mkdirSync(path.join(newDir, 'lib'), { recursive: true });
    fs.writeFileSync(path.join(newDir, 'alien.sexp'), '(alien-package (format 1) (name alien-redact) (version "0.1.1") (caps none))\n');
    fs.writeFileSync(path.join(newDir, 'lib', 'redact.aln'), '(def f () -> i64 7)\n');

    const gh = makeFakeGhClient({
      issues: [{ number: 34, title: '[Vitals][redact] Per-Version Ledger', state: 'open' }],
    });

    // Old flat path sorts BEFORE new Option B path; old path is deleted on disk!
    const res = await executePostCiVitals({
      repoDir: tmp,
      repo: 'AIKitLLC/alien-libs',
      eventName: 'pull_request',
      event: {
        pull_request: {
          number: 48,
          body: '## 3. Target Vitals Issue(s)\n| Package | Target |\n|---|---|\n| `redact` | `#34` |\n',
          head: { sha: '1111aaaa2222bbbb3333cccc4444dddd5555eeee', repo: { full_name: 'AIKitLLC/alien-libs' } },
        },
      },
      changedFiles: ['redact/lib/redact.aln', 'security-governance/redact/lib/redact.aln'],
      benchReport: makeFakeBenchReport('redact', { passedVerdict: true, withScaling: false }),
      ghClient: gh,
    });

    assert.equal(res.ok, true, `Unexpected errors: ${res.errors.join('; ')}`);
    assert.equal(res.skipped, false);
    assert.equal(res.entries.length, 1);
    assert.equal(res.entries[0].pin.pkgPath, 'security-governance/redact');
    assert.equal(res.entries[0].upsertResult.action, 'created');
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

await test('P1-3: executePostCiVitals prefers PR head.sha over synthetic GITHUB_SHA on pull_request', async () => {
  const gh = makeFakeGhClient({
    issues: [{ number: 26, title: '[Vitals][coreprinciples] Per-Version Ledger', state: 'open' }],
  });
  const mergeSha = 'deadbeef00000000000000000000000000000000';
  const headSha = 'cafebabe11112222333344445555666677778888';

  const res = await executePostCiVitals({
    repoDir: REPO_ROOT,
    repo: 'AIKitLLC/alien-libs',
    eventName: 'pull_request',
    event: {
      pull_request: {
        number: 60,
        body: '## 3. Target Vitals Issue(s)\n| Package | Target |\n|---|---|\n| `coreprinciples` | `#26` |\n',
        head: { sha: headSha, repo: { full_name: 'AIKitLLC/alien-libs' } },
      },
    },
    changedFiles: ['security-governance/coreprinciples/lib/coreprinciples.aln'],
    envSha: mergeSha,
    benchReport: makeFakeBenchReport('coreprinciples', { passedVerdict: true, withScaling: false }),
    ghClient: gh,
  });

  assert.equal(res.ok, true);
  assert.ok(res.entries[0].commentBody.includes(`/commit/${headSha}`), 'Must link PR head.sha, not merge SHA');
  assert.equal(res.entries[0].commentBody.includes(mergeSha), false, 'Must NOT leak synthetic GITHUB_SHA');
  assert.ok(res.summaryBody.includes(headSha.slice(0, 12)));
});

await test('P1-4: rejects closed explicit issue, follows multi-page pagination, and fails closed on pagination cap', async () => {
  const ghClosed = makeFakeGhClient({
    issues: [{ number: 26, title: '[Vitals][coreprinciples] Ledger', state: 'closed' }],
  });
  const closedRes = await resolveTargetVitalsIssue({
    pkgName: 'coreprinciples',
    targetSpec: { mode: 'issue', issueNumber: 26 },
    ghClient: ghClosed,
    openIssuesCache: { items: null },
  });
  assert.equal(closedRes.ok, false);
  assert.match(closedRes.error, /not open/i);

  // Multi-page pagination (3 pages -> all items collected)
  const pages = [
    [{ id: 1, user: { login: 'someone' }, body: 'p1' }],
    [{ id: 2, user: { login: 'someone' }, body: 'p2' }],
    [{ id: 3, user: { login: 'github-actions[bot]' }, body: '<!-- vitals-ci:v1 scope=pr-50 pkg=redact -->' }],
  ];
  const multiClient = createGitHubClient({
    repo: 'AIKitLLC/alien-libs',
    token: 'tok',
    apiBaseUrl: 'https://api.github.com',
    fetchImpl: async (url) => {
      const m = /[?&]page=(\d+)/.exec(url);
      const p = m ? Number.parseInt(m[1], 10) : 1;
      const nextHeader = p < 3
        ? { link: `<https://api.github.com/repos/AIKitLLC/alien-libs/issues/34/comments?per_page=100&page=${p + 1}>; rel="next"` }
        : {};
      return {
        ok: true,
        status: 200,
        headers: new Headers(nextHeader),
        text: async () => JSON.stringify(pages[p - 1]),
      };
    },
  });
  const allComments = await multiClient.listIssueComments(34, 5);
  assert.equal(allComments.length, 3);
  assert.equal(allComments[2].id, 3);

  // Truncation beyond maxPages MUST throw fail-closed
  await assert.rejects(() => multiClient.listIssueComments(34, 2), /pagination exceeded safety limit/);
});

await test('P1-5 & P2-8: --skip-bench renders SKIPPED (not FAIL), GC-64K perfguard fail surfaces FAIL, and bad Section 3 row errors fail closed', async () => {
  const resSkip = await executePostCiVitals({
    repoDir: REPO_ROOT,
    repo: 'AIKitLLC/alien-libs',
    eventName: 'pull_request',
    event: {},
    changedFiles: ['security-governance/coreprinciples/lib/coreprinciples.aln'],
    dryRun: true,
    skipBench: true,
  });
  assert.equal(resSkip.ok, true);
  assert.ok(resSkip.summaryBody.includes('**SKIPPED**'));
  assert.equal(resSkip.summaryBody.includes('**FAIL**'), false);
  assert.ok(resSkip.entries[0].commentBody.includes('SKIPPED (--skip-bench)'));
  assert.ok(resSkip.entries[0].commentBody.includes(resSkip.entries[0].pin.manifestSha256));
  assert.ok(resSkip.entries[0].commentBody.includes(resSkip.entries[0].pin.pinSpec));

  // GC-64K perfguard_verdict.passed === false must display FAIL even if gc64k.ok === true
  const badGcBench = makeFakeBenchReport('coreprinciples', { passedVerdict: true, withScaling: false });
  badGcBench.packages[0].gc64k.perfguard_verdict = { passed: false, code: 'rss-exceeded' };
  const resBadGc = await executePostCiVitals({
    repoDir: REPO_ROOT,
    repo: 'AIKitLLC/alien-libs',
    eventName: 'pull_request',
    event: {},
    changedFiles: ['security-governance/coreprinciples/lib/coreprinciples.aln'],
    dryRun: true,
    benchReport: badGcBench,
  });
  assert.equal(resBadGc.ok, false);
  assert.ok(resBadGc.summaryBody.includes('FAIL ('));
  assert.ok(resBadGc.entries[0].commentBody.includes('**FAIL**'));

  // Malformed / cross-repo Section 3 entry fails closed instead of silently falling back to AUTO
  const resBadSec3 = await executePostCiVitals({
    repoDir: REPO_ROOT,
    repo: 'AIKitLLC/alien-libs',
    eventName: 'pull_request',
    event: {
      pull_request: {
        number: 99,
        body: '## 3. Target Vitals Issue(s)\n| Package | Target |\n|---|---|\n| `coreprinciples` | `https://github.com/evil/repo/issues/26` |\n',
        head: { sha: 'a'.repeat(40), repo: { full_name: 'AIKitLLC/alien-libs' } },
      },
    },
    changedFiles: ['security-governance/coreprinciples/lib/coreprinciples.aln'],
    dryRun: true,
    benchReport: makeFakeBenchReport('coreprinciples', { passedVerdict: true, withScaling: false }),
  });
  assert.equal(resBadSec3.ok, false);
  assert.ok(resBadSec3.errors.some((e) => /cross-repository/i.test(e)));
});

await test('P2-6 & P2-8: git -c core.quotePath=false handles non-ASCII filenames & root commits, and computePackagePinMetadata rejects traversal', () => {
  assert.throws(
    () => computePackagePinMetadata(REPO_ROOT, { name: 'evil', pkgPath: '../outside', infraGroup: null }),
    /outside repository root/,
  );

  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'vitals-git-root-'));
  try {
    execFileSync('git', ['init', '-b', 'main'], { cwd: tmp });
    execFileSync('git', ['config', 'user.email', 'test@example.com'], { cwd: tmp });
    execFileSync('git', ['config', 'user.name', 'Test'], { cwd: tmp });
    fs.mkdirSync(path.join(tmp, 'coreprinciples', 'lib'), { recursive: true });
    fs.writeFileSync(path.join(tmp, 'coreprinciples', 'lib', 'café.aln'), '(def x () -> i64 1)\n');
    execFileSync('git', ['add', '.'], { cwd: tmp });
    execFileSync('git', ['commit', '-m', 'root'], { cwd: tmp });
    const rootSha = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: tmp, encoding: 'utf8' }).trim();

    const rootFiles = getPushChangedFiles(tmp, '0000000000000000000000000000000000000000', rootSha);
    assert.ok(rootFiles.some((f) => f.startsWith('coreprinciples/lib/')), `Expected root commit file, got: ${JSON.stringify(rootFiles)}`);

    fs.writeFileSync(path.join(tmp, 'coreprinciples', 'lib', 'café.aln'), '(def x () -> i64 2)\n');
    execFileSync('git', ['add', '.'], { cwd: tmp });
    execFileSync('git', ['commit', '-m', 'second'], { cwd: tmp });
    const diffFiles = getChangedFilesFromGit({ repoDir: tmp, baseRef: rootSha, headRef: 'HEAD' });
    assert.ok(diffFiles.some((f) => f.startsWith('coreprinciples/lib/') && !f.startsWith('"')), `Expected unquoted UTF-8 path, got: ${JSON.stringify(diffFiles)}`);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

console.log(`[PASS] post_ci_vitals.test.mjs (${passed} tests passed)`);
