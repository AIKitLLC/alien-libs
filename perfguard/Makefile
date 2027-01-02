STDLIB ?= $(HOME)/.alien/lib
PIT    ?= alien-pit
export PATH := $(HOME)/.alien/bin:$(PATH)

.PHONY: test check gc-test mutation

test: check
	alien-run -O2 --strict-types --lib-dir lib tests/perfguard_test.aln

# A leaf: copied out and compiled alone, with no imports, no capabilities and no library path.
check:
	@! grep -n '(import ' lib/perfguard.aln
	@d=$$(mktemp -d) && cp lib/perfguard.aln $$d/ && alien --check-only --caps none --strict-types --file $$d/perfguard.aln

# Compiled native -O2 test binary verified under both default GC and constrained 64 KiB GC.
gc-test: check
	@d=$$(mktemp -d) && trap 'rm -rf "$$d"' EXIT && \
	  alien -O2 --strict-types --lib-dir lib --file tests/perfguard_test.aln --bin "$$d/perfguard_test" && \
	  "$$d/perfguard_test" && \
	  "$$d/perfguard_test" --gc-size 65536

# Needs alien-pit (PIT=/path/to/alien-pit). Works on a temporary copy, never on these sources.
mutation:
	@d=$$(mktemp -d) && trap 'rm -rf "$$d"' EXIT && cp -R lib tests "$$d" && cd "$$d" && mkdir build && \
	  $(PIT) run --target lib/perfguard.aln --test-cmd ./build/t --kinds all --min-score 9000 --quiet \
	    --build-cmd 'mkdir -p build && alien -O1 --strict-types --lib-dir lib --file tests/perfguard_test.aln --bin build/t' \
	    --jobs 6 --timeout 10 --stage-dir . --stage-exclude .git,build --json perfguard.json
