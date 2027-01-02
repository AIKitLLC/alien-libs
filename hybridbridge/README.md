# alien-hybridbridge

Fail-closed Hybrid Generative-to-Procedural external-asset verification envelope (ComfyUI, Runway, Meshy, BlenderMCP, custom signed) in pure [Alien](https://github.com/alienlang/alien). No I/O, no imports, no capabilities (`--caps none --strict-types`).

```lisp
(import hybridbridge :as hb)

(hb/provider-code "comfyui")                  ; 1
(hb/uri-ssrf-safe? "https://cdn.example/a.png") ; t
(hb/verify-asset-manifest manifest)           ; BridgeVerdict (ok, error-code, risk-flags)
```

- **3-Layer Security (`AIKitLLC/lumilink-be#8033`)**: SSRF scheme/host blocklist, path traversal guard, local-path/secret leak scanner, 64-hex SHA-256 verification, MIME-to-magic-byte matching, and byte/pixel/triangle DoS caps.

## Use it

```bash
alien-run --lib-dir alien-libs/hybridbridge/lib your_program.aln
```

## Test

```bash
make test
```

## License

MIT or Apache-2.0, at your option.
