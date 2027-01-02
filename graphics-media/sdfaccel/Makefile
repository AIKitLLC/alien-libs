STDLIB ?= $(HOME)/.alien/lib
export PATH := $(HOME)/.alien/bin:$(PATH)

.PHONY: test check fmt

test: check
	alien-run -O2 --strict-types --lib-dir lib tests/sdfaccel_test.aln

# A leaf: copied out and compiled alone, with no imports, no capabilities and no library path.
check:
	@! grep -n '(import ' lib/sdfaccel.aln
	@d=$$(mktemp -d) && cp lib/sdfaccel.aln $$d/ && alien --check-only --caps none --strict-types --file $$d/sdfaccel.aln

fmt:
	alien-fmt -i lib/sdfaccel.aln tests/sdfaccel_test.aln
