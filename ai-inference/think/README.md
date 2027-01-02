# alien-think

Streaming `<think>...</think>` reasoning splitter, `reasoning_effort` policy, and overflow-safe context-window guard in pure [Alien](https://github.com/alienlang/alien). No I/O, no capabilities (`--caps none --strict-types`), and zero imports.

- Handles arbitrary token/chunk boundaries, multiple think blocks, false tag prefixes, and unclosed tags.
- Maps `none | low | medium | high` reasoning effort levels to enable flags and token budgets.
- Fail-closed context-length validator with 61-bit fixnum overflow protection.

```lisp
(import think :as tp)
(tp/tp-split-full "<think>step 1</think>Final answer.")
```

## Use it

```bash
alien-run --lib-dir alien-libs/think/lib your_program.aln
```

## Test

```bash
make test
```
