#!/usr/bin/env node
/**
 * tools/check_catalog.mjs -- Option B SSOT Infra Group Catalog Bijection & Hygiene Verifier.
 *
 * Verifies:
 *   1. Zero stray flat `<pkg>/alien.sexp` folders at repo root (Option B physical layout).
 *   2. 100% bijection between discovered `<group>/<pkg>/alien.sexp` folders and active entries in
 *      `catalog.json` / `catalog.sexp` (zero orphans, zero duplicates, zero invalid groups), while
 *      allowing `status: "pending-pr"` entries (e.g. `algorithms-math/goap` from PR #4) both before
 *      and immediately after their PR merges.
 *   3. Exact structural equivalence between `catalog.json` and `catalog.sexp`.
 *   4. Exact live accuracy of every on-disk package's `alien.sexp` fields (`package`, `version`, `caps`)
 *      and `lib/` module audit (`leaves_count`, `zero_import_leaves`, `dependencies`, `stdlib_imports`,
 *      `capabilities`), with zero cross-package imports.
 *   5. Root `README.md` mentions all 6 infra groups, all `test-<group>` targets, and every active
 *      `<group>/<pkg>/` catalog table row.
 *   6. Root `Makefile` defines `<group>/<pkg>/alien.sexp` auto-discovery, `check`, `list-groups`, `check-catalog`,
 *      and all 6 `GROUP_<GROUP>` vars & `test-<group>` targets.
 *   7. `.github/CODEOWNERS` covers all 6 physical `/<group>/` folders.
 *   8. Zero forbidden host-path or credential leak patterns across catalog/root/registry/tools/ADE files.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, "..");

const EXPECTED_GROUP_IDS = [
  "ai-inference",
  "audio-speech",
  "graphics-media",
  "algorithms-math",
  "security-governance",
  "verification-dx",
];

const META_DIRS = new Set(["ade", "benchmarks", "cabi", "registry", "tools", "vitals"]);
const VALID_MATURITY = new Set(["experimental", "beta", "stable"]);
const VALID_STATUS = new Set(["active", "pending-pr"]);
const KEBAB_TAG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const HOST_LEAK_PATTERNS = ["/" + "Users" + "/", "/" + "home" + "/"];
const LEAK_PATTERNS = [...HOST_LEAK_PATTERNS, "ghp" + "_", "sk" + "-live", "sk" + "-proj"];

const errors = [];

function fail(msg) {
  errors.push(msg);
}

function assertEq(actual, expected, label) {
  const a = JSON.stringify(actual);
  const b = JSON.stringify(expected);
  if (a !== b) {
    fail(`${label}: expected ${b}, got ${a}`);
  }
}

function stripAlienCommentsAndStrings(src) {
  let out = "";
  let inStr = false;
  let esc = false;
  let inCmt = false;
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (inCmt) {
      if (ch === "\n") {
        inCmt = false;
        out += "\n";
      }
      continue;
    }
    if (inStr) {
      if (esc) esc = false;
      else if (ch === "\\") esc = true;
      else if (ch === '"') {
        inStr = false;
        out += '""';
      }
      continue;
    }
    if (ch === ";") {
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

function walkAln(dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) out.push(...walkAln(full));
    else if (ent.isFile() && ent.name.endsWith(".aln")) out.push(full);
  }
  return out.sort();
}

function extractImports(filePath) {
  const raw = fs.readFileSync(filePath, "utf8");
  const cleaned = stripAlienCommentsAndStrings(raw);
  const imps = new Set();
  const re = /\(\s*import\s+([A-Za-z0-9_.\-/]+)/g;
  let m;
  while ((m = re.exec(cleaned)) !== null) {
    imps.add(m[1]);
  }
  return [...imps].sort();
}

function discoverFilesystemPackages() {
  const pkgs = [];
  const validGroupSet = new Set(EXPECTED_GROUP_IDS);
  for (const ent of fs.readdirSync(REPO_ROOT, { withFileTypes: true })) {
    if (!ent.isDirectory() || ent.name.startsWith(".") || META_DIRS.has(ent.name)) continue;
    const topDir = path.join(REPO_ROOT, ent.name);
    if (fs.existsSync(path.join(topDir, "alien.sexp"))) {
      fail(`Stray flat root package '${ent.name}/alien.sexp' found; all packages must live under <infra-group>/<pkg>/`);
      continue;
    }
    for (const sub of fs.readdirSync(topDir, { withFileTypes: true })) {
      if (!sub.isDirectory() || sub.name.startsWith(".")) continue;
      const manifestPath = path.join(topDir, sub.name, "alien.sexp");
      if (!fs.existsSync(manifestPath)) continue;
      if (!validGroupSet.has(ent.name)) {
        fail(`Package '${ent.name}/${sub.name}' lives under unknown infra group '${ent.name}'`);
        continue;
      }
      pkgs.push({
        folder: sub.name,
        infra_group: ent.name,
        path: `${ent.name}/${sub.name}`,
      });
    }
  }
  pkgs.sort((a, b) => a.folder.localeCompare(b.folder));
  return pkgs;
}

function inspectPackageOnDisk(pkgInfo, allPkgSet) {
  const { folder, path: relPath } = pkgInfo;
  const pkgDir = path.join(REPO_ROOT, relPath);
  const manifest = fs.readFileSync(path.join(pkgDir, "alien.sexp"), "utf8");
  const pkgName = (manifest.match(/\(name\s+([^\s)]+)\)/) || [])[1] || "";
  const version = (manifest.match(/\(version\s+"([^"]+)"\)/) || [])[1] || "";
  const caps = (manifest.match(/\(caps\s+([^\s)]+)\)/) || [])[1] || "";

  const libFiles = walkAln(path.join(pkgDir, "lib"));
  const zeroImportLeaves = [];
  const extImports = new Set();

  for (const lf of libFiles) {
    const rel = path.relative(pkgDir, lf).replace(/\\/g, "/");
    const imps = extractImports(lf);
    if (imps.length === 0) {
      zeroImportLeaves.push(rel);
    }
    for (const imp of imps) {
      const isOwn = imp === folder || imp.startsWith(`${folder}.`);
      if (!isOwn) {
        const rootMod = imp.split(".")[0];
        if (allPkgSet.has(rootMod)) {
          fail(`${relPath}/${rel}: illegal cross-package import '${imp}'`);
        }
        extImports.add(imp);
      }
    }
  }

  zeroImportLeaves.sort();
  const stdlibImports = [...extImports].sort();
  const dependencies = stdlibImports.length === 0 ? "zero-import" : "stdlib-only";

  return {
    folder,
    path: relPath,
    package: pkgName,
    version,
    caps,
    leaves_count: libFiles.length,
    zero_import_leaves_count: zeroImportLeaves.length,
    zero_import_leaves: zeroImportLeaves,
    dependencies,
    stdlib_imports: stdlibImports,
  };
}

/**
 * Minimal deterministic S-expression parser for catalog.sexp.
 */
function parseSexp(source) {
  const tokens = [];
  let i = 0;
  while (i < source.length) {
    const ch = source[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    if (ch === ";") {
      while (i < source.length && source[i] !== "\n") i++;
      continue;
    }
    if (ch === "(" || ch === ")") {
      tokens.push({ type: ch });
      i++;
      continue;
    }
    if (ch === '"') {
      i++;
      let str = "";
      let closed = false;
      while (i < source.length) {
        const c = source[i++];
        if (c === "\\") {
          if (i >= source.length) throw new Error("Unterminated string escape in catalog.sexp");
          const next = source[i++];
          if (next === "n") str += "\n";
          else if (next === "t") str += "\t";
          else if (next === "r") str += "\r";
          else str += next;
        } else if (c === '"') {
          closed = true;
          break;
        } else {
          str += c;
        }
      }
      if (!closed) throw new Error("Unterminated string literal in catalog.sexp");
      tokens.push({ type: "string", value: str });
      continue;
    }
    let atom = "";
    while (i < source.length && !/[\s()";]/.test(source[i])) {
      atom += source[i++];
    }
    if (/^-?\d+$/.test(atom)) {
      tokens.push({ type: "int", value: Number.parseInt(atom, 10) });
    } else {
      tokens.push({ type: "sym", value: atom });
    }
  }

  let pos = 0;
  function readExpr() {
    if (pos >= tokens.length) throw new Error("Unexpected EOF in catalog.sexp");
    const tok = tokens[pos++];
    if (tok.type === "(") {
      const list = [];
      while (pos < tokens.length && tokens[pos].type !== ")") {
        list.push(readExpr());
      }
      if (pos >= tokens.length || tokens[pos].type !== ")") {
        throw new Error("Missing ')' in catalog.sexp");
      }
      pos++;
      return list;
    }
    if (tok.type === ")") throw new Error("Unexpected ')' in catalog.sexp");
    return tok.value;
  }

  const exprs = [];
  while (pos < tokens.length) exprs.push(readExpr());
  return exprs;
}

function sexpGet(list, key) {
  for (let i = 1; i < list.length; i++) {
    const item = list[i];
    if (Array.isArray(item) && item[0] === key) return item;
  }
  return null;
}

function parseCatalogSexp(sexpPath) {
  const raw = fs.readFileSync(sexpPath, "utf8");
  const exprs = parseSexp(raw);
  if (exprs.length !== 1 || !Array.isArray(exprs[0]) || exprs[0][0] !== "alien-catalog") {
    throw new Error("catalog.sexp must contain a single top-level (alien-catalog ...) form");
  }
  const root = exprs[0];
  const policyForm = sexpGet(root, "taxonomy-policy");
  const groupsForm = sexpGet(root, "groups");
  const pkgsForm = sexpGet(root, "packages");
  if (!policyForm || !groupsForm || !pkgsForm) {
    throw new Error("catalog.sexp missing taxonomy-policy, groups, or packages section");
  }

  const groups = groupsForm.slice(1).map((g) => {
    if (!Array.isArray(g) || g[0] !== "group") throw new Error("Invalid group entry in catalog.sexp");
    const aux = sexpGet(g, "auxiliary-kits");
    const pend = sexpGet(g, "pending-packages");
    return {
      id: sexpGet(g, "id")?.[1],
      title: sexpGet(g, "title")?.[1],
      make_target: sexpGet(g, "make-target")?.[1],
      packages: (sexpGet(g, "packages") || ["packages"]).slice(1),
      pending_packages: pend ? pend.slice(1) : [],
      auxiliary_kits: aux ? aux.slice(1) : [],
    };
  });

  const packages = pkgsForm.slice(1).map((p) => {
    if (!Array.isArray(p) || p[0] !== "package") throw new Error("Invalid package entry in catalog.sexp");
    const obj = {
      folder: sexpGet(p, "folder")?.[1],
      path: sexpGet(p, "path")?.[1],
      package: sexpGet(p, "name")?.[1],
      version: sexpGet(p, "version")?.[1],
      caps: sexpGet(p, "caps")?.[1],
      infra_group: sexpGet(p, "infra-group")?.[1],
      status: sexpGet(p, "status")?.[1],
    };
    const prRef = sexpGet(p, "pr-ref");
    if (prRef) obj.pr_ref = prRef[1];
    obj.role = sexpGet(p, "role")?.[1];
    obj.leaves_count = sexpGet(p, "leaves-count")?.[1];
    obj.zero_import_leaves_count = sexpGet(p, "zero-import-leaves-count")?.[1];
    obj.zero_import_leaves = (sexpGet(p, "zero-import-leaves") || ["zero-import-leaves"]).slice(1);
    obj.dependencies = sexpGet(p, "dependencies")?.[1];
    obj.stdlib_imports = (sexpGet(p, "stdlib-imports") || ["stdlib-imports"]).slice(1);
    obj.capabilities = (sexpGet(p, "capabilities") || ["capabilities"]).slice(1);
    obj.maturity = sexpGet(p, "maturity")?.[1];
    obj.secondary_tags = (sexpGet(p, "secondary-tags") || ["secondary-tags"]).slice(1);
    return obj;
  });

  return {
    format: sexpGet(root, "format")?.[1],
    schema: sexpGet(root, "schema")?.[1],
    taxonomy_policy: {
      strategy: sexpGet(policyForm, "strategy")?.[1],
      physical_layout: sexpGet(policyForm, "physical-layout")?.[1],
      issue_ref: sexpGet(policyForm, "issue-ref")?.[1],
      principles_ref: sexpGet(policyForm, "principles-ref")?.[1],
      facets: (sexpGet(policyForm, "facets") || ["facets"]).slice(1),
    },
    groups,
    packages,
  };
}

function checkLeaks(relPaths, patterns = LEAK_PATTERNS) {
  for (const rel of relPaths) {
    const full = path.join(REPO_ROOT, rel);
    if (!fs.existsSync(full)) continue;
    const text = fs.readFileSync(full, "utf8");
    for (const pat of patterns) {
      if (text.includes(pat)) {
        fail(`Leak hygiene violation in ${rel}: forbidden pattern detected`);
      }
    }
  }
}

function main() {
  const catalogJsonPath = path.join(REPO_ROOT, "catalog.json");
  const catalogSexpPath = path.join(REPO_ROOT, "catalog.sexp");
  const readmePath = path.join(REPO_ROOT, "README.md");
  const makefilePath = path.join(REPO_ROOT, "Makefile");
  const codeownersPath = path.join(REPO_ROOT, ".github", "CODEOWNERS");

  for (const [label, p] of [
    ["catalog.json", catalogJsonPath],
    ["catalog.sexp", catalogSexpPath],
    ["README.md", readmePath],
    ["Makefile", makefilePath],
    [".github/CODEOWNERS", codeownersPath],
  ]) {
    if (!fs.existsSync(p)) {
      fail(`Missing required file: ${label}`);
    }
  }

  if (errors.length > 0) {
    for (const e of errors) console.error(`[FAIL] ${e}`);
    process.exit(1);
  }

  checkLeaks([
    "catalog.json",
    "catalog.sexp",
    "README.md",
    "Makefile",
    "ade-budgets.json",
    ".github/CODEOWNERS",
    "registry/registry.json",
    "registry/verify_registry.mjs",
    "tools/check_catalog.mjs",
    "ade/mcp/server.mjs",
    "ade/smoke-test.mjs",
    "ade/bootstrap.mjs",
    "ade/README.md",
  ]);
  checkLeaks(["tools/bench_perf_mem.mjs"], HOST_LEAK_PATTERNS);

  const fsPkgs = discoverFilesystemPackages();
  const fsPkgMap = new Map(fsPkgs.map((p) => [p.folder, p]));
  const fsPkgNames = fsPkgs.map((p) => p.folder);
  const fsPkgSet = new Set(fsPkgNames);

  let catJson;
  try {
    catJson = JSON.parse(fs.readFileSync(catalogJsonPath, "utf8"));
  } catch (err) {
    fail(`catalog.json parse error: ${err.message}`);
  }

  let catSexp;
  try {
    catSexp = parseCatalogSexp(catalogSexpPath);
  } catch (err) {
    fail(`catalog.sexp parse error: ${err.message}`);
  }

  if (!catJson || !catSexp) {
    for (const e of errors) console.error(`[FAIL] ${e}`);
    process.exit(1);
  }

  // 1. Schema & taxonomy policy checks
  assertEq(catJson.format, 1, "catalog.json format");
  assertEq(catJson.schema, "aikit.alien-libs.catalog.v1", "catalog.json schema");
  assertEq(catJson.taxonomy_policy?.strategy, "option-b-physical-infra-subdirs", "catalog.json strategy");
  assertEq(catJson.taxonomy_policy?.physical_layout, "infra-group-subdirs", "catalog.json physical_layout");
  assertEq(catSexp.format, catJson.format, "catalog.sexp format vs catalog.json");
  assertEq(catSexp.schema, catJson.schema, "catalog.sexp schema vs catalog.json");
  assertEq(catSexp.taxonomy_policy, catJson.taxonomy_policy, "catalog.sexp taxonomy_policy vs catalog.json");

  // 2. Group partition checks
  const groupIds = (catJson.groups || []).map((g) => g.id);
  assertEq(groupIds, EXPECTED_GROUP_IDS, "catalog.json group IDs");

  const validGroupSet = new Set(groupIds);
  const groupPkgOwner = new Map();
  const pendingPkgOwner = new Map();

  for (const g of catJson.groups || []) {
    assertEq(g.make_target, `test-${g.id}`, `group ${g.id} make_target`);
    if (!Array.isArray(g.packages) || g.packages.length === 0) {
      fail(`group ${g.id} has empty packages list`);
      continue;
    }
    const sorted = [...g.packages].sort();
    assertEq(g.packages, sorted, `group ${g.id} packages must be sorted`);
    for (const p of g.packages) {
      if (groupPkgOwner.has(p)) {
        fail(`package '${p}' assigned to multiple groups: ${groupPkgOwner.get(p)} and ${g.id}`);
      } else {
        groupPkgOwner.set(p, g.id);
      }
      if (!fsPkgMap.has(p)) {
        fail(`group ${g.id} references missing active package '${g.id}/${p}' (no ${g.id}/${p}/alien.sexp)`);
      } else if (fsPkgMap.get(p).infra_group !== g.id) {
        fail(`package '${p}' is on disk under '${fsPkgMap.get(p).infra_group}/' but listed in group '${g.id}'`);
      }
    }
    for (const pp of g.pending_packages || []) {
      if (groupPkgOwner.has(pp) || pendingPkgOwner.has(pp)) {
        fail(`pending package '${pp}' duplicated across groups`);
      } else {
        pendingPkgOwner.set(pp, g.id);
      }
    }
    for (const kit of g.auxiliary_kits || []) {
      if (!fs.existsSync(path.join(REPO_ROOT, kit.folder))) {
        fail(`group ${g.id} auxiliary_kit '${kit.folder}' does not exist`);
      }
    }
  }

  for (const fp of fsPkgs) {
    if (!groupPkgOwner.has(fp.folder) && !pendingPkgOwner.has(fp.folder)) {
      fail(`orphan package '${fp.path}' exists on disk (${fp.path}/alien.sexp) but is missing from catalog.json groups`);
    }
  }

  // 3. Package entry bijection & live filesystem accuracy
  const seenPkgFolders = new Set();
  const activeCatFolders = [];
  const allCatFolders = [];
  let pendingPrCount = 0;
  let totalLibFiles = 0;
  let totalZeroImportLeaves = 0;
  let zeroImportPkgCount = 0;
  let stdlibOnlyPkgCount = 0;
  let stablePkgCount = 0;
  const uniqueTags = new Set();

  for (const entry of catJson.packages || []) {
    const f = entry.folder;
    allCatFolders.push(f);
    if (seenPkgFolders.has(f)) {
      fail(`duplicate package entry '${f}' in catalog.json`);
      continue;
    }
    seenPkgFolders.add(f);

    if (!validGroupSet.has(entry.infra_group)) {
      fail(`package '${f}' has invalid infra_group '${entry.infra_group}'`);
    }
    assertEq(entry.path, `${entry.infra_group}/${f}`, `${f}.path must equal <infra_group>/<folder>`);

    if (!VALID_STATUS.has(entry.status)) {
      fail(`package '${f}' has invalid status '${entry.status}'`);
    }
    if (typeof entry.role !== "string" || entry.role.trim().length < 10) {
      fail(`package '${f}' missing descriptive role`);
    }
    if (!VALID_MATURITY.has(entry.maturity)) {
      fail(`${f}.maturity invalid: '${entry.maturity}'`);
    }
    if (!Array.isArray(entry.secondary_tags) || entry.secondary_tags.length === 0) {
      fail(`${f}.secondary_tags must be a non-empty array`);
    } else {
      const sortedTags = [...new Set(entry.secondary_tags)].sort();
      assertEq(entry.secondary_tags, sortedTags, `${f}.secondary_tags must be unique & sorted`);
      for (const tag of entry.secondary_tags) {
        if (typeof tag !== "string" || !KEBAB_TAG_RE.test(tag)) {
          fail(`${f}.secondary_tags contains invalid kebab-case tag '${tag}'`);
        } else {
          uniqueTags.add(tag);
        }
      }
    }

    const onDisk = fsPkgMap.get(f);
    if (entry.status === "pending-pr") {
      if (typeof entry.pr_ref !== "string" || !entry.pr_ref.includes("#")) {
        fail(`pending-pr package '${f}' must declare pr_ref (e.g. AIKitLLC/alien-libs#4)`);
      }
      if (pendingPkgOwner.get(f) !== entry.infra_group && groupPkgOwner.get(f) !== entry.infra_group) {
        fail(`pending-pr package '${f}' must be registered in group '${entry.infra_group}'`);
      }
      if (!onDisk) {
        pendingPrCount++;
        const expectedCaps = [entry.dependencies, `caps-${entry.caps}`];
        assertEq(entry.capabilities, expectedCaps, `${f}.capabilities format`);
        continue;
      }
      // If the PR has merged onto disk, validate it live cleanly!
    } else {
      activeCatFolders.push(f);
      if (groupPkgOwner.get(f) !== entry.infra_group) {
        fail(`package '${f}' infra_group='${entry.infra_group}' mismatches group membership '${groupPkgOwner.get(f)}'`);
      }
      if (!onDisk) {
        fail(`catalog.json lists nonexistent active package '${entry.path}'`);
        continue;
      }
    }

    if (onDisk.infra_group !== entry.infra_group) {
      fail(`package '${f}' on disk at '${onDisk.path}' does not match catalog infra_group '${entry.infra_group}'`);
    }
    const disk = inspectPackageOnDisk(onDisk, fsPkgSet);
    assertEq(entry.package, disk.package, `${f}.package vs alien.sexp`);
    assertEq(entry.version, disk.version, `${f}.version vs alien.sexp`);
    assertEq(entry.caps, disk.caps, `${f}.caps vs alien.sexp`);
    assertEq(entry.leaves_count, disk.leaves_count, `${f}.leaves_count vs lib/`);
    assertEq(entry.zero_import_leaves_count, disk.zero_import_leaves_count, `${f}.zero_import_leaves_count vs lib/`);
    assertEq(entry.zero_import_leaves, disk.zero_import_leaves, `${f}.zero_import_leaves vs lib/`);
    assertEq(entry.dependencies, disk.dependencies, `${f}.dependencies vs lib/`);
    assertEq(entry.stdlib_imports, disk.stdlib_imports, `${f}.stdlib_imports vs lib/`);

    const expectedCaps = [disk.dependencies, `caps-${disk.caps}`];
    assertEq(entry.capabilities, expectedCaps, `${f}.capabilities vs lib/ + alien.sexp`);
    if (entry.maturity === "stable") stablePkgCount++;

    totalLibFiles += disk.leaves_count;
    totalZeroImportLeaves += disk.zero_import_leaves_count;
    if (disk.dependencies === "zero-import") zeroImportPkgCount++;
    else stdlibOnlyPkgCount++;
  }

  assertEq(allCatFolders, [...allCatFolders].sort(), "catalog.json packages must be alphabetically sorted");

  const expectedActiveOnDisk = fsPkgNames.filter((name) => {
    const e = (catJson.packages || []).find((p) => p.folder === name);
    return !e || e.status !== "pending-pr";
  });
  assertEq(activeCatFolders, expectedActiveOnDisk, "catalog.json active packages bijection vs */*/alien.sexp");

  // 4. catalog.sexp 100% equivalence with catalog.json
  const jsonGroupsNorm = (catJson.groups || []).map((g) => ({
    id: g.id,
    title: g.title,
    make_target: g.make_target,
    packages: g.packages,
    pending_packages: g.pending_packages || [],
    auxiliary_kits: (g.auxiliary_kits || []).map((k) => k.folder),
  }));
  assertEq(catSexp.groups, jsonGroupsNorm, "catalog.sexp groups vs catalog.json");
  assertEq(catSexp.packages, catJson.packages, "catalog.sexp packages vs catalog.json");

  // 5. Root README.md coverage checks
  const readme = fs.readFileSync(readmePath, "utf8");
  for (const g of catJson.groups || []) {
    if (!readme.includes(g.id)) {
      fail(`README.md missing infra group '${g.id}'`);
    }
    if (!readme.includes(g.make_target)) {
      fail(`README.md missing make target '${g.make_target}'`);
    }
  }
  for (const entry of catJson.packages || []) {
    if (entry.status === "pending-pr" && !fsPkgMap.has(entry.folder)) continue;
    const expectedRow = `| [\`${entry.path}/\`](${entry.path}/) | \`${entry.package}\` | ${entry.leaves_count} (${entry.zero_import_leaves_count}) | \`${entry.dependencies}\` |`;
    if (!readme.includes(expectedRow)) {
      fail(`README.md missing or stale catalog table row for '${entry.path}' (expected: ${expectedRow})`);
    }
  }

  // 6. Root Makefile checks
  const makefile = fs.readFileSync(makefilePath, "utf8");
  if (!makefile.includes("$(wildcard */*/alien.sexp)")) {
    fail("Makefile missing physical Option B auto-discovery $(wildcard */*/alien.sexp)");
  }
  if (!/^check:/m.test(makefile)) {
    fail("Makefile missing check target");
  }
  if (!/^list-groups:/m.test(makefile)) {
    fail("Makefile missing list-groups target");
  }
  if (!/^check-catalog:/m.test(makefile)) {
    fail("Makefile missing check-catalog target");
  }
  for (const g of catJson.groups || []) {
    const varName = `GROUP_${g.id.toUpperCase().replace(/-/g, "_")}`;
    const varRe = new RegExp(`^${varName}\\s*:=.*\\$\\(wildcard\\s+${g.id}/\\*/alien\\.sexp\\)`, "m");
    if (!varRe.test(makefile)) {
      fail(`Makefile missing physical group glob variable ${varName} for ${g.id}/*/alien.sexp`);
    }
    const targetRe = new RegExp(`^${g.make_target}:`, "m");
    if (!targetRe.test(makefile)) {
      fail(`Makefile missing target ${g.make_target}`);
    }
  }

  // 7. CODEOWNERS coverage check
  const codeowners = fs.readFileSync(codeownersPath, "utf8");
  for (const g of EXPECTED_GROUP_IDS) {
    if (!codeowners.includes(`/${g}/`)) {
      fail(`.github/CODEOWNERS missing physical group rule '/${g}/'`);
    }
  }

  if (errors.length > 0) {
    for (const e of errors) console.error(`[FAIL] ${e}`);
    console.error(`[FAIL] catalog check failed with ${errors.length} error(s)`);
    process.exit(1);
  }

  console.log(
    `[PASS] catalog SSOT check (${fsPkgs.length}/${fsPkgs.length} active physical packages + ${pendingPrCount} pending-pr, ` +
      `${catJson.groups.length} infra groups, ${stablePkgCount}/${fsPkgs.length} stable, ` +
      `${uniqueTags.size} unique tags, ${totalLibFiles} .aln lib modules, ` +
      `${totalZeroImportLeaves} zero-import leaves, ${zeroImportPkgCount} zero-import / ` +
      `${stdlibOnlyPkgCount} stdlib-only packages, catalog.json == catalog.sexp == Makefile == README.md == CODEOWNERS, 0 leaks)`,
  );
}

main();
