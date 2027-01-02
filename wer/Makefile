STDLIB ?= $(HOME)/.alien/lib
export PATH := $(HOME)/.alien/bin:$(PATH)

.PHONY: test check

test: check
	alien-run -O2 --strict-types --lib-dir lib --lib-dir $(STDLIB) tests/wer_test.aln

check:
	alien --check-only --caps none --strict-types --lib-dir lib --lib-dir $(STDLIB) --file lib/wer.aln
