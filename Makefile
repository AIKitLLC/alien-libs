# Every folder with an alien.sexp is a package with its own Makefile. "make -j test" runs them in parallel.
PACKAGES := $(patsubst %/alien.sexp,%,$(wildcard */alien.sexp))

.PHONY: test perf-check perf-bench $(PACKAGES)

test: $(PACKAGES)

$(PACKAGES):
	$(MAKE) -C $@ test

# Native -O2 speed, OS peak RSS, --gc-size 65536, and 3-size scaling gate (enforces ade-budgets.json).
perf-check:
	node tools/bench_perf_mem.mjs --check

# Re-measure and refresh deterministic benchmarks/perf_mem_report.{json,md} while enforcing ade-budgets.json.
perf-bench:
	node tools/bench_perf_mem.mjs --check --write-reports
