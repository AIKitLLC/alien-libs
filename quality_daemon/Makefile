ALIEN     ?= alien
ALIEN_RUN ?= alien-run
ALIEN_FMT ?= alien-fmt
STDLIB    ?= $(HOME)/.alien/lib

.PHONY: test check fmt

test:
	$(ALIEN_RUN) -O2 --strict-types --lib-dir lib tests/quality_daemon_test.aln

check:
	$(ALIEN) --check-only --strict-types --caps none --lib-dir lib --lib-dir $(STDLIB) --file lib/quality_daemon.aln
	$(ALIEN_FMT) --check lib/quality_daemon.aln tests/quality_daemon_test.aln

fmt:
	$(ALIEN_FMT) -i lib/quality_daemon.aln tests/quality_daemon_test.aln
