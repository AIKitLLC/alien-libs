# alien-regcheck

Deterministic Pure-Alien leaf registry & compiler ABI compatibility validator (`--caps none --strict-types`, zero imports) in pure [Alien](https://github.com/alienlang/alien).

```lisp
(import regcheck :as rc)

(rc/rc-abi-compatible? "0.1.1" "0.1.1" "0.2.0")      ; t
(rc/rc-validate-package pkg "0.1.1")                 ; 0 (RC-OK) or failure bitmask
(rc/rc-validate-registry pkgs "0.1.1")               ; RegistryAudit summary
```

- **Fail-closed metadata validation**: package naming (`^[a-z][a-z0-9_-]{0,31}$`), strict `MAJOR.MINOR.PATCH` semver parsing, half-open `[abi-min, abi-max)` compiler ABI pinning, `--caps none` enforcement, `alien-pit >= 9000 bps` & `unviable == 0` gates, and canonical 64-char lowercase SHA-256 manifest digest check.
- **Registry-wide invariants**: detects duplicate package names, empty registries, and `> 64` package DoS caps while computing exact `min-pit-bps`, `valid-count`, and multi-ABI compatibility counts.

## Use it

```bash
alien-run --lib-dir alien-libs/regcheck/lib your_program.aln
```

## Test

```bash
make test
```

## License

MIT or Apache-2.0, at your option.
