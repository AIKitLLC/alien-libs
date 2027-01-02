# Every <infra-group>/<pkg>/ folder with an alien.sexp is a standalone package with its own Makefile.
# "make -j test" runs all packages in parallel; "make -j test-<group>" scopes to one infra group.
export PATH := $(HOME)/.alien/bin:$(PATH)
PACKAGES := $(sort $(patsubst %/alien.sexp,%,$(wildcard */*/alien.sexp)))
CHECK_TARGETS := $(addprefix pkg-check/,$(PACKAGES))

# Physical 6-group infra layout (SSOT: catalog.json / catalog.sexp; verified via `make check-catalog`).
GROUP_AI_INFERENCE        := $(sort $(patsubst %/alien.sexp,%,$(wildcard ai-inference/*/alien.sexp)))
GROUP_AUDIO_SPEECH        := $(sort $(patsubst %/alien.sexp,%,$(wildcard audio-speech/*/alien.sexp)))
GROUP_GRAPHICS_MEDIA      := $(sort $(patsubst %/alien.sexp,%,$(wildcard graphics-media/*/alien.sexp)))
GROUP_ALGORITHMS_MATH     := $(sort $(patsubst %/alien.sexp,%,$(wildcard algorithms-math/*/alien.sexp)))
GROUP_SECURITY_GOVERNANCE := $(sort $(patsubst %/alien.sexp,%,$(wildcard security-governance/*/alien.sexp)))
GROUP_VERIFICATION_DX     := $(sort $(patsubst %/alien.sexp,%,$(wildcard verification-dx/*/alien.sexp)))

.PHONY: test check list-groups check-catalog check-vitals perf-check perf-bench \
	test-ai-inference test-audio-speech test-graphics-media \
	test-algorithms-math test-security-governance test-verification-dx \
	$(PACKAGES) $(CHECK_TARGETS)

test: $(PACKAGES)
	@test -n "$(PACKAGES)" || { echo "ERROR: no */*/alien.sexp packages found"; exit 1; }

check: $(CHECK_TARGETS)
	@test -n "$(PACKAGES)" || { echo "ERROR: no */*/alien.sexp packages found"; exit 1; }

test-ai-inference: $(GROUP_AI_INFERENCE)
test-audio-speech: $(GROUP_AUDIO_SPEECH)
test-graphics-media: $(GROUP_GRAPHICS_MEDIA)
test-algorithms-math: $(GROUP_ALGORITHMS_MATH)
test-security-governance: $(GROUP_SECURITY_GOVERNANCE)
test-verification-dx: $(GROUP_VERIFICATION_DX)

list-groups:
	@printf '%-22s (%2d)  %s\n' \
	  "ai-inference"        "$(words $(GROUP_AI_INFERENCE))"        "$(GROUP_AI_INFERENCE)" \
	  "audio-speech"        "$(words $(GROUP_AUDIO_SPEECH))"        "$(GROUP_AUDIO_SPEECH)" \
	  "graphics-media"      "$(words $(GROUP_GRAPHICS_MEDIA))"      "$(GROUP_GRAPHICS_MEDIA)" \
	  "algorithms-math"     "$(words $(GROUP_ALGORITHMS_MATH))"     "$(GROUP_ALGORITHMS_MATH)" \
	  "security-governance" "$(words $(GROUP_SECURITY_GOVERNANCE))" "$(GROUP_SECURITY_GOVERNANCE)" \
	  "verification-dx"     "$(words $(GROUP_VERIFICATION_DX))"     "$(GROUP_VERIFICATION_DX) (+ ade/, cabi/, registry/, vitals/)"

check-catalog:
	node tools/check_catalog.mjs

# Pure-Alien SemVer drift & SHA-256 source-hash pinning gate (libvitals + vitals/vitals_pin.lock).
check-vitals:
	@mkdir -p build
	alien --strict-types --lib-dir verification-dx/libvitals/lib --file vitals/vitals_cli.aln --bin build/vitals-cli
	./build/vitals-cli --root . --lock vitals/vitals_pin.lock

# Native -O2 speed, OS peak RSS, --gc-size 65536, and 3-size scaling gate (enforces ade-budgets.json).
perf-check:
	node tools/bench_perf_mem.mjs --check

# Re-measure and refresh deterministic benchmarks/perf_mem_report.{json,md} while enforcing ade-budgets.json.
perf-bench:
	node tools/bench_perf_mem.mjs --check --write-reports

$(PACKAGES):
	$(MAKE) -C $@ test

$(CHECK_TARGETS): pkg-check/%:
	$(MAKE) -C $* check
