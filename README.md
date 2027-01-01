# alien-libs

Small libraries in pure [Alien](https://github.com/alienlang/alien). Each folder is one package that can be used on its
own.

| Folder | Package | What it does |
|---|---|---|
| [`flowmatch/`](flowmatch/) | `alien-flowmatch` | Flow-matching schedule for few-step image models |
| [`membudget/`](membudget/) | `alien-membudget` | Will a model fit in memory, and how fast can it run at best |
| [`pitcore/`](pitcore/) | `alien-pitcore` | PITest-style S-expression mutation testing engine core |
| [`redact/`](redact/) | `alien-redact` | Masks credentials and personal data in free text |
| [`rope/`](rope/) | `alien-rope` | Rotary position tables for text and pictures |
| [`safetensors/`](safetensors/) | `alien-safetensors` | SafeTensors index reader, float decoder and writer |
| [`tokenizer/`](tokenizer/) | `alien-tokenizer` | Hugging Face `tokenizer.json` reader and BPE codec |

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

## Test

```bash
make test
```

## License

MIT or Apache-2.0, at your option. See [LICENSE-MIT](LICENSE-MIT) and [LICENSE-APACHE](LICENSE-APACHE).
