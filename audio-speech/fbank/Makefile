PURE_LEAVES := windows deltas
STDLIB ?= $(HOME)/.alien/lib
export PATH := $(HOME)/.alien/bin:$(PATH)

.PHONY: test check

test: check
	alien-run -O2 --strict-types --lib-dir lib --lib-dir $(STDLIB) tests/fbank_test.aln
	alien-run -O2 --strict-types --lib-dir lib --lib-dir $(STDLIB) tests/windows_deltas_test.aln

check:
	@d=$$(mktemp -d) && for f in $(PURE_LEAVES); do \
	  if grep -q '(import ' lib/fbank/$$f.aln; then echo "$$f is not a zero-import leaf"; exit 1; fi; \
	  cp lib/fbank/$$f.aln $$d/ && alien --check-only --caps none --strict-types --file $$d/$$f.aln || exit 1; done
	alien --check-only --caps none --strict-types --lib-dir lib --lib-dir $(STDLIB) --file lib/fbank/math.aln
	alien --check-only --caps none --strict-types --lib-dir lib --lib-dir $(STDLIB) --file lib/fbank/fft.aln
	alien --check-only --caps none --strict-types --lib-dir lib --lib-dir $(STDLIB) --file lib/fbank.aln
	alien --check-only --caps none --strict-types --lib-dir lib --lib-dir $(STDLIB) --file lib/fbank/resample.aln
	alien --check-only --caps none --strict-types --lib-dir lib --lib-dir $(STDLIB) --file lib/fbank/vad.aln
