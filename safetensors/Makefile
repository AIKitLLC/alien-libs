STDLIB ?= $(HOME)/.alien/lib
export PATH := $(HOME)/.alien/bin:$(PATH)

.PHONY: test check

test: check
	alien-run -O2 --strict-types --lib-dir lib tests/safetensors_test.aln

# A leaf: copied out and compiled alone, with no imports, no capabilities and no library path.
check:
	@! grep -n '(import ' lib/safetensors.aln
	@d=$$(mktemp -d) && cp lib/safetensors.aln $$d/ && alien --check-only --caps none --strict-types --file $$d/safetensors.aln
