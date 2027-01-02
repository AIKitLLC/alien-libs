PURE_LEAVES := trie bpe chat
STDLIB_LEAVES := utf8_cls
ALL_LEAVES := trie bpe chat utf8_cls
STDLIB ?= $(HOME)/.alien/lib
PIT    ?= alien-pit
export PATH := $(HOME)/.alien/bin:$(PATH)

.PHONY: test check mutation

test: check
	alien-run -O2 --strict-types --lib-dir lib --lib-dir $(STDLIB) tests/vectors_test.aln

# Pure leaves compile alone with zero imports and zero library path; stdlib leaves need only STDLIB.
check:
	@d=$$(mktemp -d) && for f in $(PURE_LEAVES); do \
	  if grep -q '(import ' lib/tokenizer/$$f.aln; then echo "$$f is not a zero-import leaf"; exit 1; fi; \
	  cp lib/tokenizer/$$f.aln $$d/ && alien --check-only --caps none --strict-types --file $$d/$$f.aln || exit 1; done; \
	for f in $(STDLIB_LEAVES); do \
	  cp lib/tokenizer/$$f.aln $$d/ && alien --check-only --caps none --strict-types --lib-dir $(STDLIB) --file $$d/$$f.aln || exit 1; done; \
	rm -rf $$d
	alien --check-only --caps none --strict-types --lib-dir lib --lib-dir $(STDLIB) --file lib/tokenizer.aln

mutation:
	@d=$$(mktemp -d) && cp -R lib tests vectors $$d && cd $$d && mkdir build && for f in $(ALL_LEAVES); do \
	  $(PIT) run --target lib/tokenizer/$$f.aln --test-cmd ./build/t --kinds all --min-score 10000 --quiet \
	    --build-cmd 'mkdir -p build && alien -O1 --strict-types --lib-dir lib --lib-dir $(STDLIB) --file tests/vectors_test.aln --bin build/t' \
	    --jobs 6 --timeout 10 --stage-dir . --stage-exclude .git,build --json $$f.json || exit 1; \
	  python3 -I -c 'import json,sys; d=json.load(open(sys.argv[1])); print(d["target"], "killed", d["killed"]+d["timeout"], "of", d["total"], d["mutation_score_pct"])' $$f.json; done; rm -rf $$d
