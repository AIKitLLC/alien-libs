# Every folder with an alien.sexp is a package with its own Makefile. "make -j test" runs them in parallel.
PACKAGES := $(patsubst %/alien.sexp,%,$(wildcard */alien.sexp))

.PHONY: test $(PACKAGES)

test: $(PACKAGES)

$(PACKAGES):
	$(MAKE) -C $@ test
