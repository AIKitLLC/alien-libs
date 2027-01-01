# alien-goap

Bounded u64-bitset Goal-Oriented Action Planning (GOAP) A* planner in pure [Alien](https://github.com/alienlang/alien). No I/O, no capabilities (`--caps none --strict-types`), and zero imports.

- 64-bit world-state bitsets with O(1) SWAR popcount.
- Admissible A* heuristic `popcount((state ^ goal.val) & goal.mask) * min_cost_per_bit`.
- Single contiguous `!i64-vec` search arena (node pool, binary min-heap, open-addressing best-g table) with deterministic tie-breaking by lowest action ID.
- Fail-closed validation on costs, masks, action counts, depth (`<= 16`), and expansion budgets (`<= 512`).

```lisp
(import goap :as gp)
(gp/gp-plan 0 (gp/make-GoapGoal 3 3) actions (gp/make-GoapConfig 8 128))
```

## Use it

```bash
alien-run --lib-dir alien-libs/goap/lib your_program.aln
```

## Test

```bash
make test
```
