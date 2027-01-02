STDLIB ?= $(HOME)/.alien/lib
export PATH := $(HOME)/.alien/bin:$(PATH)

.PHONY: test check fmt

test: check
	alien-run -O2 --strict-types --lib-dir lib tests/edge_kernels_abi_test.aln

# A leaf: copied out and compiled alone, with no imports, no capabilities and no library path.
check:
	@! grep -n '(import ' lib/edge_kernels_abi.aln
	@d=$$(mktemp -d) && cp lib/edge_kernels_abi.aln $$d/ && alien --check-only --caps none --strict-types --file $$d/edge_kernels_abi.aln

fmt:
	alien-fmt -i lib/edge_kernels_abi.aln tests/edge_kernels_abi_test.aln
