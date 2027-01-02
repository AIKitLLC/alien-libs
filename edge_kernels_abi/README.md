# alien-edge_kernels_abi

Single-source Edge WASM flat-ABI wire codec, DoS dimension validators, and tamper-evident chained dual-lane FNV-1a receipt proof leaf in pure Alien (`--strict-types --caps none`, 0 sibling imports, 0 FFI).

Mirrored from `AIKitLLC/aikit-world-si` (`#72`, PR `#73`).

## Exports

- Registry & DoS bounds: `edge-abi-version`, `kernel-id`, `kernel-name`, `valid-wire-size?`, `valid-pose-args?`, `valid-spring-dims?`
- Receipt hashing & chaining: `fnv1a-32-seed`, `hex-u32`, `valid-hex16?`, `edge-receipt-hex`, `verify-edge-receipt?`, `chain-edge-receipt`
- Strict wire parsing & envelopes: `valid-i64-slice?`, `parse-i64-slice`, `field-count`, `nth-field`, `nth-delim-pos`, `encode-receipt-envelope`, `verify-receipt-envelope?`

## Test

```bash
make test
make check
```

## License

MIT or Apache-2.0, at your option.
