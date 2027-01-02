STDLIB ?= $(HOME)/.alien/lib
export PATH := $(HOME)/.alien/bin:$(PATH)

.PHONY: test check fmt

test: check
	alien-run -O2 --strict-types --lib-dir lib tests/quality_daemon_test.aln

# A leaf: copied out and compiled alone, with no imports, no capabilities and no library path.
check:
	@! grep -n '(import ' lib/quality_daemon.aln
	@d=$$(mktemp -d) && cp lib/quality_daemon.aln $$d/ && alien --check-only --caps none --strict-types --file $$d/quality_daemon.aln

fmt:
	alien-fmt -i lib/quality_daemon.aln tests/quality_daemon_test.aln
