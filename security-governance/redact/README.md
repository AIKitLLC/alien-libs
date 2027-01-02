# alien-redact

Masks credentials and personal data in free text, in pure [Alien](https://github.com/alienlang/alien). No I/O, no
capabilities (`--caps none --strict-types`), no dependencies.

**No scanner finds everything.** Use this as one layer before text is logged, stored or sent, not as proof that the
result is clean.

```lisp
(import redact :as r)
(r/redact-telemetry "user test@example.com from 203.0.113.7")
;; "user [REDACTED_EMAIL] from [REDACTED_IP]"
```

- `redact-secrets` masks credentials only. Use it on content people wrote: contact details are kept.
- `redact-telemetry` also masks personal data. Use it on anything logged, stored or exported.

## Modules

| Module | Covers | Main exports |
|---|---|---|
| `redact` | Single pass + span scanner + streaming redactor over the leaves below | `redact-secrets` `redact-telemetry` `redact-find-spans` `redact-find-spans-with-entropy` `stream-redact-new` `stream-redact-chunk` `stream-redact-flush` |
| `redact.pan_luhn` | Payment card numbers, ISO/IEC 7812-1 check digit | `luhn-valid?` `luhn-check-digit` `pan-end` |
| `redact.ip_text` | IPv4 dotted quad, IPv6 text (RFC 4291) | `ipv4-valid?` `ipv6-valid?` `ip-local?` `ip-end` |
| `redact.pii_scan` | Email, phone (E.164, Vietnam, North America), Vietnamese citizen ID, US SSN, home paths | `email-end` `phone-end` `national-id-end` `home-path-end` |
| `redact.secret_scan` | Vendor tokens, JWT, PEM private keys, Bearer, URL passwords, key/value secrets in text and JSON | `secret-span` `span-start` `span-end` `span-kind` |
| `redact.spans` | Structured non-destructive span records, policy filters, overlap merge, mask apply & audit JSON | `RedactSpan` `span-kind-name` `span-kind-mask` `spans-merge-overlaps` `spans-filter-kind` `spans-apply` `spans-apply-mask` `spans-to-json` |
| `redact.entropy` | Shannon entropy scorer & gitleaks-style high-entropy hex/base64 secret detector with allowlist | `shannon-entropy-x1000` `shannon-entropy-slice-x1000` `entropy-charset-kind` `entropy-allowlisted?` `entropy-secret-end` `high-entropy-secret?` |
| `redact.stream` | Bounded overlap carry window state machine preventing cross-chunk secret/PII boundary leaks | `StreamState` `StreamStep` `stream-new` `stream-prepare` `stream-safe-cut` `stream-adjust-cut` `stream-take-carry` |

The four `redact.*` modules import nothing. A matcher such as `(email-end s i)` returns the end offset of a match that
starts exactly at `i`, or `-1`.

## Use it

Clone this repository and pass the library directory of this package to the compiler (Alien v0.1.1):

```bash
alien-run --lib-dir alien-libs/redact/lib your_program.aln
```

`alien.sexp` follows the draft format of [alien-deps](https://github.com/alienlang/alien-deps), Alien's experimental
package manager. It has not been tested with that tool, which had no release when this was written.

## Shared vectors

`vectors/redact.jsonl` holds inputs and expected results that an implementation in any language can run. `out` is the
exact result; `leak` is text that must not survive. `{HOME}` and `{WINHOME}` stand for a home directory. Every
credential and personal detail in the tests is made up or a published test value. Add a vector first, then change the
code.

## Development

Run these in this folder:

```bash
make test                          # type-check and tests
make mutation PIT=/path/alien-pit  # each leaf must score at least 90%
```

## Limits

- Names and street addresses have no fixed shape and are not detected.
- The last part of a home path that contains a space can keep its tail.
- Loopback and unspecified IP addresses are kept on purpose.
- Alien v0.1.1 strings stop at 64 MiB, so split larger input.

## License

MIT or Apache-2.0, at your option. See [LICENSE-MIT](LICENSE-MIT) and [LICENSE-APACHE](LICENSE-APACHE).
