STDLIB ?= $(HOME)/.alien/lib
export PATH := $(HOME)/.alien/bin:$(PATH)

.PHONY: test check

test: check
	alien-run -O2 --strict-types --lib-dir lib tests/pitcore_test.aln

# A leaf: copied out and compiled alone, with no imports, no capabilities and no library path.
check:
	@! grep -nE '^[[:space:]]*\(import ' lib/pitcore.aln
	@d=$$(mktemp -d) && cp lib/pitcore.aln $$d/ && alien --check-only --caps none --strict-types --file $$d/pitcore.aln
