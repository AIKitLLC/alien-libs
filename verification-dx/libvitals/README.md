# alien-libvitals

Deterministic Pure-Alien leaf (`--caps none --strict-types`) enforcing SemVer source-hash drift governance, immutable `<name>@<semver>#sha256:<digest>` downstream service pinning, and per-version speed/memory/PIT Vitals SLA grading (`aikit-core-principles@1.0`).

## Capabilities & Guarantees

- **Zero ambient authority:** compiles standalone under `--caps none --strict-types` with zero imports.
- **SemVer & Source-Hash Drift Gate (`lv-check-semver-drift`):** blocks silent `lib/*.aln` edits without a SemVer bump (`BLOCK_HASH_DRIFT_WITHOUT_BUMP`) and blocks version regressions (`BLOCK_VERSION_REGRESSION`).
- **Immutable Pin Spec Parser (`lv-parse-pin-spec`, `lv-valid-pin-spec?`):** validates `<pkg>@<major>.<minor>.<patch>#sha256:<64-lower-hex>`.
- **Vitals SLA & Version-Delta Gate (`lv-evaluate-vitals`, `lv-eval-version-delta`):** grades libraries (`A_PLUS`, `A`, `B`, `BLOCK`) across speed (`ns/op`), complexity scaling (`bps`), peak RSS (`KiB`), `--gc-size 65536` survival, `alien-pit >= 9000 bps` (`0` unviable), and alerts on `> 1000 bps` (10%) version-over-version speed/RSS regressions or any PIT bps drop.

## Test

```bash
make test
```
