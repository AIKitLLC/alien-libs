STDLIB ?= $(HOME)/.alien/lib
export PATH := $(HOME)/.alien/bin:$(PATH)

.PHONY: test check

test: check
	alien-run -O2 --strict-types --lib-dir lib tests/receiptproof_test.aln

# A leaf: copied out and compiled alone, with no imports, no capabilities and no library path.
check:
	@! grep -n '(import ' lib/receiptproof.aln
	@d=$$(mktemp -d) && cp lib/receiptproof.aln $$d/ && alien --check-only --caps none --strict-types --file $$d/receiptproof.aln
