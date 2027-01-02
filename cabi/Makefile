CC ?= cc
CFLAGS ?= -std=c99 -O2 -Wall -Wextra -Werror

.PHONY: test clean

test: cabi_check
	./cabi_check

cabi_check: cabi_check.c aikit_alien_leaves.h
	$(CC) $(CFLAGS) -o cabi_check cabi_check.c

clean:
	rm -f cabi_check
