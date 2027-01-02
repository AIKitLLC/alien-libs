# alien-topk

Stable O(n log k) top-k selection over `f64-vec` scores in pure [Alien](https://github.com/alienlang/alien). No I/O, no capabilities (`--caps none --strict-types`), and zero imports.

Lower IDs win ties deterministically. Exports `better?`, `cutoff`, and `sorted-ids`.

```lisp
(import topk :as top)
(top/sorted-ids scores 5)
```

## Use it

```bash
alien-run --lib-dir alien-libs/topk/lib your_program.aln
```

## Test

```bash
make test
```
