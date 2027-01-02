LEAVES := welford effect ranks
STDLIB ?= $(HOME)/.alien/lib
export PATH := $(HOME)/.alien/bin:$(PATH)

.PHONY: test check

test: check
	alien-run -O2 --strict-types --lib-dir lib tests/statbench_test.aln
	alien-run -O2 --strict-types --lib-dir lib tests/addons_test.aln

# Each leaf is copied out and compiled alone: no imports, no capabilities, no library path.
check:
	@d=$$(mktemp -d) && for f in $(LEAVES); do \
	  if grep -q '(import ' lib/statbench/$$f.aln; then echo "$$f is not a leaf"; exit 1; fi; \
	  cp lib/statbench/$$f.aln $$d/ && alien --check-only --caps none --strict-types --file $$d/$$f.aln || exit 1; done
	alien --check-only --caps none --strict-types --lib-dir lib --file lib/statbench.aln
