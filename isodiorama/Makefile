LEAVES := vec3 lighting picking
STDLIB ?= $(HOME)/.alien/lib
PIT    ?= alien-pit
export PATH := $(HOME)/.alien/bin:$(PATH)

.PHONY: test check mutation

test: check
	alien-run -O2 --strict-types --lib-dir lib --lib-dir $(STDLIB) tests/isodiorama_test.aln
	alien-run -O2 --strict-types --lib-dir lib --lib-dir $(STDLIB) tests/isodiorama_test.aln --gc-size 65536

# All 3 sub-leaves are standalone zero-import leaves; facade composes them with stdlib ml.math_pure.
check:
	@d=$$(mktemp -d) && for f in $(LEAVES); do \
	  if grep -q '(import ' lib/isodiorama/$$f.aln; then echo "$$f is not a leaf"; exit 1; fi; \
	  cp lib/isodiorama/$$f.aln $$d/ && alien --check-only --caps none --strict-types --file $$d/$$f.aln || exit 1; done && rm -rf $$d
	alien --check-only --caps none --strict-types --lib-dir lib --lib-dir $(STDLIB) --file lib/isodiorama.aln

# Needs alien-pit (PIT=/path/to/alien-pit). Works on a temporary copy, never on these sources.
mutation:
	@d=$$(mktemp -d) && cp -R lib tests $$d && cd $$d && mkdir build && for f in $(LEAVES); do \
	  $(PIT) run --target lib/isodiorama/$$f.aln --test-cmd ./build/t --kinds all --min-score 9000 --quiet \
	    --build-cmd 'mkdir -p build && alien -O1 --strict-types --lib-dir lib --lib-dir $(STDLIB) --file tests/isodiorama_test.aln --bin build/t' \
	    --jobs 4 --timeout 30 --stage-dir . --stage-exclude .git,build --json $$f.json || exit 1; \
	  python3 -I -c 'import json,sys; d=json.load(open(sys.argv[1])); print(d["target"], "killed", d["killed"]+d["timeout"], "of", d["total"], d["mutation_score_pct"])' $$f.json; done && \
	  $(PIT) run --target lib/isodiorama.aln --test-cmd ./build/t --kinds all --min-score 9000 --quiet \
	    --build-cmd 'mkdir -p build && alien -O1 --strict-types --lib-dir lib --lib-dir $(STDLIB) --file tests/isodiorama_test.aln --bin build/t' \
	    --jobs 4 --timeout 30 --stage-dir . --stage-exclude .git,build --json facade.json && \
	  python3 -I -c 'import json,sys; d=json.load(open(sys.argv[1])); print(d["target"], "killed", d["killed"]+d["timeout"], "of", d["total"], d["mutation_score_pct"])' facade.json && rm -rf $$d
