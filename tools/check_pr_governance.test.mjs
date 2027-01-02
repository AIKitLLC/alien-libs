#!/usr/bin/env node
/**
 * tools/check_pr_governance.test.mjs
 *
 * Deterministic unit test suite for `tools/check_pr_governance.mjs`.
 * Zero external dependencies (pure Node 22 ESM).
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  detectModifiedPackages,
  findHostPathLeaks,
  normalizePackageCell,
  parseTargetIssueCell,
  validatePrGovernance,
} from './check_pr_governance.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

let passed = 0;
function test(name, fn) {
  try {
    fn();
    passed += 1;
  } catch (err) {
    console.error(`[FAIL] ${name}: ${err.message}`);
    throw err;
  }
}

function makeValidLibraryPrBody({
  pkg = 'coreprinciples',
  pkgPath = 'coreprinciples/',
  target = '#26',
  pitCell = '9885 bps (173/175, 0 unviable)',
  sha = '98e4e84539881bae9ef3a37fb64040812e65e421d392547bb0d5319c30b51819',
  extraSec1 = '',
  extraSec3 = '',
  extraSec4 = '',
  extraSec6 = '',
} = {}) {
  return `## 1. Root WHY & Linked Issues

- **Root WHY:** Eliminate transient string allocation in ${pkg} envelope formatting so bounded-heap runs stay within budget.
- **Linked Issues:** Refs #26, Refs AIKitLLC/lumilink-be#8033${extraSec1}

## 2. Scope & Affected Packages

| Package | Path / Infra Group | SemVer (\`prev -> curr\`) | \`--caps none\` | Summary |
|---|---|---|---|---|
| \`${pkg}\` | \`${pkgPath}\` | \`0.1.0 -> 0.1.1\` | \`PASS\` | Reduced transient allocations in core helper |

## 3. Target Vitals Issue(s) (For Automated CI Vitals Comment)

| Package | Target Vitals Issue (\`#<N>\` or \`AUTO\`) | Notes |
|---|---|---|
| \`${pkg}\` | \`${target}\` | Automated CI Vitals upsert target |
${extraSec3}

## 4. Local Pre-Push Vitals & PIT Evidence (SKY)

| Package | Version | \`source_sha256\` | \`alien-pit\` (K=2 bps, killed/total, \`0\` unviable) | New Pragmas | Local Speed / RSS Note | Closest Competitor Gap (SKY) |
|---|---|---|---|---:|---|---|
| \`${pkg}\` | \`0.1.1\` | \`${sha}\` | \`${pitCell}\` | \`0\` | 12.1 ms suite, 5.2 MiB RSS, GC-64K PASS | Trails Rust no_std baseline RSS floor |
${extraSec4}

## 5. Independent Red-Team Review (#8033 SKY)

- **Reviewer:** independent-redteam-auditor (fresh read-only context)
- **Adversarial Checks Covered:** Verified real measurements, untrusted input bounds, zero leaks, exact SHA-256 parity.
- **P0/P1 Findings & Disposition:** None — 0 P0/P1 findings on final commit.

## 6. Verification Checklist

> **SKY Rule:** Never tick a checkbox for a check that did not pass on the exact pushed commit SHA.

- [x] \`alien-fmt --check\` passed on all modified \`.aln\` files
- [x] \`--caps none --strict-types\` isolation verified
- [x] \`make -j test\` passed
- [x] \`node tools/bench_perf_mem.mjs --check\` passed
${extraSec6}
`;
}

function makeValidNonLibraryPrBody() {
  return `## 1. Root WHY & Linked Issues

- **Root WHY:** Standardize PR template, SSOT instructions, and automated CI Vitals commenting so every PR enforces #8033 SKY evidence.
- **Linked Issues:** Refs AIKitLLC/lumilink-be#8033

## 2. Scope & Affected Packages

N/A — non-library PR (no package lib/** files modified).
Updates \`.github/pull_request_template.md\`, \`.github/ISSUE_TEMPLATE/vitals_ledger.md\`, \`AGENTS.md\`, \`CONTRIBUTING.md\`, governance scripts, and workflows.

## 3. Target Vitals Issue(s) (For Automated CI Vitals Comment)

N/A — non-library PR (no package lib/** files modified).

## 4. Local Pre-Push Vitals & PIT Evidence (SKY)

N/A — non-library PR (no package lib/** files modified).
Local verification: \`node tools/check_pr_governance.test.mjs\` and \`node tools/post_ci_vitals.test.mjs\` both PASS.

## 5. Independent Red-Team Review (#8033 SKY)

- **Reviewer:** pr-gov-redteam (independent read-only audit)
- **Adversarial Checks Covered:** Workflow pull_request safety, zero shell interpolation, fork-PR read-only handling, path leak detection, cross-repo link rejection.
- **P0/P1 Findings & Disposition:** None — 0 P0/P1 findings.

## 6. Verification Checklist

- [x] \`node tools/check_pr_governance.test.mjs && node tools/post_ci_vitals.test.mjs\` passed
- [x] \`node ade/smoke-test.mjs\` passed
- [x] \`node registry/verify_registry.mjs\` passed
- [x] \`0\` absolute local home paths or secrets in diff
`;
}

test('detectModifiedPackages supports flat, Option B 6-group, underscores, and ignores non-package dirs', () => {
  const files = [
    'coreprinciples/lib/coreprinciples.aln',
    'edge_kernels_abi/lib/sub/codec.aln',
    'security-governance/redact/lib/redact.aln',
    'ai-inference/tokenizer/alien.sexp',
    'ade/skills/alien-leaf-dx/SKILL.md',
    'tools/check_pr_governance.mjs',
    'benchmarks/perf_mem_report.md',
    'registry/registry.json',
    'cabi/aikit_alien_leaves.h',
    '.github/workflows/pr-governance.yml',
    'coreprinciples/tests/coreprinciples_test.aln',
    '../escape/lib/evil.aln',
  ];

  const libOnly = detectModifiedPackages(files, { includeManifest: false });
  assert.deepEqual(
    libOnly.map((p) => ({ name: p.name, pkgPath: p.pkgPath, layout: p.layout, infraGroup: p.infraGroup })),
    [
      { name: 'coreprinciples', pkgPath: 'coreprinciples', layout: 'flat', infraGroup: null },
      { name: 'edge_kernels_abi', pkgPath: 'edge_kernels_abi', layout: 'flat', infraGroup: null },
      { name: 'redact', pkgPath: 'security-governance/redact', layout: 'option-b', infraGroup: 'security-governance' },
    ],
  );

  const withManifest = detectModifiedPackages(files, { includeManifest: true });
  assert.deepEqual(
    withManifest.map((p) => p.name),
    ['coreprinciples', 'edge_kernels_abi', 'redact', 'tokenizer'],
  );
  assert.equal(withManifest.find((p) => p.name === 'tokenizer').pkgPath, 'ai-inference/tokenizer');
});

test('normalizePackageCell preserves underscores and strips group/alien prefixes', () => {
  assert.equal(normalizePackageCell('`edge_kernels_abi`'), 'edge_kernels_abi');
  assert.equal(normalizePackageCell('security-governance/coreprinciples/'), 'coreprinciples');
  assert.equal(normalizePackageCell('**alien-quality_daemon**'), 'quality_daemon');
});

test('parseTargetIssueCell accepts same-repo #N, same-repo URL, and AUTO; rejects cross-repo & invalid', () => {
  assert.deepEqual(parseTargetIssueCell('#26', 'AIKitLLC/alien-libs'), { ok: true, mode: 'issue', issueNumber: 26, raw: '#26' });
  assert.deepEqual(parseTargetIssueCell('`AUTO`', 'AIKitLLC/alien-libs'), { ok: true, mode: 'auto', issueNumber: null, raw: 'AUTO' });
  assert.equal(parseTargetIssueCell('https://github.com/AIKitLLC/alien-libs/issues/42', 'AIKitLLC/alien-libs').issueNumber, 42);
  assert.equal(parseTargetIssueCell('[#34](https://github.com/AIKitLLC/alien-libs/issues/34)', 'AIKitLLC/alien-libs').issueNumber, 34);

  assert.equal(parseTargetIssueCell('https://github.com/evil/alien-libs/issues/26', 'AIKitLLC/alien-libs').ok, false);
  assert.equal(parseTargetIssueCell('evil/alien-libs#26', 'AIKitLLC/alien-libs').ok, false);
  assert.equal(parseTargetIssueCell('[#26](https://github.com/evil/repo/issues/26)', 'AIKitLLC/alien-libs').ok, false);
  assert.equal(parseTargetIssueCell('#0', 'AIKitLLC/alien-libs').ok, false);
  assert.equal(parseTargetIssueCell('https://github.com/AIKitLLC/alien-libs/issues/26#issuecomment-123', 'AIKitLLC/alien-libs').ok, false);
  assert.equal(parseTargetIssueCell('N/A', 'AIKitLLC/alien-libs').ok, false);
});

test('valid library PR (flat layout, explicit #26, CRLF line endings) passes', () => {
  const body = makeValidLibraryPrBody().replace(/\n/g, '\r\n');
  const res = validatePrGovernance({
    prBody: body,
    changedFiles: ['coreprinciples/lib/coreprinciples.aln', 'coreprinciples/tests/coreprinciples_test.aln'],
    repo: 'AIKitLLC/alien-libs',
  });
  assert.equal(res.ok, true, `Unexpected errors: ${res.errors.join('; ')}`);
  assert.equal(res.isLibraryPr, true);
  assert.equal(res.targets.coreprinciples.issueNumber, 26);
});

test('valid library PR (Option B 6-group path + AUTO target + multi-package) passes', () => {
  const body = makeValidLibraryPrBody({
    pkg: 'redact',
    pkgPath: 'security-governance/redact/',
    target: 'AUTO',
    extraSec3: '| `quality_daemon` | `#45` | Explicit target |',
    extraSec4: '| `quality_daemon` | `0.1.0` | `abcdef1234567890` | `10000 bps (120/120, 0 unviable)` | `0` | 9.5 ms, 2.0 MiB RSS | Honest gap note |',
  }).replace(
    '| `redact` | `security-governance/redact/` | `0.1.0 -> 0.1.1` | `PASS` | Reduced transient allocations in core helper |',
    '| `redact` | `security-governance/redact/` | `0.1.0 -> 0.1.1` | `PASS` | Tightened scanner |\n| `quality_daemon` | `verification-dx/quality_daemon/` | `0.1.0 -> 0.1.1` | `PASS` | Added check |',
  );
  const res = validatePrGovernance({
    prBody: body,
    changedFiles: [
      'security-governance/redact/lib/redact.aln',
      'verification-dx/quality_daemon/lib/quality_daemon.aln',
    ],
    repo: 'AIKitLLC/alien-libs',
  });
  assert.equal(res.ok, true, `Unexpected errors: ${res.errors.join('; ')}`);
  assert.equal(res.targets.redact.mode, 'auto');
  assert.equal(res.targets.quality_daemon.issueNumber, 45);
});

test('valid non-library PR passes when zero lib/** files change', () => {
  const res = validatePrGovernance({
    prBody: makeValidNonLibraryPrBody(),
    changedFiles: ['.github/pull_request_template.md', 'AGENTS.md', 'tools/check_pr_governance.mjs'],
    repo: 'AIKitLLC/alien-libs',
  });
  assert.equal(res.ok, true, `Unexpected errors: ${res.errors.join('; ')}`);
  assert.equal(res.isLibraryPr, false);
});

test('untouched .github/pull_request_template.md fails closed on placeholders & unchecked boxes', () => {
  const template = fs.readFileSync(path.join(REPO_ROOT, '.github', 'pull_request_template.md'), 'utf8');
  const res = validatePrGovernance({
    prBody: template,
    changedFiles: ['coreprinciples/lib/coreprinciples.aln'],
    repo: 'AIKitLLC/alien-libs',
  });
  assert.equal(res.ok, false);
  assert.ok(res.errors.some((e) => /placeholder/i.test(e)));
  assert.ok(res.errors.some((e) => /Section 6/.test(e)));
});

test('rejects missing section and spoofed heading inside HTML comment or code fence', () => {
  const body = makeValidNonLibraryPrBody().replace(
    '## 5. Independent Red-Team Review (#8033 SKY)',
    '<!-- ## 5. Independent Red-Team Review (#8033 SKY) -->\n```md\n## 5. Independent Red-Team Review (#8033 SKY)\n```',
  );
  const res = validatePrGovernance({
    prBody: body,
    changedFiles: ['README.md'],
  });
  assert.equal(res.ok, false);
  assert.ok(res.errors.some((e) => e.includes('Missing required section: ## 5.')));
});

test('rejects fake N/A non-library PR bypass when flat or Option B lib/** file is modified', () => {
  const flatRes = validatePrGovernance({
    prBody: makeValidNonLibraryPrBody(),
    changedFiles: ['rope/lib/rope.aln'],
  });
  assert.equal(flatRes.ok, false);
  assert.ok(flatRes.errors.some((e) => e.includes('Section 3 cannot use "N/A')));
  assert.ok(flatRes.errors.some((e) => e.includes('Section 4 cannot use "N/A')));

  const optBRes = validatePrGovernance({
    prBody: makeValidNonLibraryPrBody(),
    changedFiles: ['ai-inference/rope/lib/rope.aln'],
  });
  assert.equal(optBRes.ok, false);
  assert.ok(optBRes.errors.some((e) => e.includes('rope')));
});

test('rejects missing package row in Section 3 or Section 4', () => {
  const res = validatePrGovernance({
    prBody: makeValidLibraryPrBody({ pkg: 'coreprinciples' }),
    changedFiles: ['coreprinciples/lib/coreprinciples.aln', 'cropdiff/lib/cropdiff.aln'],
  });
  assert.equal(res.ok, false);
  assert.ok(res.errors.some((e) => e.includes('Section 3') && e.includes('cropdiff')));
  assert.ok(res.errors.some((e) => e.includes('Section 4') && e.includes('cropdiff')));
});

test('rejects cross-repo spoofed issue link in Section 3', () => {
  const res = validatePrGovernance({
    prBody: makeValidLibraryPrBody({ target: 'https://github.com/attacker/alien-libs/issues/26' }),
    changedFiles: ['coreprinciples/lib/coreprinciples.aln'],
  });
  assert.equal(res.ok, false);
  assert.ok(res.errors.some((e) => /cross-repository/i.test(e)));
});

test('rejects invalid PIT evidence (<9000 bps, >10000 bps, killed>total, non-zero unviable, missing sha)', () => {
  const lowPit = validatePrGovernance({
    prBody: makeValidLibraryPrBody({ pitCell: '8999 bps (89/100, 0 unviable)' }),
    changedFiles: ['coreprinciples/lib/coreprinciples.aln'],
  });
  assert.equal(lowPit.ok, false);
  assert.ok(lowPit.errors.some((e) => /out-of-policy alien-pit score/.test(e)));

  const overPit = validatePrGovernance({
    prBody: makeValidLibraryPrBody({ pitCell: '15000 bps (100/100, 0 unviable)' }),
    changedFiles: ['coreprinciples/lib/coreprinciples.aln'],
  });
  assert.equal(overPit.ok, false);

  const badRatio = validatePrGovernance({
    prBody: makeValidLibraryPrBody({ pitCell: '9900 bps (180/175, 0 unviable)' }),
    changedFiles: ['coreprinciples/lib/coreprinciples.aln'],
  });
  assert.equal(badRatio.ok, false);
  assert.ok(badRatio.errors.some((e) => /invalid killed\/total ratio/.test(e)));

  const unviable = validatePrGovernance({
    prBody: makeValidLibraryPrBody({ pitCell: '9800 bps (170/175, 2 unviable)' }),
    changedFiles: ['coreprinciples/lib/coreprinciples.aln'],
  });
  assert.equal(unviable.ok, false);
  assert.ok(unviable.errors.some((e) => /non-zero unviable/.test(e)));

  const zeroSha = validatePrGovernance({
    prBody: makeValidLibraryPrBody({ sha: '0000000000000000' }),
    changedFiles: ['coreprinciples/lib/coreprinciples.aln'],
  });
  assert.equal(zeroSha.ok, false);
  assert.ok(zeroSha.errors.some((e) => /source_sha256/.test(e)));
});

test('detects macOS/Linux/Windows home path leaks and secret tokens even inside code fences', () => {
  const macPath = ['', 'Users', 'alice', 'dev', 'alien-libs'].join('/');
  const linuxPath = ['', 'home', 'bob', 'src'].join('/') + '/';
  const winPath = `C:\\${'Users'}\\charlie\\repo`;
  const fakeGh = `${'gh'}${'p'}_${'a'.repeat(24)}`;

  assert.equal(findHostPathLeaks(`\`\`\`\n${macPath}\n\`\`\``).length, 1);
  assert.equal(findHostPathLeaks(`file://${macPath}`).length, 1);
  assert.equal(findHostPathLeaks(`path=${linuxPath}`).length, 1);
  assert.equal(findHostPathLeaks(`dir ${winPath}`).length, 1);
  assert.equal(findHostPathLeaks(`token=${fakeGh}`).length, 1);

  const res = validatePrGovernance({
    prBody: makeValidNonLibraryPrBody() + `\n<!-- hidden ${macPath} -->\n`,
    changedFiles: ['README.md'],
  });
  assert.equal(res.ok, false);
  assert.ok(res.errors.some((e) => /macos-home-path/.test(e)));
});

test('rejects TBD/TODO markers in active sections', () => {
  const body = makeValidNonLibraryPrBody().replace('None — 0 P0/P1 findings.', 'TBD after merge');
  const res = validatePrGovernance({
    prBody: body,
    changedFiles: ['README.md'],
  });
  assert.equal(res.ok, false);
  assert.ok(res.errors.some((e) => /unresolved marker: TBD/i.test(e)));
});

test('rejects out-of-order sections and missing linked issue reference', () => {
  const noLink = makeValidNonLibraryPrBody().replace('Refs AIKitLLC/lumilink-be#8033', 'no tracking issue');
  const resNoLink = validatePrGovernance({ prBody: noLink, changedFiles: ['README.md'] });
  assert.equal(resNoLink.ok, false);
  assert.ok(resNoLink.errors.some((e) => /Section 1 must link at least one issue/.test(e)));

  const swapped = `## 2. Scope & Affected Packages\nN/A — non-library PR (no package lib/** files modified)\n\n`
    + `## 1. Root WHY & Linked Issues\nRoot WHY explained clearly. Refs #24\n\n`
    + `## 3. Target Vitals Issue(s)\nN/A — non-library PR\n\n`
    + `## 4. Local Pre-Push Vitals & PIT Evidence\nN/A — non-library PR\n\n`
    + `## 5. Independent Red-Team Review\nReviewer: audit agent, 0 P0/P1 findings.\n\n`
    + `## 6. Verification Checklist\n- [x] a\n- [x] b\n- [x] c\n`;
  const resOrder = validatePrGovernance({ prBody: swapped, changedFiles: ['README.md'] });
  assert.equal(resOrder.ok, false);
  assert.ok(resOrder.errors.some((e) => /in order 1\.\.6/.test(e)));
});

test('P1-1: detectModifiedPackages preserves both flat and Option B candidates on migration rename', () => {
  const pkgs = detectModifiedPackages(
    ['redact/lib/redact.aln', 'security-governance/redact/lib/redact.aln'],
    { includeManifest: true },
  );
  assert.equal(pkgs.length, 1);
  assert.equal(pkgs[0].name, 'redact');
  assert.deepEqual(
    pkgs[0].candidates.map((c) => ({ pkgPath: c.pkgPath, layout: c.layout })),
    [
      { pkgPath: 'redact', layout: 'flat' },
      { pkgPath: 'security-governance/redact', layout: 'option-b' },
    ],
  );
});

test('P1-2: Section 4 enforces per-column PIT/SHA/Pragmas, bps==killed/total math, and rejects duplicates', () => {
  // Cross-column spoofing: 0 bps in alien-pit + 9500 bps in Speed Note + 99 New Pragmas
  const spoofedBps = makeValidLibraryPrBody({
    pitCell: '0 bps (0/175, 0 unviable)',
  })
    .replace('| `0` | 12.1 ms suite, 5.2 MiB RSS, GC-64K PASS |', '| `99` | scaling ratio 9500 bps |');
  const resSpoof = validatePrGovernance({
    prBody: spoofedBps,
    changedFiles: ['coreprinciples/lib/coreprinciples.aln'],
  });
  assert.equal(resSpoof.ok, false);
  assert.ok(resSpoof.errors.some((e) => /out-of-policy alien-pit score 0 bps/.test(e)));
  assert.ok(resSpoof.errors.some((e) => /New Pragmas column must be 0/.test(e)));

  // Math inconsistency: 9885 bps claimed with 1/175 killed (actually 57 bps)
  const mathLie = makeValidLibraryPrBody({
    pitCell: '9885 bps (1/175, 0 unviable)',
  });
  const resMath = validatePrGovernance({
    prBody: mathLie,
    changedFiles: ['coreprinciples/lib/coreprinciples.aln'],
  });
  assert.equal(resMath.ok, false);
  assert.ok(resMath.errors.some((e) => /below the 9000 bps policy floor/.test(e)));

  // Math mismatch within >=9000 range: 9999 bps claimed with 91/100 killed (9100 bps)
  const mathDrift = makeValidLibraryPrBody({
    pitCell: '9999 bps (91/100, 0 unviable)',
  });
  const resDrift = validatePrGovernance({
    prBody: mathDrift,
    changedFiles: ['coreprinciples/lib/coreprinciples.aln'],
  });
  assert.equal(resDrift.ok, false);
  assert.ok(resDrift.errors.some((e) => /does not match killed\/total/.test(e)));

  // Cross-column SHA spoofing: "none" in source_sha256 + hex in Speed Note
  const shaSpoof = makeValidLibraryPrBody({ sha: 'none' }).replace(
    '12.1 ms suite, 5.2 MiB RSS, GC-64K PASS',
    'deadbeefcafe1234',
  );
  const resSha = validatePrGovernance({
    prBody: shaSpoof,
    changedFiles: ['coreprinciples/lib/coreprinciples.aln'],
  });
  assert.equal(resSha.ok, false);
  assert.ok(resSha.errors.some((e) => /source_sha256 column/.test(e)));

  // Non-zero New Pragmas
  const nonZeroPragmas = makeValidLibraryPrBody().replace('| `0` | 12.1 ms', '| `5` | 12.1 ms');
  const resPragmas = validatePrGovernance({
    prBody: nonZeroPragmas,
    changedFiles: ['coreprinciples/lib/coreprinciples.aln'],
  });
  assert.equal(resPragmas.ok, false);
  assert.ok(resPragmas.errors.some((e) => /New Pragmas column must be 0/.test(e)));

  // Duplicate package row in Section 4
  const dupRow = makeValidLibraryPrBody({
    extraSec4: '| `coreprinciples` | `0.1.1` | `98e4e84539881bae` | `9885 bps (173/175, 0 unviable)` | `0` | dup | gap |',
  });
  const resDup = validatePrGovernance({
    prBody: dupRow,
    changedFiles: ['coreprinciples/lib/coreprinciples.aln'],
  });
  assert.equal(resDup.ok, false);
  assert.ok(resDup.errors.some((e) => /Section 4 contains duplicate row/.test(e)));
});

test('P2-7: rejects backtick-wrapped TBD in prose and placeholders under extra ## Notes headings', () => {
  const backtickTbd = makeValidNonLibraryPrBody().replace(
    'None — 0 P0/P1 findings.',
    '`TBD` pending review.',
  );
  const res1 = validatePrGovernance({ prBody: backtickTbd, changedFiles: ['README.md'] });
  assert.equal(res1.ok, false);
  assert.ok(res1.errors.some((e) => /unresolved marker: `TBD`/i.test(e)));

  const extraSection = `${makeValidNonLibraryPrBody()}\n## Extra Notes\nTODO fill in details later\n`;
  const res2 = validatePrGovernance({ prBody: extraSection, changedFiles: ['README.md'] });
  assert.equal(res2.ok, false);
  assert.ok(res2.errors.some((e) => /unresolved marker: TODO/i.test(e)));
});

console.log(`[PASS] check_pr_governance.test.mjs (${passed} tests passed)`);
