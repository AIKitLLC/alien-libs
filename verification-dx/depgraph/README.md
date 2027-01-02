# alien-depgraph

Deterministic dependency DAG topological build-order scheduler, cycle detector, reverse-dependency rebuild impact analyzer, and Go-style Minimal Version Selection (MVS) resolver in pure [Alien](https://github.com/alienlang/alien).

No I/O, no imports, no capabilities (`--caps none --strict-types`). Inspired by Go Modules MVS (`golang/go`), Zig `build.zig` DAG scheduling (`ziglang/zig`), and Cargo/WASI deterministic build graphs.

```lisp
(import depgraph :as dg)

;; 3 packages: 0 depends on 1, 1 depends on 2 -> build order is (vec 2 1 0)
(dg/dg-topo-sort 3 (vec 0 1) (vec 1 2))

;; Go-style Minimal Version Selection (MVS)
(let ((v100 (dg/dg-pack-ver 1 0 0))
      (v120 (dg/dg-pack-ver 1 2 0))
      (v150 (dg/dg-pack-ver 1 5 0)))
  (dg/dg-mvs-resolve 3 (vec v100 0 0) (vec 0 0 1) (vec 1 2 2) (vec v120 v100 v150)))
;; => (vec v100 v120 v150)
```

- **48-bit packed SemVer**: `(major, minor, patch)` in `0..65535` packed safely within Alien's 61-bit fixnum range (`dg-pack-ver`, `dg-ver-major/minor/patch`, `dg-ver-cmp`).
- **Deterministic Kahn topological sort**: dependencies always precede dependents, with lowest-ID tie-breaking (`dg-topo-sort`, `dg-cycle-count`).
- **Reverse-dependency impact closure**: exact `0/1` rebuild mask and count for any changed node (`dg-impact-mask`, `dg-impact-count`).
- **Fixed-point MVS resolution & major-conflict audit**: unique minimal version satisfying all transitive requirements (`dg-mvs-resolve`, `dg-mvs-major-conflicts`).

## Use it

```bash
alien-run --lib-dir alien-libs/depgraph/lib your_program.aln
```

## Test

```bash
make test
make mutation
```

## License

MIT or Apache-2.0, at your option. See [LICENSE-MIT](LICENSE-MIT) and [LICENSE-APACHE](LICENSE-APACHE).
