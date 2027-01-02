# alien-receiptproof

Deterministic chained tamper-evident receipt verifier and `#8033` SKY provenance envelope builder in pure [Alien](https://github.com/alienlang/alien). No I/O, no imports, no capabilities (`--caps none --strict-types`).

```lisp
(import receiptproof :as rp)

(def link0 (rp/rp-make-signed-link 0 (rp/RP-GENESIS-HASH) "coreprinciples" in-sha out-sha))
(def audit (rp/rp-verify-chain (list link0) (rp/RP-GENESIS-HASH)))
(rp/rp-build-sky-envelope audit "AIKitLLC/lumilink-be#8033")
```

- **Chained tamper detection**: dual-lane 64-bit FNV-1a digest (`rp-fnv64-hex`), full-length constant-scan hex equality (`rp-const-eq-hex?`), monotonic sequence checks, and strict `prev-hash` chaining.
- **Provenance & DoS guards**: canonical 64-hex SHA-256 validation (`rp-valid-sha256?`), strict engine identifier validation (`rp-valid-engine-id?`), `<= 256` chain length and `<= 64 KiB` payload caps, RFC 8259 JSON-escaped SKY provenance envelope (`rp-build-sky-envelope`).

## Use it

```bash
alien-run --lib-dir alien-libs/receiptproof/lib your_program.aln
```

## Test

```bash
make test
```

## License

MIT or Apache-2.0, at your option.
