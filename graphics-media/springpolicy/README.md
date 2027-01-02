# alien-springpolicy

Tiny byte-budget (`<= 1,024 B`) 16-keyframe choreography & damped spring-damper secondary-motion physics compiler in pure [Alien](https://github.com/alienlang/alien). No I/O, no imports, no capabilities (`--caps none --strict-types`).

```lisp
(import springpolicy :as sp)

(sp/ease-weight-pm 1 300)                     ; 216 (smoothstep at u=0.3)
(sp/encode-policy-envelope kfs params)        ; <= 1,024 B SP1| envelope + FNV-1a-32 checksum
(sp/run-spring-policy kfs params 16 120)      ; deterministic fixed-point energy-bounded report
```

- **Fixed-point determinism**: bit-exact `i64` arithmetic with strict velocity/displacement clamping (zero `NaN`/`±Inf`/divergence).
- **Compact policy codec**: `encode-policy-envelope`, `verify-policy-envelope?`, `fnv1a-32`.

## Use it

```bash
alien-run --lib-dir alien-libs/springpolicy/lib your_program.aln
```

## Test

```bash
make test
```

## License

MIT or Apache-2.0, at your option.
