# alien-pose14

Physics-constrained 14-bone procedural pose & analytic 2-bone IK solver in pure [Alien](https://github.com/alienlang/alien). No I/O, no capabilities (`--caps none --strict-types`), composed from 2 zero-import pure sub-leaves (`pose14.rom`, `pose14.checks`) plus Alien stdlib `raster_math` for IK/pendulum trigonometry.

```lisp
(import pose14 :as p14)

(p14/clamp-rom-deg 5 0 180.0)                                         ; 145.0 (knee ROM cap)
(p14/solve-two-bone-ik hip-pos foot-pos 0.42 0.42 (p14/make-vec3 0.0 1.0 0.0))
(p14/run-walk-cycle-audit 60 1.0)                                     ; deterministic 4-check motion audit
```

- **14-bone anatomical ROM**: pitch/yaw/roll bounds, clamping, and IEEE-754 `NaN`/`±Inf`-safe validation.
- **Analytic 2-bone Law-of-Cosines IK**: foot pinning with zero floor slide.
- **Secondary motion physics**: hip-led chest counter-rotation, delayed follow-through phase, impact frame index, and 1-DOF damped pendulum ODE stepper.
- **4 deterministic motion self-checks**: foot slide, joint pop, capsule clearance, and loop seam verification.

## Use it

```bash
alien-run --lib-dir alien-libs/pose14/lib --lib-dir ~/.alien/lib your_program.aln
```

## Test

```bash
make test
make mutation PIT=/path/to/alien-pit
```

## License

MIT or Apache-2.0, at your option.
