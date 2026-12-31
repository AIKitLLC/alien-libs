# alien-flowmatch

Flow-matching schedule for few-step image models, in pure [Alien](https://github.com/alienlang/alien). No I/O, no capabilities (`--caps none --strict-types`), and only the Alien standard library.

Pure arithmetic for sampling flow-matching models such as FLUX.

```lisp
(import flowmatch :as fm)
(fm/shifted-sigmas (fm/empirical-mu 1024 4) 4)   ; 1.0 0.9581 0.8840 0.7175 0.0 for a 512x512 picture in 4 steps
```

| Function | Use |
|---|---|
| `empirical-mu` | FLUX.2 shift from the number of image tokens and steps |
| `linear-mu` | FLUX.1 shift from the number of image tokens |
| `shifted-sigmas` | `steps + 1` sigmas from 1 to 0 |
| `time-embedding` | Sinusoidal embedding of a timestep |
| `euler-step` | One Euler step on the CPU |

The tests compare with values from mflux 0.18.

## Use it

Clone this repository and pass the library directory of this package to the compiler (Alien v0.1.1):

```bash
alien-run --lib-dir alien-libs/flowmatch/lib --lib-dir ~/.alien/lib your_program.aln
```

## Test

```bash
make test
```

## License

MIT or Apache-2.0, at your option.
