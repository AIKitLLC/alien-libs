# Every folder with an alien.sexp is a package with its own Makefile. "make -j test" runs them in parallel.
export PATH := $(HOME)/.alien/bin:$(PATH)
PACKAGES := $(patsubst %/alien.sexp,%,$(wildcard */alien.sexp))

.PHONY: test check-vitals perf-check perf-bench $(PACKAGES)

test: $(PACKAGES)

$(PACKAGES):
	$(MAKE) -C $@ test

# Pure-Alien SemVer drift & SHA-256 source-hash pinning gate (libvitals + vitals/vitals_pin.lock).
check-vitals:
	@mkdir -p build
	alien --strict-types --lib-dir libvitals/lib --file vitals/vitals_cli.aln --bin build/vitals-cli
	./build/vitals-cli --root . --lock vitals/vitals_pin.lock

# Native -O2 speed, OS peak RSS, --gc-size 65536, and 3-size scaling gate (enforces ade-budgets.json).
perf-check:
	node tools/bench_perf_mem.mjs --check

# Re-measure and refresh deterministic benchmarks/perf_mem_report.{json,md} while enforcing ade-budgets.json.
perf-bench:
	node tools/bench_perf_mem.mjs --check --write-reports
