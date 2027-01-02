LEAVES := pan_luhn ip_text pii_scan secret_scan spans entropy stream
STDLIB ?= $(HOME)/.alien/lib
PIT    ?= alien-pit
export PATH := $(HOME)/.alien/bin:$(PATH)

.PHONY: test check mutation

test: check
	alien-run -O2 --strict-types --lib-dir lib tests/leaf_test.aln
	alien-run -O2 --strict-types --lib-dir lib tests/addons_test.aln
	alien-run -O2 --lib-dir lib --lib-dir $(STDLIB) tests/vectors_test.aln

# Each leaf is copied out and compiled alone: no imports, no capabilities, no library path.
check:
	@d=$$(mktemp -d) && for f in $(LEAVES); do \
	  if grep -q '(import ' lib/redact/$$f.aln; then echo "$$f is not a leaf"; exit 1; fi; \
	  cp lib/redact/$$f.aln $$d/ && alien --check-only --caps none --strict-types --file $$d/$$f.aln || exit 1; done
	alien --check-only --caps none --strict-types --lib-dir lib --file lib/redact.aln

# Needs alien-pit (PIT=/path/to/alien-pit). Works on a temporary copy, never on these sources.
mutation:
	@d=$$(mktemp -d) && cp -R lib tests $$d && cd $$d && mkdir build && for f in $(LEAVES); do \
	  $(PIT) run --target lib/redact/$$f.aln --test-cmd './build/t && ./build/a' --kinds all --min-score 10000 --quiet \
	    --build-cmd 'mkdir -p build && alien -O1 --strict-types --lib-dir lib --file tests/leaf_test.aln --bin build/t && alien -O1 --strict-types --lib-dir lib --file tests/addons_test.aln --bin build/a' \
	    --jobs 6 --timeout 10 --stage-dir . --stage-exclude .git,build --json $$f.json || exit 1; \
	  python3 -I -c 'import json,sys; d=json.load(open(sys.argv[1])); print(d["target"], "killed", d["killed"]+d["timeout"], "of", d["total"], d["mutation_score_pct"])' $$f.json; done
