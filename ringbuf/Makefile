STDLIB ?= $(HOME)/.alien/lib
ALIEN_PIT ?= alien-pit
export PATH := $(HOME)/.alien/bin:$(PATH)

.PHONY: test check mutation

test: check
	alien-run -O2 --strict-types --lib-dir lib tests/ringbuf_test.aln

# A leaf: copied out and compiled alone, with no imports, no capabilities and no library path.
check:
	@! grep -n '(import ' lib/ringbuf.aln
	@d=$$(mktemp -d) && cp lib/ringbuf.aln $$d/ && alien --check-only --caps none --strict-types --file $$d/ringbuf.aln

mutation: check
	mkdir -p build
	$(ALIEN_PIT) run --target lib/ringbuf.aln --jobs 4 --stage-dir . --stage-exclude "build,.git" \
		--min-score 9000 \
		--build-cmd "mkdir -p build && alien --no-cache -O2 --strict-types --lib-dir lib --file tests/ringbuf_test.aln --link-exe build/ringbuf_test" \
		--test-cmd "./build/ringbuf_test"
