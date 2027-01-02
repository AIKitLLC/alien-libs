ALIEN     ?= alien
ALIEN_RUN ?= alien-run
ALIEN_FMT ?= alien-fmt
STDLIB    ?= $(HOME)/.alien/lib

.PHONY: test check fmt

test:
	$(ALIEN_RUN) -O2 --strict-types --lib-dir lib tests/edge_kernels_abi_test.aln

check:
	$(ALIEN) --check-only --strict-types --caps none --lib-dir lib --lib-dir $(STDLIB) --file lib/edge_kernels_abi.aln
	$(ALIEN_FMT) --check lib/edge_kernels_abi.aln tests/edge_kernels_abi_test.aln

fmt:
	$(ALIEN_FMT) -i lib/edge_kernels_abi.aln tests/edge_kernels_abi_test.aln
