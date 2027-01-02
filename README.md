# alien-libs

Small libraries in pure [Alien](https://github.com/alienlang/alien). Each folder is one package that can be used on its
own.

| Folder | Package | What it does |
|---|---|---|
| [`coreprinciples/`](coreprinciples/) | `alien-coreprinciples` | Core Principles v1.0 (`#8033`) SKY/WHY gate, `I*C/E` math, and `studio://principles/core` MCP envelope |
| [`cropdiff/`](cropdiff/) | `alien-cropdiff` | Deterministic 5-crop diagnostic refiner & region-preserving visual diff kernel |
| [`flowmatch/`](flowmatch/) | `alien-flowmatch` | Flow-matching schedule for few-step image models |
| [`hybridbridge/`](hybridbridge/) | `alien-hybridbridge` | Fail-closed external-asset SHA-256, MIME-magic, SSRF & leak verifier |
| [`isodiorama/`](isodiorama/) | `alien-isodiorama` | Isometric 3D dollhouse camera, 2-wall cutaway culling, 3-mood lighting, and ray-AABB picking |
| [`membudget/`](membudget/) | `alien-membudget` | Will a model fit in memory, and how fast can it run at best |
| [`pitcore/`](pitcore/) | `alien-pitcore` | PITest-style S-expression mutation testing engine core |
| [`pose14/`](pose14/) | `alien-pose14` | Physics-constrained 14-bone procedural pose & analytic 2-bone IK solver |
| [`redact/`](redact/) | `alien-redact` | Masks credentials and personal data in free text |
| [`regcheck/`](regcheck/) | `alien-regcheck` | Deterministic Pure-Alien leaf registry & compiler ABI compatibility validator |
| [`rope/`](rope/) | `alien-rope` | Rotary position tables for text and pictures |
| [`safetensors/`](safetensors/) | `alien-safetensors` | SafeTensors index reader, float decoder and writer |
| [`springpolicy/`](springpolicy/) | `alien-springpolicy` | Tiny byte-budget 16-keyframe choreography & damped spring-damper physics compiler |
| [`statemachine/`](statemachine/) | `alien-statemachine` | Rive-inspired deterministic reactive state machine & tiny byte-budget policy evaluator |
| [`temporalflicker/`](temporalflicker/) | `alien-temporalflicker` | 16-frame luma flicker, block-motion optical-flow jitter & multi-viewport stability gate |
| [`tilelod/`](tilelod/) | `alien-tilelod` | Deterministic 2-tier Draft/Final Tile-LOD viewport frame scheduler |
| [`tokenizer/`](tokenizer/) | `alien-tokenizer` | Hugging Face `tokenizer.json` reader and BPE codec |
| [`weightedaxes/`](weightedaxes/) | `alien-weightedaxes` | Deterministic 30-axis (5×6) multi-level weighted benchmark & ICE priority scorer |

## Use one package

Clone this repository and pass only the folder you need:

```bash
alien-run --lib-dir alien-libs/redact/lib your_program.aln
```

Each package has an `alien.sexp` in the draft format of [alien-deps](https://github.com/alienlang/alien-deps), Alien's
experimental package manager, which selects a folder with `(subdir "redact")`. This has not been tested with that tool,
which had no release when this was written.

## Add a package

- One folder with its own `alien.sexp`, `README.md`, `Makefile` with a `test` target, both license files, `lib/` and
  `tests/`.
- One namespace: every module is `<name>` or starts with `<name>.`.
- No dependency on another folder here. A package must work when it is the only one fetched.

## Releases

Tags name the package: `<folder>-v<version>`, for example `redact-v0.1.1`. A published tag never moves. The older tag
`v0.1.0` is `alien-redact` 0.1.0 from before this repository held several packages, with the package at the root.

## Cross-ADE MCP & Skills Kit

See [`ade/README.md`](ade/README.md) for drop-in MCP server configs (**Antigravity, Claude Code, Codex, Gemini CLI, Cursor**), the zero-dependency stdio MCP bridge (`ade/mcp/server.mjs`) exposing `studio://principles/core` and Pure-Alien leaves, progressive-disclosure `SKILL.md` modules, and 1-command verification (`node ade/smoke-test.mjs`).

## Test

```bash
make test
```

## License

MIT or Apache-2.0, at your option. See [LICENSE-MIT](LICENSE-MIT) and [LICENSE-APACHE](LICENSE-APACHE).
