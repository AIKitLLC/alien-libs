STDLIB ?= $(HOME)/.alien/lib
export PATH := $(HOME)/.alien/bin:$(PATH)

.PHONY: test check

test: check
	alien-run -O2 --strict-types --lib-dir lib --lib-dir $(STDLIB) tests/fbank_test.aln

check:
	alien --check-only --caps none --strict-types --lib-dir lib --lib-dir $(STDLIB) --file lib/fbank/math.aln
	alien --check-only --caps none --strict-types --lib-dir lib --lib-dir $(STDLIB) --file lib/fbank/fft.aln
	alien --check-only --caps none --strict-types --lib-dir lib --lib-dir $(STDLIB) --file lib/fbank.aln
	alien --check-only --caps none --strict-types --lib-dir lib --lib-dir $(STDLIB) --file lib/fbank/resample.aln
	alien --check-only --caps none --strict-types --lib-dir lib --lib-dir $(STDLIB) --file lib/fbank/vad.aln
