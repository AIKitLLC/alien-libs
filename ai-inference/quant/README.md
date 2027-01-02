# alien-quant

Pure-[Alien](https://github.com/alienlang/alien) weight quantization kernels with no I/O and no capabilities (`--caps none --strict-types`). Each leaf module has zero imports and can be compiled standalone.

## Modules

| Module | Covers |
|---|---|
| `quant.q4` | GGML `Q4_0` and `Q4_K` block decode, dot product, GEMV, and GEMM |
| `quant.q8` | Block-32 `Q8_0` quantization, dequantization, GEMV, and GEMM |
| `quant.nf4` | 4-bit NormalFloat (`NF4`) and double-quantized (`NF4-DQ`) codecs & matmul |
| `quant` | Shared constants and geometry helpers over the three leaves |

## Use it

```bash
alien-run --lib-dir alien-libs/quant/lib your_program.aln
```

## Test

```bash
make test
```
