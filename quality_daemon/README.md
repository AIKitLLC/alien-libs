# alien-quality_daemon

Pure-Alien quality sub-daemon command router, hard DoS bounds validator, constant-time SHA-256 receipt chain verifier, and stateful daemon stepper (`--strict-types --caps none`, 0 imports, 0 FFI).

Mirrored from `AIKitLLC/aikit-world-si-desktop` (`#60`, PR `#61`).

## Exports

- Protocol constants & command IDs: `protocol-version`, `max-frame-bytes`, `min-frame-bytes`, `max-seq`, `genesis-hash`, `cmd-*`
- DoS & parameter bounds: `valid-frame-bytes?`, `valid-dims?`, `valid-frame-count?`, `valid-grid?`, `valid-viewport-count?`, `valid-bps?`, `valid-seq?`, `check-dos-bounds`
- Framed line parser & routing: `frame-head-token`, `frame-rest`, `parse-command-id`, `command-name`
- Cryptographic SHA-256 & chained receipts: `sha256-hex`, `valid-hex64?`, `hex-decode-bytes`, `receipt-canonical`, `chain-receipt`, `verify-receipt-link`
- Stateful daemon telemetry & JSON: `DaemonState`, `Receipt`, `StepResult`, `initial-state`, `step-state`, `format-metrics-json`, `format-receipt-json`

## Test

```bash
make test
make check
```

## License

MIT or Apache-2.0, at your option.
