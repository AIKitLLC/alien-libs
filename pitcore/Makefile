PURE_LEAVES := types hotspot
COMPOSED_LEAVES := sexpr diff mutators schemata report report_fmt
ALL_LEAVES := $(PURE_LEAVES) $(COMPOSED_LEAVES)
STDLIB ?= $(HOME)/.alien/lib
PIT    ?= alien-pit
export PATH := $(HOME)/.alien/bin:$(PATH)

.PHONY: test check mutation

test: check
	alien-run -O2 --strict-types --lib-dir lib tests/pitcore_test.aln

# Zero-import leaves compile alone with zero imports and zero library path;
# composed leaves and facade import ONLY pitcore.* (zero stdlib or external deps).
check:
	@d=$$(mktemp -d) && for f in $(PURE_LEAVES); do \
	  if grep -qE '^[[:space:]]*\(import ' lib/pitcore/$$f.aln; then echo "$$f is not a zero-import leaf"; exit 1; fi; \
	  cp lib/pitcore/$$f.aln $$d/ && alien --check-only --caps none --strict-types --file $$d/$$f.aln || exit 1; done; rm -rf $$d
	@for f in $(COMPOSED_LEAVES); do \
	  if grep -E '^[[:space:]]*\(import ' lib/pitcore/$$f.aln | grep -qv 'pitcore\.'; then echo "$$f has external import"; exit 1; fi; \
	  alien --check-only --caps none --strict-types --lib-dir lib --file lib/pitcore/$$f.aln || exit 1; done
	@if grep -E '^[[:space:]]*\(import ' lib/pitcore.aln | grep -qv 'pitcore\.'; then echo "pitcore.aln has external import"; exit 1; fi
	alien --check-only --caps none --strict-types --lib-dir lib --file lib/pitcore.aln

mutation:
	@d=$$(mktemp -d) && cp -R lib tests $$d && cd $$d && mkdir build && for f in $(ALL_LEAVES); do \
	  $(PIT) run --target lib/pitcore/$$f.aln --test-cmd ./build/t --kinds all --min-score 10000 --quiet \
	    --build-cmd 'mkdir -p build && alien -O1 --strict-types --lib-dir lib --file tests/pitcore_test.aln --bin build/t' \
	    --jobs 6 --timeout 10 --stage-dir . --stage-exclude .git,build --json $$f.json || exit 1; \
	  python3 -I -c 'import json,sys; d=json.load(open(sys.argv[1])); print(d["target"], "killed", d["killed"]+d["timeout"], "of", d["total"], d["mutation_score_pct"])' $$f.json; done; rm -rf $$d
