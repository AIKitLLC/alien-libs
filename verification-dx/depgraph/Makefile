STDLIB ?= $(HOME)/.alien/lib
ALIEN_PIT ?= alien-pit
export PATH := $(HOME)/.alien/bin:$(PATH)

.PHONY: test check mutation

test: check
	alien-run -O2 --strict-types --lib-dir lib tests/depgraph_test.aln

# A leaf: copied out and compiled alone, with no imports, no capabilities and no library path.
check:
	@! grep -n '(import ' lib/depgraph.aln
	@d=$$(mktemp -d) && cp lib/depgraph.aln $$d/ && alien --check-only --caps none --strict-types --file $$d/depgraph.aln

mutation: check
	mkdir -p build
	$(ALIEN_PIT) run --target lib/depgraph.aln --jobs 4 --stage-dir . --stage-exclude "build,.git" \
		--min-score 9000 \
		--build-cmd "mkdir -p build && alien --no-cache -O2 --strict-types --lib-dir lib --file tests/depgraph_test.aln --link-exe build/depgraph_test" \
		--test-cmd "./build/depgraph_test"
