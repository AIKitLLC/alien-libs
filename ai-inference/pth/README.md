# alien-pth

Reads the float32 tensors of a PyTorch `state_dict` file (`.pth`) in pure [Alien](https://github.com/alienlang/alien).
No I/O, no capabilities (`--caps none --strict-types`), and zero imports.

**It runs no code from the file.** A `.pth` holds a Python pickle, which can run anything when Python loads it. This
reader knows only the opcodes `torch.save` writes for a dict of tensors, and three names: `collections.OrderedDict`,
`torch._utils._rebuild_tensor_v2` and `torch.FloatStorage`. It refuses every other opcode and name with an error.

```lisp
(import pth :as pth)
;; bytes: the whole file, read by the caller. "params_ema": use the dict under this key if there is one.
(let ((ts (pth/pth-parse bytes "params_ema" (pth/pth-cap))))
  (pth/PthTensor-data (pth/pth-find ts "conv_first.weight")))
```

- `pth-parse bytes key cap`: every tensor, in file order. `cap` limits how many values are decoded in all; a cap above
  `pth-cap` is lowered to it.
- `pth-cap`: the largest cap, 134217724 values (a little under 512 MB).
- `pth-find tensors name`: one tensor, or an error.
- `PthTensor`: `name`, `shape` and `data` (an `f32-vec`).

## Limits

- Float32 only. Files with float16, integer or other storages are refused.
- Tensors must be contiguous, with at most 8 dimensions and no metadata. Names are at most 4096 bytes.
- Only the zip format of PyTorch 1.6 and later: little-endian, stored (not compressed) entries, no zip comment, under
  4 GB, and pickle protocol 2, the one `torch.save` uses by default.
- **Checksums are not verified.** The CRC-32 in the zip and the length a storage declares are ignored, so a damaged file
  can give wrong numbers without an error. Check a hash of the file first if that matters.
- The whole file must be in memory, and the tensors are a copy: about twice the file size at the peak. Two kinds of
  crafted file need far more: a costly pickle, over 100 times its own size, and many tensors sharing one storage, up
  to 4 bytes times `cap` whatever the file size. For files you do not trust, limit both the file size and `cap`.

## Use it

```bash
alien-run --lib-dir alien-libs/ai-inference/pth/lib your_program.aln
```

## Test

```bash
make test
```

## License

MIT or Apache-2.0, at your option.
