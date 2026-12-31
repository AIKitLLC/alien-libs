# alien-safetensors

SafeTensors index reader, float decoder and writer, in pure [Alien](https://github.com/alienlang/alien). No I/O, no capabilities (`--caps none --strict-types`).

Reads the index of a `.safetensors` file from its header alone, so a file of several gigabytes needs only a few
kilobytes of memory. The caller does the file reading.

```lisp
(import safetensors :as st)
(let* ((n (st/header-size first-8-bytes file-size))
       (index (st/parse-index header-text file-size)))   ; header-text: the n bytes after the first 8
  (at index (st/find-entry index "model.norm.weight")))  ; name, dtype, dims, absolute begin and end
```

- `parse-index` rejects unknown dtypes, sizes that do not match the shape, gaps, overlaps, duplicate names, `\u` escapes
  and offsets past the end of the file.
- `decode-f32` turns F32, F16 and BF16 payloads into an `f32-vec`.
- `encode-f32` writes a file with one F32 tensor.

The module imports nothing.

## Use it

Clone this repository and pass the library directory of this package to the compiler (Alien v0.1.1):

```bash
alien-run --lib-dir alien-libs/safetensors/lib your_program.aln
```

## Test

```bash
make test
```

## License

MIT or Apache-2.0, at your option.
