LEAVES := parser sync ass
STDLIB ?= $(HOME)/.alien/lib
export PATH := $(HOME)/.alien/bin:$(PATH)

.PHONY: test check

test: check
	alien-run -O2 --strict-types --lib-dir lib --lib-dir $(STDLIB) tests/subtitle_test.aln
	alien-run -O2 --strict-types --lib-dir lib --lib-dir $(STDLIB) tests/addons_test.aln

# Each new leaf is copied out and compiled alone: no imports, no capabilities, no library path.
check:
	@d=$$(mktemp -d) && for f in $(LEAVES); do \
	  if grep -q '(import ' lib/subtitle/$$f.aln; then echo "$$f is not a leaf"; exit 1; fi; \
	  cp lib/subtitle/$$f.aln $$d/ && alien --check-only --caps none --strict-types --file $$d/$$f.aln || exit 1; done
	alien --check-only --caps none --strict-types --lib-dir lib --lib-dir $(STDLIB) --file lib/subtitle.aln
