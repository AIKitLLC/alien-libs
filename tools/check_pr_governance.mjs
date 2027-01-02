#!/usr/bin/env node
/**
 * tools/check_pr_governance.mjs
 *
 * Fail-closed PR format & governance validator for AIKitLLC/alien-libs (#8033 SKY).
 * Zero external dependencies (pure Node 22 ESM).
 *
 * Enforces:
 *   1. All 6 canonical sections (`## 1.` .. `## 6.`) present in ascending order (outside fences/comments).
 *   2. Zero absolute local home paths or leaked credential/token patterns anywhere in the raw PR body.
 *   3. Zero unfilled placeholder tokens (`<pkg>`, `<N>`, `<ID>`, `TBD`, `TODO`, etc.) in active content/tables.
 *   4. Linked issue reference (`Fixes`/`Closes`/`Resolves`/`Refs #<n>` or GitHub issue URL) in Section 1.
 *   5. Package change detection across BOTH flat (`<pkg>/lib/**`) and Option B 6-group (`<group>/<pkg>/lib/**`)
 *      physical layouts, ignoring non-package directories (`ade/`, `benchmarks/`, `cabi/`, `docs/`, `registry/`,
 *      `tools/`, `vitals/`, `.github/`).
 *   6. When >= 1 library package `lib/**` is modified:
 *      - Rejects `N/A — non-library PR` bypasses in Sections 2, 3, and 4.
 *      - Requires every modified package listed in Section 2.
 *      - Requires every modified package mapped in Section 3 to a same-repo `#<N>` issue or `AUTO`
 *        (rejecting cross-repo spoofing).
 *      - Requires every modified package in Section 4 to report real local K=2 `alien-pit` evidence
 *        (9000..10000 bps, killed/total with 0 < total and killed <= total, 0 unviable), version, and hex source_sha256.
 *   7. When 0 library `lib/**` files are modified: allows explicit `N/A — non-library PR` in Sections 3 & 4
 *      while still strictly enforcing Sections 1, 2, 5, 6 and zero leaks.
 */

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEFAULT_REPO_ROOT = path.resolve(__dirname, '..');

export const INFRA_GROUPS = new Set([
  'ai-inference',
  'algorithms-math',
  'audio-speech',
  'graphics-media',
  'security-governance',
  'verification-dx',
]);

export const NON_PACKAGE_DIRS = new Set([
  '.git',
  '.github',
  'ade',
  'benchmarks',
  'build',
  'cabi',
  'docs',
  'node_modules',
  'registry',
  'tools',
  'vitals',
]);

export const PKG_NAME_RE = /^[a-z][a-z0-9_-]{0,31}$/;
const REPO_SLUG_RE = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/;

const REQUIRED_SECTIONS = [
  { num: 1, label: '## 1. Root WHY & Linked Issues', re: /^##\s+1\.\s+Root\s+WHY\b/i },
  { num: 2, label: '## 2. Scope & Affected Packages', re: /^##\s+2\.\s+Scope\b/i },
  { num: 3, label: '## 3. Target Vitals Issue(s) (For Automated CI Vitals Comment)', re: /^##\s+3\.\s+Target\s+Vitals\s+Issue/i },
  { num: 4, label: '## 4. Local Pre-Push Vitals & PIT Evidence (SKY)', re: /^##\s+4\.\s+Local\s+Pre-Push\s+Vitals\b/i },
  { num: 5, label: '## 5. Independent Red-Team Review (#8033 SKY)', re: /^##\s+5\.\s+Independent\s+Red-Team\s+Review\b/i },
  { num: 6, label: '## 6. Verification Checklist', re: /^##\s+6\.\s+Verification\s+Checklist\b/i },
];

// Programmatically constructed so repository self-scans remain 0-match clean.
const LEAK_RULES = [
  {
    kind: 'macos-home-path',
    re: new RegExp(`\\/${'Users'}\\/`, 'g'),
  },
  {
    kind: 'linux-home-path',
    re: new RegExp(`(?:^|[\\s"'\`(=:,;\\[]|file:\\/\\/)\\/${'home'}\\/[A-Za-z0-9._-]+\\/`, 'g'),
  },
  {
    kind: 'windows-home-path',
    re: new RegExp(`[A-Za-z]:\\\\${'Users'}\\\\[A-Za-z0-9._-]+`, 'gi'),
  },
  {
    kind: 'github-classic-token',
    re: new RegExp(`${'gh'}${'p'}_[A-Za-z0-9]{20,}`, 'g'),
  },
  {
    kind: 'github-fine-grained-token',
    re: new RegExp(`${'github'}_${'pat'}_[A-Za-z0-9_]{20,}`, 'g'),
  },
  {
    kind: 'api-secret-key',
    re: new RegExp(`${'sk'}-(?:${'live'}|${'proj'})-[A-Za-z0-9_-]{10,}`, 'g'),
  },
  {
    kind: 'aws-access-key',
    re: new RegExp(`${'AK'}${'IA'}[0-9A-Z]{16}`, 'g'),
  },
];

const PLACEHOLDER_TOKENS_RE = /<(?:pkg|package|N|ID|sha|sha256|ver|version|prev|curr|group|reviewer|bps|killed|total|owner|repo|issue-number|concise [^>]+|Explain [^>]+|independent [^>]+|verified [^>]+|untrusted [^>]+|malformed [^>]+|exact [^>]+|list [^>]+|measured [^>]+|honest [^>]+)>/i;
const PLACEHOLDER_WORDS_RE = /\b(?:TBD|TODO|FIXME|REPLACE_ME|FILL_ME)\b/i;
const NA_NON_LIB_RE = /\bN\/A\b(?:\s*[-—–:]\s*|\s+)non-library\s+PR\b/i;
const LINKED_ISSUE_RE = /(?:Fixes|Closes|Resolves|Refs|Related(?:\s+to)?)\s*:?\s*(?:(?:[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+)?#[1-9]\d*|https:\/\/github\.com\/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+\/issues\/[1-9]\d*)/i;

function escapeRegex(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function normalizeNewlines(s) {
  return String(s ?? '').replace(/\r\n/g, '\n').replace(/\r/g, '\n');
}

/**
 * Detects modified Pure-Alien library packages from a list of changed file paths.
 * Supports BOTH flat (`<pkg>/lib/**`) and Option B 6-group (`<group>/<pkg>/lib/**`) layouts.
 * When `includeManifest` is true, also detects `<pkg>/alien.sexp` and `<group>/<pkg>/alien.sexp`.
 */
export function detectModifiedPackages(changedFiles, { includeManifest = false } = {}) {
  const map = new Map();
  if (!Array.isArray(changedFiles)) return [];

  const upsertCandidate = ({ name, pkgPath, infraGroup, layout, isLib, isManifest, rel }) => {
    let entry = map.get(name);
    if (!entry) {
      entry = {
        name,
        pkgPath,
        infraGroup,
        layout,
        hasLibChanges: isLib,
        hasManifestChanges: isManifest,
        files: [rel],
        candidates: [
          {
            pkgPath,
            infraGroup,
            layout,
            hasLibChanges: isLib,
            hasManifestChanges: isManifest,
            files: [rel],
          },
        ],
      };
      map.set(name, entry);
      return;
    }

    entry.files.push(rel);
    if (isLib) entry.hasLibChanges = true;
    if (isManifest) entry.hasManifestChanges = true;

    let cand = entry.candidates.find((c) => c.pkgPath === pkgPath);
    if (!cand) {
      cand = {
        pkgPath,
        infraGroup,
        layout,
        hasLibChanges: isLib,
        hasManifestChanges: isManifest,
        files: [rel],
      };
      entry.candidates.push(cand);
    } else {
      cand.files.push(rel);
      if (isLib) cand.hasLibChanges = true;
      if (isManifest) cand.hasManifestChanges = true;
    }
  };

  for (const raw of changedFiles) {
    if (typeof raw !== 'string') continue;
    const rel = raw.trim().replace(/\\/g, '/').replace(/^\.\//, '').replace(/^\/+/, '');
    if (!rel) continue;
    const parts = rel.split('/').filter(Boolean);
    if (parts.some((p) => p === '..' || p === '.')) continue;

    // Option B 6-group physical layout: <group>/<pkg>/lib/** or <group>/<pkg>/alien.sexp
    if (parts.length >= 3 && INFRA_GROUPS.has(parts[0]) && PKG_NAME_RE.test(parts[1])) {
      const isLib = parts[2] === 'lib' && parts.length >= 4;
      const isManifest = includeManifest && parts[2] === 'alien.sexp' && parts.length === 3;
      if (isLib || isManifest) {
        upsertCandidate({
          name: parts[1],
          pkgPath: `${parts[0]}/${parts[1]}`,
          infraGroup: parts[0],
          layout: 'option-b',
          isLib,
          isManifest,
          rel,
        });
      }
      continue;
    }

    // Flat layout: <pkg>/lib/** or <pkg>/alien.sexp
    if (
      parts.length >= 2
      && !NON_PACKAGE_DIRS.has(parts[0])
      && !INFRA_GROUPS.has(parts[0])
      && PKG_NAME_RE.test(parts[0])
    ) {
      const isLib = parts[1] === 'lib' && parts.length >= 3;
      const isManifest = includeManifest && parts[1] === 'alien.sexp' && parts.length === 2;
      if (isLib || isManifest) {
        upsertCandidate({
          name: parts[0],
          pkgPath: parts[0],
          infraGroup: null,
          layout: 'flat',
          isLib,
          isManifest,
          rel,
        });
      }
    }
  }

  return [...map.values()].sort((a, b) => a.name.localeCompare(b.name));
}

/**
 * Scans raw text (including code blocks and HTML comments) for local home path and credential leaks.
 * Never returns matched secret strings, only category and 1-based line number.
 */
export function findHostPathLeaks(rawText) {
  const text = normalizeNewlines(rawText);
  const lines = text.split('\n');
  const leaks = [];
  for (let idx = 0; idx < lines.length; idx += 1) {
    const line = lines[idx];
    for (const rule of LEAK_RULES) {
      rule.re.lastIndex = 0;
      if (rule.re.test(line)) {
        leaks.push({ kind: rule.kind, line: idx + 1 });
      }
    }
  }
  return leaks;
}

/**
 * Strips HTML comments (`<!-- ... -->`) outside fenced code blocks, and optionally strips fenced code blocks.
 * Unclosed HTML comments are stripped to end-of-text so hidden text cannot spoof content.
 */
export function stripCommentsAndFences(text, { stripFences = true } = {}) {
  const lines = normalizeNewlines(text).split('\n');
  const out = [];
  let inFence = false;
  let fenceChar = '';
  let fenceLen = 0;
  let inComment = false;

  for (const line of lines) {
    if (!inComment) {
      const fenceMatch = /^\s*(`{3,}|~{3,})/.exec(line);
      if (fenceMatch) {
        const marker = fenceMatch[1];
        if (!inFence) {
          inFence = true;
          fenceChar = marker[0];
          fenceLen = marker.length;
          if (!stripFences) out.push(line);
          continue;
        }
        if (marker[0] === fenceChar && marker.length >= fenceLen && /^\s*(`{3,}|~{3,})\s*$/.test(line)) {
          inFence = false;
          fenceChar = '';
          fenceLen = 0;
          if (!stripFences) out.push(line);
          continue;
        }
      }
    }

    if (inFence) {
      if (!stripFences) out.push(line);
      continue;
    }

    let cur = line;
    let visible = '';
    let pos = 0;
    while (pos < cur.length) {
      if (inComment) {
        const end = cur.indexOf('-->', pos);
        if (end === -1) {
          pos = cur.length;
        } else {
          inComment = false;
          pos = end + 3;
        }
      } else {
        const start = cur.indexOf('<!--', pos);
        if (start === -1) {
          visible += cur.slice(pos);
          pos = cur.length;
        } else {
          visible += cur.slice(pos, start);
          inComment = true;
          pos = start + 4;
        }
      }
    }
    out.push(visible);
  }
  return out.join('\n');
}

/**
 * Parses level-2 `## N. ...` sections from a PR body while ignoring headings inside fenced code blocks
 * or HTML comments.
 */
export function parsePrSections(prBody) {
  const normalized = normalizeNewlines(prBody);
  const lines = normalized.split('\n');
  let inFence = false;
  let fenceChar = '';
  let fenceLen = 0;
  let inComment = false;

  const headings = [];
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];

    if (!inComment) {
      const fm = /^\s*(`{3,}|~{3,})/.exec(line);
      if (fm) {
        const marker = fm[1];
        if (!inFence) {
          inFence = true;
          fenceChar = marker[0];
          fenceLen = marker.length;
          continue;
        }
        if (marker[0] === fenceChar && marker.length >= fenceLen && /^\s*(`{3,}|~{3,})\s*$/.test(line)) {
          inFence = false;
          fenceChar = '';
          fenceLen = 0;
          continue;
        }
      }
    }
    if (inFence) continue;

    // Strip HTML comments on this line while tracking multi-line comments
    let visible = '';
    let pos = 0;
    while (pos < line.length) {
      if (inComment) {
        const end = line.indexOf('-->', pos);
        if (end === -1) {
          pos = line.length;
        } else {
          inComment = false;
          pos = end + 3;
        }
      } else {
        const start = line.indexOf('<!--', pos);
        if (start === -1) {
          visible += line.slice(pos);
          pos = line.length;
        } else {
          visible += line.slice(pos, start);
          inComment = true;
          pos = start + 4;
        }
      }
    }

    const trimmed = visible.trim();
    if (/^##\s+/.test(trimmed)) {
      let matchedNum = null;
      for (const req of REQUIRED_SECTIONS) {
        if (req.re.test(trimmed)) {
          matchedNum = req.num;
          break;
        }
      }
      headings.push({
        num: matchedNum,
        heading: trimmed,
        lineIndex: i,
      });
    }
  }

  const sections = new Map();
  const duplicates = [];
  const order = [];

  for (let h = 0; h < headings.length; h += 1) {
    const cur = headings[h];
    const nextLine = h + 1 < headings.length ? headings[h + 1].lineIndex : lines.length;
    const rawBody = lines.slice(cur.lineIndex + 1, nextLine).join('\n');
    const cleanBody = stripCommentsAndFences(rawBody, { stripFences: true }).trim();
    const cleanWithFences = stripCommentsAndFences(rawBody, { stripFences: false }).trim();
    if (cur.num !== null) {
      if (sections.has(cur.num)) {
        duplicates.push(cur.num);
      } else {
        order.push(cur.num);
        sections.set(cur.num, {
          num: cur.num,
          heading: cur.heading,
          rawBody,
          cleanBody,
          cleanWithFences,
        });
      }
    }
  }

  return { sections, order, duplicates };
}

function splitTableRow(line) {
  const trimmed = line.trim();
  if (!trimmed.includes('|')) return null;
  let inner = trimmed;
  if (inner.startsWith('|')) inner = inner.slice(1);
  if (inner.endsWith('|') && !inner.endsWith('\\|')) inner = inner.slice(0, -1);
  const cells = [];
  let cur = '';
  for (let i = 0; i < inner.length; i += 1) {
    if (inner[i] === '\\' && inner[i + 1] === '|') {
      cur += '|';
      i += 1;
    } else if (inner[i] === '|') {
      cells.push(cur.trim());
      cur = '';
    } else {
      cur += inner[i];
    }
  }
  cells.push(cur.trim());
  return cells;
}

function isSeparatorRow(cells) {
  return Array.isArray(cells) && cells.length >= 2 && cells.every((c) => /^:?-{2,}:?$/.test(c.trim()));
}

/**
 * Parses GFM Markdown table data rows (only rows immediately following a header + separator row).
 * Ignores fenced code blocks and HTML comments.
 */
export function parseMarkdownTableRows(sectionBody) {
  const clean = stripCommentsAndFences(sectionBody, { stripFences: true });
  const lines = clean.split('\n');
  const rows = [];
  let inTable = false;

  for (let i = 0; i < lines.length; i += 1) {
    const cells = splitTableRow(lines[i]);
    if (!cells || cells.length < 2) {
      inTable = false;
      continue;
    }
    if (!inTable) {
      const nextCells = i + 1 < lines.length ? splitTableRow(lines[i + 1]) : null;
      if (nextCells && isSeparatorRow(nextCells)) {
        inTable = true;
        i += 1; // skip separator row
      }
      continue;
    }
    if (isSeparatorRow(cells)) continue;
    rows.push(cells);
  }

  return rows;
}

/**
 * Normalizes a package table cell (e.g. `` `coreprinciples` ``, `security-governance/coreprinciples/`,
 * `alien-coreprinciples`, `edge_kernels_abi`) to its canonical package folder name.
 */
export function normalizePackageCell(cell) {
  let s = String(cell ?? '').trim();
  s = s.replace(/^`+|`+$/g, '').trim();
  s = s.replace(/^\*\*|\*\*$/g, '').trim();
  s = s.replace(/^`+|`+$/g, '').trim();
  s = s.replace(/\/+$/, '');
  const slashIdx = s.indexOf('/');
  if (slashIdx > 0) {
    const prefix = s.slice(0, slashIdx);
    const rest = s.slice(slashIdx + 1);
    if (INFRA_GROUPS.has(prefix) && PKG_NAME_RE.test(rest)) {
      s = rest;
    }
  }
  if (s.startsWith('alien-') && PKG_NAME_RE.test(s.slice(6))) {
    s = s.slice(6);
  }
  return s;
}

/**
 * Validates and parses a Target Vitals Issue cell in Section 3.
 * Accepts ONLY:
 *   - `AUTO`
 *   - `#<N>` (same-repo positive issue number)
 *   - `<repo>#<N>` (exact matching repo)
 *   - `https://github.com/<repo>/issues/<N>` (exact matching repo)
 *   - Markdown link `[...](https://github.com/<repo>/issues/<N>)` (exact matching repo)
 */
export function parseTargetIssueCell(cell, repo = 'AIKitLLC/alien-libs') {
  if (!REPO_SLUG_RE.test(repo)) {
    return { ok: false, reason: `invalid repository slug: ${repo}` };
  }
  let s = String(cell ?? '').trim();
  s = s.replace(/^`+|`+$/g, '').trim();
  s = s.replace(/^\*\*|\*\*$/g, '').trim();
  s = s.replace(/^`+|`+$/g, '').trim();
  if (!s) return { ok: false, reason: 'empty target issue cell' };

  if (/^AUTO$/i.test(s)) {
    return { ok: true, mode: 'auto', issueNumber: null, raw: s };
  }

  // Markdown link: [text](url)
  const mdLink = /^\[[^\]]+\]\((https:\/\/[^)\s]+)\)$/.exec(s);
  if (mdLink) {
    s = mdLink[1];
  }

  const sameRepoShort = /^#([1-9]\d*)$/.exec(s);
  if (sameRepoShort) {
    return { ok: true, mode: 'issue', issueNumber: Number.parseInt(sameRepoShort[1], 10), raw: s };
  }

  const escapedRepo = escapeRegex(repo);
  const fullShort = new RegExp(`^${escapedRepo}#([1-9]\\d*)$`, 'i').exec(s);
  if (fullShort) {
    return { ok: true, mode: 'issue', issueNumber: Number.parseInt(fullShort[1], 10), raw: s };
  }

  const urlMatch = new RegExp(`^https:\\/\\/github\\.com\\/${escapedRepo}\\/issues\\/([1-9]\\d*)\\/?$`, 'i').exec(s);
  if (urlMatch) {
    return { ok: true, mode: 'issue', issueNumber: Number.parseInt(urlMatch[1], 10), raw: s };
  }

  if (/https?:\/\/github\.com\/.+\/issues\/\d+/i.test(s) || /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+#\d+/.test(s)) {
    return { ok: false, reason: `cross-repository issue link rejected (must belong to ${repo}): ${s}` };
  }

  return { ok: false, reason: `invalid Target Vitals Issue value "${s}" (expected #<N>, https://github.com/${repo}/issues/<N>, or AUTO)` };
}

/**
 * Parses Section 3 Target Vitals Issue rows into a Map<pkgName, targetInfo>.
 */
export function parseTargetVitalsRows(section3Body, { repo = 'AIKitLLC/alien-libs' } = {}) {
  const rows = parseMarkdownTableRows(section3Body);
  const targets = new Map();
  const rowErrors = [];

  for (const row of rows) {
    const pkg = normalizePackageCell(row[0]);
    if (!pkg || PLACEHOLDER_TOKENS_RE.test(row[0])) {
      rowErrors.push(`Section 3 contains unfilled package cell: "${row[0]}"`);
      continue;
    }
    if (!PKG_NAME_RE.test(pkg)) {
      rowErrors.push(`Section 3 contains invalid package name: "${row[0]}"`);
      continue;
    }
    const parsed = parseTargetIssueCell(row[1], repo);
    if (!parsed.ok) {
      rowErrors.push(`Section 3 target for package "${pkg}": ${parsed.reason}`);
      continue;
    }
    if (targets.has(pkg)) {
      rowErrors.push(`Section 3 contains duplicate row for package "${pkg}"`);
      continue;
    }
    targets.set(pkg, parsed);
  }

  return { targets, rowErrors };
}

const INLINE_BACKTICK_PLACEHOLDER_WORD_RE = /`\s*(?:TBD|TODO|FIXME|REPLACE_ME|FILL_ME)\s*`/i;

function stripInlineCode(text) {
  return text.replace(/`[^`\n]*`/g, '');
}

function stripCellFormatting(cell) {
  let s = String(cell ?? '').trim();
  s = s.replace(/^`+|`+$/g, '').trim();
  s = s.replace(/^\*\*|\*\*$/g, '').trim();
  s = s.replace(/^`+|`+$/g, '').trim();
  return s;
}

function findUnfilledPlaceholders(label, cleanBody) {
  const errors = [];
  // Catch standalone backtick-wrapped unresolved words (e.g. `TBD`, `TODO`) in prose too.
  const backtickWord = INLINE_BACKTICK_PLACEHOLDER_WORD_RE.exec(cleanBody);
  if (backtickWord) {
    errors.push(`${label} contains unresolved marker: ${backtickWord[0]}`);
  }

  // Outside inline code, detect any angle-bracket placeholders and unresolved words.
  const prose = stripInlineCode(cleanBody);
  const proseAngle = PLACEHOLDER_TOKENS_RE.exec(prose);
  if (proseAngle) {
    errors.push(`${label} contains unfilled placeholder token: ${proseAngle[0]}`);
  }
  const proseWord = PLACEHOLDER_WORDS_RE.exec(prose);
  if (proseWord) {
    errors.push(`${label} contains unresolved marker: ${proseWord[0]}`);
  }

  // Inside table cells, even backtick-wrapped placeholders (`<pkg>`, `#<N>`, `TBD`) are forbidden.
  const rows = parseMarkdownTableRows(cleanBody);
  for (const row of rows) {
    for (const cell of row) {
      const m1 = PLACEHOLDER_TOKENS_RE.exec(cell);
      if (m1) {
        errors.push(`${label} table contains unfilled placeholder: ${m1[0]}`);
      }
      const m2 = PLACEHOLDER_WORDS_RE.exec(cell);
      if (m2) {
        errors.push(`${label} table contains unresolved marker: ${m2[0]}`);
      }
    }
  }
  return errors;
}

function validateSection4RowForPackage(pkgName, row) {
  const errors = [];
  if (row.length < 5) {
    errors.push(
      `Section 4 row for "${pkgName}" must have at least 5 columns (Package | Version | source_sha256 | alien-pit | New Pragmas; got ${row.length})`,
    );
    return errors;
  }

  const versionCell = stripCellFormatting(row[1]);
  const shaCell = stripCellFormatting(row[2]);
  const pitCell = stripCellFormatting(row[3]);
  const pragmasCell = stripCellFormatting(row[4]);

  // Column 2: SemVer version
  if (!/^v?\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/.test(versionCell)) {
    errors.push(`Section 4 row for "${pkgName}" Version column "${versionCell}" is not a valid SemVer (e.g. 0.1.0)`);
  }

  // Column 3: real non-zero hex source_sha256 (12..64 hex chars, optional trailing ellipsis for prefix)
  const shaMatch = /^([0-9a-f]{12,64})(?:\.\.\.|…)?$/i.exec(shaCell);
  const shaHex = shaMatch ? shaMatch[1] : null;
  const realSha = shaHex && !/^0+$/.test(shaHex) && (/[a-f]/i.test(shaHex) || shaHex.length >= 16);
  if (!realSha) {
    errors.push(`Section 4 row for "${pkgName}" source_sha256 column "${shaCell}" must be a real hex SHA-256 (12..64 hex chars)`);
  }

  // Column 4: alien-pit score (all bps numbers checked; must be 9000..10000), killed/total consistent with bps, and 0 unviable
  const bpsMatches = [...pitCell.matchAll(/\b(\d+(?:,\d{3})*)\s*bps\b/gi)];
  let parsedBps = null;
  if (bpsMatches.length === 0) {
    errors.push(`Section 4 row for "${pkgName}" alien-pit column is missing score in bps (e.g. 9885 bps)`);
  } else {
    for (const m of bpsMatches) {
      const bps = Number.parseInt(m[1].replace(/,/g, ''), 10);
      if (parsedBps === null) parsedBps = bps;
      if (!Number.isFinite(bps) || bps < 9000 || bps > 10000) {
        errors.push(`Section 4 row for "${pkgName}" has out-of-policy alien-pit score ${bps} bps (must be 9000..10000 bps)`);
      }
    }
  }

  const ratioMatch = /\b(\d+)\s*\/\s*(\d+)\b/.exec(pitCell);
  if (!ratioMatch) {
    errors.push(`Section 4 row for "${pkgName}" alien-pit column is missing killed/total mutation count (e.g. 173/175)`);
  } else {
    const killed = Number.parseInt(ratioMatch[1], 10);
    const total = Number.parseInt(ratioMatch[2], 10);
    if (total <= 0 || killed < 0 || killed > total) {
      errors.push(`Section 4 row for "${pkgName}" has invalid killed/total ratio ${killed}/${total}`);
    } else {
      const exactBps = (killed * 10000) / total;
      if (Math.round(exactBps) < 9000) {
        errors.push(
          `Section 4 row for "${pkgName}" killed/total ${killed}/${total} (${Math.floor(exactBps)} bps) is below the 9000 bps policy floor`,
        );
      } else if (parsedBps !== null && Math.abs(parsedBps - exactBps) > 2) {
        errors.push(
          `Section 4 row for "${pkgName}" reported ${parsedBps} bps does not match killed/total ${killed}/${total} (${Math.floor(exactBps)} bps)`,
        );
      }
    }
  }

  if (/\b[1-9]\d*\s+unviable\b/i.test(pitCell)) {
    errors.push(`Section 4 row for "${pkgName}" reports non-zero unviable mutants (policy requires 0 unviable)`);
  } else if (!/\b0\s+unviable\b/i.test(pitCell)) {
    errors.push(`Section 4 row for "${pkgName}" alien-pit column must explicitly record "0 unviable"`);
  }

  // Column 5: New Pragmas must be 0
  if (!/^0(?:\s+new\s+pragmas?)?$/i.test(pragmasCell)) {
    errors.push(`Section 4 row for "${pkgName}" New Pragmas column must be 0 (got "${pragmasCell}")`);
  }

  return errors;
}

/**
 * Main pure validation entrypoint.
 */
export function validatePrGovernance({
  prBody,
  changedFiles = [],
  repo = 'AIKitLLC/alien-libs',
  isDraft = false,
} = {}) {
  const errors = [];
  const warnings = [];

  if (!REPO_SLUG_RE.test(repo)) {
    return {
      ok: false,
      errors: [`Invalid repository slug: "${repo}"`],
      warnings,
      modifiedPackages: [],
      targets: {},
    };
  }

  if (typeof prBody !== 'string' || prBody.trim().length === 0) {
    return {
      ok: false,
      errors: ['PR description is empty; must follow .github/pull_request_template.md'],
      warnings,
      modifiedPackages: detectModifiedPackages(changedFiles),
      targets: {},
    };
  }

  // 1. Leak scan on raw PR body (including code fences and comments).
  const leaks = findHostPathLeaks(prBody);
  for (const leak of leaks) {
    errors.push(`Security/privacy leak detected (${leak.kind}) on PR body line ${leak.line}`);
  }

  // 2. Parse and verify all 6 required sections in ascending order.
  const { sections, order, duplicates } = parsePrSections(prBody);
  for (const dup of duplicates) {
    errors.push(`Duplicate required section heading detected for Section ${dup}`);
  }
  for (const req of REQUIRED_SECTIONS) {
    if (!sections.has(req.num)) {
      errors.push(`Missing required section: ${req.label}`);
    }
  }
  if (order.length === REQUIRED_SECTIONS.length) {
    for (let i = 0; i < order.length; i += 1) {
      if (order[i] !== i + 1) {
        errors.push(`Required sections must appear in order 1..6 (found order: ${order.join(', ')})`);
        break;
      }
    }
  }

  // 3. Unfilled placeholder scan across all required sections AND full visible PR body (catches preamble / extra ## headings).
  const fullCleanBody = stripCommentsAndFences(prBody, { stripFences: true });
  const sectionPlaceholderErrors = [];
  for (const [num, sec] of sections.entries()) {
    sectionPlaceholderErrors.push(...findUnfilledPlaceholders(`Section ${num}`, sec.cleanBody));
  }
  errors.push(...sectionPlaceholderErrors);
  if (sectionPlaceholderErrors.length === 0) {
    errors.push(...findUnfilledPlaceholders('PR body', fullCleanBody));
  }

  // 4. Detect modified library packages (flat + Option B).
  const modifiedPackages = detectModifiedPackages(changedFiles, { includeManifest: false });
  const isLibraryPr = modifiedPackages.length > 0;
  let targetsObj = {};

  // 5. Section 1: Root WHY & Linked Issues
  const sec1 = sections.get(1);
  if (sec1) {
    if (sec1.cleanBody.replace(/\s+/g, ' ').length < 20) {
      errors.push('Section 1 (Root WHY & Linked Issues) must explain the concrete Root WHY (>= 20 chars)');
    }
    if (!LINKED_ISSUE_RE.test(sec1.cleanBody)) {
      errors.push('Section 1 must link at least one issue using Fixes/Closes/Resolves/Refs #<n> (or full GitHub issue URL)');
    }
  }

  // 6. Section 2: Scope & Affected Packages
  const sec2 = sections.get(2);
  if (sec2) {
    if (sec2.cleanBody.replace(/\s+/g, ' ').length < 15) {
      errors.push('Section 2 (Scope & Affected Packages) must describe the PR scope');
    }
    if (isLibraryPr) {
      if (NA_NON_LIB_RE.test(sec2.cleanBody)) {
        errors.push('Section 2 cannot claim "N/A — non-library PR" when library lib/** files are modified');
      }
      const sec2Rows = parseMarkdownTableRows(sec2.cleanBody);
      const sec2Pkgs = new Set(sec2Rows.map((r) => normalizePackageCell(r[0])));
      for (const pkg of modifiedPackages) {
        const mentionedInText = new RegExp(`(?:^|[^a-z0-9_-])${escapeRegex(pkg.name)}(?:$|[^a-z0-9_-])`, 'i').test(sec2.cleanBody);
        if (!sec2Pkgs.has(pkg.name) && !mentionedInText) {
          errors.push(`Section 2 is missing modified library package "${pkg.name}" (${pkg.pkgPath}/lib/**)`);
        }
      }
    }
  }

  // 7. Section 3: Target Vitals Issue(s)
  const sec3 = sections.get(3);
  if (sec3) {
    if (isLibraryPr) {
      if (NA_NON_LIB_RE.test(sec3.cleanBody)) {
        errors.push('Section 3 cannot use "N/A — non-library PR" bypass when library lib/** files are modified');
      }
      const { targets, rowErrors } = parseTargetVitalsRows(sec3.cleanBody, { repo });
      errors.push(...rowErrors);
      for (const pkg of modifiedPackages) {
        if (!targets.has(pkg.name)) {
          errors.push(`Section 3 must map modified package "${pkg.name}" to a same-repo #<N> [Vitals][${pkg.name}] issue or AUTO`);
        }
      }
      targetsObj = Object.fromEntries([...targets.entries()]);
    } else {
      const hasNa = NA_NON_LIB_RE.test(sec3.cleanBody);
      const { targets, rowErrors } = parseTargetVitalsRows(sec3.cleanBody, { repo });
      if (!hasNa && targets.size === 0) {
        errors.push('Section 3 must either state "N/A — non-library PR (no package lib/** files modified)" or map valid Target Vitals Issue(s)');
      }
      if (!hasNa) {
        errors.push(...rowErrors);
      }
      targetsObj = Object.fromEntries([...targets.entries()]);
    }
  }

  // 8. Section 4: Local Pre-Push Vitals & PIT Evidence
  const sec4 = sections.get(4);
  if (sec4) {
    if (isLibraryPr) {
      if (NA_NON_LIB_RE.test(sec4.cleanBody)) {
        errors.push('Section 4 cannot use "N/A — non-library PR" bypass when library lib/** files are modified');
      }
      const sec4Rows = parseMarkdownTableRows(sec4.cleanBody);
      const rowByPkg = new Map();
      for (const row of sec4Rows) {
        const pkg = normalizePackageCell(row[0]);
        if (!pkg) continue;
        if (rowByPkg.has(pkg)) {
          errors.push(`Section 4 contains duplicate row for package "${pkg}"`);
        } else {
          rowByPkg.set(pkg, row);
        }
      }
      for (const pkg of modifiedPackages) {
        const row = rowByPkg.get(pkg.name);
        if (!row) {
          errors.push(`Section 4 must include a Local Pre-Push Vitals & PIT Evidence row for modified package "${pkg.name}"`);
        } else {
          errors.push(...validateSection4RowForPackage(pkg.name, row));
        }
      }
    } else if (sec4.cleanBody.replace(/\s+/g, ' ').length < 15) {
      errors.push('Section 4 must state "N/A — non-library PR (no package lib/** files modified)" or provide local verification evidence');
    }
  }

  // 9. Section 5: Independent Red-Team Review (#8033 SKY)
  const sec5 = sections.get(5);
  if (sec5) {
    if (sec5.cleanBody.replace(/\s+/g, ' ').length < 30) {
      errors.push('Section 5 (Independent Red-Team Review) must record reviewer and adversarial audit disposition (>= 30 chars)');
    }
    if (!/reviewer|red-?team|audit/i.test(sec5.cleanBody)) {
      errors.push('Section 5 must explicitly document the independent Red-Team reviewer and findings disposition');
    }
  }

  // 10. Section 6: Verification Checklist
  const sec6 = sections.get(6);
  if (sec6) {
    const checkboxes = sec6.cleanBody.match(/^\s*-\s*\[[ xX]\]\s+.+$/gm) || [];
    const checked = sec6.cleanBody.match(/^\s*-\s*\[[xX]\]\s+.+$/gm) || [];
    if (checkboxes.length < 3) {
      errors.push('Section 6 (Verification Checklist) must retain at least 3 checklist items from .github/pull_request_template.md');
    }
    if (!isDraft && checked.length === 0) {
      errors.push('Section 6 must have at least one checked verification item (`- [x]`) passed on the pushed commit (or mark PR as Draft until verified)');
    }
  }

  return {
    ok: errors.length === 0,
    errors,
    warnings,
    isLibraryPr,
    modifiedPackages,
    targets: targetsObj,
  };
}

/**
 * Resolves changed file paths via git diff. Fails closed on git error (never silently returns []).
 */
export function getChangedFilesFromGit({ repoDir = DEFAULT_REPO_ROOT, baseRef, headRef = 'HEAD' }) {
  if (!baseRef) {
    throw new Error('getChangedFilesFromGit requires baseRef');
  }
  const attempts = [
    ['-c', 'core.quotePath=false', 'diff', '--name-only', `${baseRef}...${headRef}`],
    ['-c', 'core.quotePath=false', 'diff', '--name-only', baseRef, headRef],
  ];
  let lastErr = null;
  for (const args of attempts) {
    try {
      const out = execFileSync('git', args, {
        cwd: repoDir,
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'pipe'],
      });
      return out
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);
    } catch (err) {
      lastErr = err;
    }
  }
  // Fallback for synthetic GitHub merge commit (refs/pull/<N>/merge) if base/head SHAs were pruned.
  try {
    execFileSync('git', ['rev-parse', '--verify', '--quiet', 'HEAD^2'], {
      cwd: repoDir,
      stdio: ['ignore', 'ignore', 'ignore'],
    });
    const out = execFileSync('git', ['-c', 'core.quotePath=false', 'diff', '--name-only', 'HEAD^1', 'HEAD'], {
      cwd: repoDir,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    return out
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
  } catch {
    // Fall through to fail-closed error below.
  }
  throw new Error(
    `Failed to compute changed files via git diff (${baseRef}..${headRef}); ensure fetch-depth: 0 is set. ${lastErr?.message || ''}`.trim(),
  );
}

function parseCliArgs(argv) {
  const opts = {
    eventPath: process.env.GITHUB_EVENT_PATH || null,
    bodyFile: null,
    changedFiles: null,
    changedFilesFile: null,
    baseRef: null,
    headRef: 'HEAD',
    repoDir: DEFAULT_REPO_ROOT,
    repo: process.env.GITHUB_REPOSITORY || 'AIKitLLC/alien-libs',
    json: false,
    isDraft: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    const next = () => {
      if (i + 1 >= argv.length) throw new Error(`Missing value for ${a}`);
      i += 1;
      return argv[i];
    };
    if (a === '--event-path') opts.eventPath = next();
    else if (a === '--body-file') opts.bodyFile = next();
    else if (a === '--changed-files') {
      opts.changedFiles = next()
        .split(/[,\n]/)
        .map((s) => s.trim())
        .filter(Boolean);
    } else if (a === '--changed-files-file') opts.changedFilesFile = next();
    else if (a === '--base-ref') opts.baseRef = next();
    else if (a === '--head-ref') opts.headRef = next();
    else if (a === '--repo-dir') opts.repoDir = path.resolve(next());
    else if (a === '--repo') opts.repo = next();
    else if (a === '--draft') opts.isDraft = true;
    else if (a === '--json') opts.json = true;
    else if (a === '--help' || a === '-h') {
      console.log(`Usage: node tools/check_pr_governance.mjs [options]
  --event-path <path>          GitHub Actions event JSON path (default: $GITHUB_EVENT_PATH)
  --body-file <path>           Local PR body Markdown file to validate before opening PR
  --changed-files <a,b>        Explicit comma-separated changed file paths
  --changed-files-file <path>  File containing newline-separated changed file paths
  --base-ref <ref>             Git base ref/SHA for changed file detection (e.g. origin/main)
  --head-ref <ref>             Git head ref/SHA (default: HEAD)
  --repo <owner/name>          Expected repository slug (default: $GITHUB_REPOSITORY or AIKitLLC/alien-libs)
  --draft                      Treat PR as Draft (relaxes at-least-1 checked box requirement)
  --json                       Emit structured JSON verdict`);
      process.exit(0);
    } else {
      throw new Error(`Unknown argument: ${a}`);
    }
  }
  return opts;
}

function runCli() {
  const opts = parseCliArgs(process.argv.slice(2));
  let prBody = '';
  let changedFiles = opts.changedFiles;
  let repo = opts.repo;
  let isDraft = opts.isDraft;
  let baseRef = opts.baseRef;
  let headRef = opts.headRef;

  if (opts.bodyFile) {
    prBody = fs.readFileSync(opts.bodyFile, 'utf8');
  } else if (opts.eventPath && fs.existsSync(opts.eventPath)) {
    const event = JSON.parse(fs.readFileSync(opts.eventPath, 'utf8'));
    if (!event.pull_request) {
      throw new Error(`Event JSON at ${opts.eventPath} does not contain a pull_request payload`);
    }
    prBody = event.pull_request.body ?? '';
    isDraft = Boolean(event.pull_request.draft);
    if (event.repository?.full_name) {
      repo = event.repository.full_name;
    }
    if (!baseRef && event.pull_request.base?.sha) {
      baseRef = event.pull_request.base.sha;
    }
    if (opts.headRef === 'HEAD' && event.pull_request.head?.sha) {
      headRef = event.pull_request.head.sha;
    }
  } else {
    throw new Error('Must provide --body-file <path> or --event-path <path> (or set GITHUB_EVENT_PATH)');
  }

  if (opts.changedFilesFile) {
    changedFiles = fs
      .readFileSync(opts.changedFilesFile, 'utf8')
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
  }
  if (!changedFiles) {
    if (!baseRef) {
      throw new Error('Must specify --changed-files, --changed-files-file, --base-ref, or a pull_request --event-path with base.sha');
    }
    changedFiles = getChangedFilesFromGit({ repoDir: opts.repoDir, baseRef, headRef });
  }

  const result = validatePrGovernance({ prBody, changedFiles, repo, isDraft });

  if (opts.json) {
    console.log(JSON.stringify(result, null, 2));
  } else if (result.ok) {
    const pkgSummary = result.modifiedPackages.length > 0
      ? `library PR (${result.modifiedPackages.map((p) => p.name).join(', ')})`
      : 'non-library PR (0 lib/** files modified)';
    console.log(`[PASS] PR governance verified: ${pkgSummary} [repo=${repo}]`);
  } else {
    console.error(`[FAIL] PR governance check failed with ${result.errors.length} error(s):`);
    for (const err of result.errors) {
      console.error(`  - ${err}`);
    }
  }

  if (!result.ok) {
    process.exit(1);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  try {
    runCli();
  } catch (err) {
    console.error(`[FAIL] check_pr_governance: ${err.message}`);
    process.exit(1);
  }
}
