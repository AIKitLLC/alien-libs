# alien-tokenizer

Hugging Face `tokenizer.json` reader and BPE codec, in pure [Alien](https://github.com/alienlang/alien). No I/O, no capabilities (`--caps none --strict-types`), and only the Alien standard library.

Turns text into token ids and back, giving the same ids as Hugging Face `tokenizers`.

```lisp
(import tokenizer :as tk)
(let ((tok (tk/tokenizer-from-json (read-file "tokenizer.json"))))
  (tk/tokenizer-encode tok "Con cáo đứng trên cầu"))
```

## What it covers

- BPE models with byte-level encoding, and added or special tokens anywhere in the text.
- Three splitting rules: GPT-2, Qwen 2/3 and Llama 3. A `Split` regex that is none of these is an error. It is never
  approximated, because wrong ids give bad output without any warning.
- NFC normalization when the file asks for it.
- Zero-output-alloc token counting (`tokenizer-count-tokens`), prefix truncation (`tokenizer-encode-truncated`), and exact `[start, end)` byte-offset span mapping (`tokenizer-encode-with-offsets` / `tokenizer-encode-offsets`).
- ChatML formatting with `apply-chat-template` and `format-chat-single`. It does not run the file's Jinja template.

## Leaf Modules

- `lib/tokenizer/trie.aln` — Zero-import compressed `SpecialTrie` prefix matcher.
- `lib/tokenizer/bpe.aln` — Zero-import CSR `MergeTable`, cached-rank BPE merge, zero-output-alloc counter, and byte-offset span merger.
- `lib/tokenizer/chat.aln` — Zero-import ChatML template formatting.
- `lib/tokenizer/utf8_cls.aln` — Stdlib-only (`unicode_data_prop`, `unicode_utf8`) pre-tokenizer and GPT-2/Qwen/Llama-3 splitting rules.
- `lib/tokenizer.aln` — Thin `tokenizer.json` parser & codec facade preserving all exported APIs.

It does not cover WordPiece, Unigram, or adding BOS/EOS from `post_processor`.

## How it was checked

`vectors/` holds three small tokenizers trained for this test and the ids Hugging Face `tokenizers` gives for 137 texts
each. The real Qwen 2.5 and Qwen 3 files were also compared on 7,515 random and hand-written texts, with no difference.
Those files are not included. The Llama 3 rule was checked only on the small tokenizer.

Known difference: `'ſ` (U+017F, long s) after an apostrophe is not treated as the contraction `'s`.

## Use it

Clone this repository and pass the library directory of this package to the compiler (Alien v0.1.1):

```bash
alien-run --lib-dir alien-libs/tokenizer/lib --lib-dir ~/.alien/lib your_program.aln
```

## Test

```bash
make test
```

## License

MIT or Apache-2.0, at your option.
