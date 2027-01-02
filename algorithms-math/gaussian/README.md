# alien-gaussian

Repeatable standard-normal (`mean 0, variance 1`) `f32-vec` generator in pure [Alien](https://github.com/alienlang/alien). No I/O, no capabilities (`--caps none --strict-types`), and only `ml.math_pure` from the Alien standard library.

Uses xoshiro128++ seeded via splitmix32 and the Box-Muller transform. The same seed yields identical numbers across runs and platforms.

```lisp
(import gaussian :as g)
(g/gaussian 42 1024)
```

## Use it

```bash
alien-run --lib-dir alien-libs/gaussian/lib --lib-dir ~/.alien/lib your_program.aln
```

## Test

```bash
make test
```
