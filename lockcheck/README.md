# alien-lockcheck

Canonical lockfile integrity verifier, constant-scan SHA-256 tamper detector, SPDX license allowlist gate, capability-escalation differ, and deterministic JSON SBOM manifest emitter in pure [Alien](https://github.com/alienlang/alien).

No I/O, no imports, no capabilities (`--caps none --strict-types`). Inspired by Zig `build.zig.zon` content-hash pinning (`ziglang/zig`), Go `go.sum` tamper checks (`golang/go`), and Deno JSR provenance (`denoland/std`).

```lisp
(import lockcheck :as lc)

;; Canonical pipe-delimited record: name|version|sha256_64hex|spdx_license|caps_mask
(lc/lc-audit lock-text 0 t)          ; enforces pure --caps none (0) + permissive SPDX allowlist
(lc/lc-diff old-lock new-lock)       ; detects hash tamper at same version & capability escalation
(lc/lc-sbom-json lock-text 0)        ; deterministic escaped JSON SBOM summary
```

- **Fail-closed parser & bounds**: caps input bytes (`65536`), entry count (`256`), and capability masks (`0..1023`), rejecting malformed fields, invalid package names, non-canonical SHA-256 digests, and duplicate packages.
- **Constant-scan digest verification**: full-length XOR accumulation (`lc-ct-hash-eq?`) over canonical 64-character lowercase hex SHA-256 digests.
- **Supply-chain tamper & escalation diff**: flags same-version hash mutations (`LC-ERR-HASH-TAMPER`) and newly added capability bits (`LC-ERR-CAPS-ESCALATION`).
- **Deterministic SBOM JSON & fingerprint**: RFC-8259 escaped JSON SBOM output with dual-lane 64-bit FNV-1a fingerprinting.

## Use it

```bash
alien-run --lib-dir alien-libs/lockcheck/lib your_program.aln
```

## Test

```bash
make test
make mutation
```

## License

MIT or Apache-2.0, at your option. See [LICENSE-MIT](LICENSE-MIT) and [LICENSE-APACHE](LICENSE-APACHE).
