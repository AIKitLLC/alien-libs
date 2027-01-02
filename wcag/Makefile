STDLIB ?= $(HOME)/.alien/lib
export PATH := $(HOME)/.alien/bin:$(PATH)

.PHONY: test check

test: check
	alien-run -O2 --strict-types --lib-dir lib tests/wcag_test.aln

# A leaf: copied out and compiled alone, with no imports, no capabilities and no library path.
check:
	@! grep -n '(import ' lib/wcag.aln
	@d=$$(mktemp -d) && cp lib/wcag.aln $$d/ && alien --check-only --caps none --strict-types --file $$d/wcag.aln
