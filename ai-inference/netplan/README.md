# alien-netplan

Turns a neural network written as text into a list of GPU kernel launches and a memory plan, in pure [Alien](https://github.com/alienlang/alien). No I/O, no GPU calls, no capabilities (`--caps none --strict-types`), and only the Alien standard library.

It checks every type and shape, picks the kernel and its arguments for each operation, drops launches no result needs, and places temporary buffers so that memory is used again. A caller then runs the launches with its own kernels. This package contains no kernels.

```lisp
(import netplan :as p)
(import netplan.node :as n)
(p/net-plan "x = in x\ny = lin x a\ny = silu y\nout r = y"
  (list (n/make-Tensor "x" "F32" (list 2 8)))
  (list (n/make-Tensor "a.weight" "F32" (list 5 8))))
; (Ok plan): gemm-f32, then un-silu. An error is (Err "reason in \"line\""), or (Err "no results").
```

`Plan-runs` holds the launches, `Plan-bufs` the buffers they name, `Plan-slots` the offset of each temporary buffer in one block of `Plan-peak` bytes, and `Plan-outs` the results. `plan-with-runs` makes a plan from other launches on the same buffers, for a caller that merges or replaces some.

## The text

One operation per line, `name = operation arguments`, words separated by single spaces. A name may be given again; later lines see the new value. `out result = name` declares a result.

A line of four words that starts with `out` is always a result.

A weight name `p` stands for `p.weight`. Besides it:

- `conv`, `convt` and `gn` need `p.bias`. `lin` adds `p.bias` when there is one. `rms` and `embed` do not read a bias.
- `lin` and `embed` also take 8-bit weights in the MLX layout, with `p.scales` and `p.biases`.

| Operation | Result |
|---|---|
| `in x`, `w name` | an input, a weight as it is |
| `lin x p`, `embed ids p` | `x` times the matrix `p`; rows of table `p` |
| `rms x p eps`, `ln x eps` | RMS norm times `p`, layer norm without weights; both on the last axis |
| `gn x p groups eps` | group norm of an NHWC picture |
| `conv x p stride before after` | convolution with this padding on both axes; kernel sides 1 to 3, stride 1 or 2 |
| `convt x p` | transposed convolution, side 4, stride 2, padding 1 |
| `attend q k v [mask]` | softmax attention; `mask` is added to the scores |
| `cat axis a b ...`, `slice x axis start length` | join, cut |
| `reshape x dims`, `perm x order`, `spread x dims` | dims are written `1,2,3`; `spread` repeats axes of length 1 |
| `up2 x`, `resize x height width` | twice as large by nearest pixel; bilinear resize |
| `warp x shifts` | reads each pixel at a shifted place |
| `add`, `sub`, `mul`, `div` `a b` | elementwise, with broadcasting |
| `scale x c`, `shift x c`, `lrelu x slope` | `x * c`; `x + c`; `x` where it is above 0, else `slope * x` |
| `silu x`, `sigmoid x`, `sqrt x` | elementwise |
| `f32 x`, `bf16 x` | change of the declared type |

## The kernels a plan names

Arguments are in launch order: buffers, with the written one last, then whole numbers, then constants. Values between kernels are f32.

| Kernel | Arguments | Computes |
|---|---|---|
| `gemm-f32` | `x w y n k m` | `y[n,m] = sum_k x[n,k] * w[m,k]` |
| `gemm-q8` | `x w s b y n k m gs` | the same with `w = s[m,g] * byte + b[m,g]`, `g = k / gs` |
| `rms-norm`, `layer-norm` | `x w y n d eps`, `x y n d eps` | norms on the last axis |
| `group-norm-part` | `x p b hw c` | partial sums of 256 pixels |
| `group-norm-stat` | `p st b hw c g` | mean and variance of each group |
| `group-norm-apply` | `x st w bias y b hw c g eps` | the normalised picture |
| `attend`, `attend-mask` | `q k v y b h nq nk d`, `q k v mask y b h nq nk d` | attention |
| `conv2d` | `x w bias y b h w0 ci co kh kw stride p0 oh ow` | NHWC, weights `[co,kh,kw,ci]` |
| `deconv-w` | `w v co ci` | weights that let `conv2d` do a transposed convolution |
| `up2`, `resize`, `warp` | `x y b h w0 c`, `x y b h w0 c oh ow`, `x f y b h w0 c` | pictures |
| `bin-add`, `bin-sub`, `bin-mul`, `bin-div` | `a b y n na nb` | `y[i] = a[i mod na] op b[i mod nb]` |
| `un-silu`, `un-sigmoid`, `un-sqrt`, `un-lrelu`, `affine` | `x y n`, `x y n c`, `x y n c d` | elementwise; `affine` is `c*x + d` |
| `bf16-to-f32` | `x y n` | widens a stored weight |
| `copy-nd` | `x y n0..n5 s0..s5 x0 t0..t5 y0` | a copy with strides, for cat, slice, perm and spread |
| `embed-q8`, `embed-f32` | `ids w s b y n d gs`, `ids w y n d` | table rows |

## Limits

- Every input and weight that is used, every value and every scratch buffer must hold at least 1 and fewer than 2^31 numbers. Anything else is an error.
- Constants such as `eps` are not checked: a negative one is passed on.
- Time grows with the square of the number of lines: about 0.02 s for 1,000 lines and 5 s for 16,000 on an Apple laptop. Limit the length of text from a source you do not trust.
- The plan is checked with CPU reference code for copies and elementwise work. Other kernels are checked by name, arguments and shapes only.

## Use it

Clone this repository and pass the library directory of this package to the compiler:

```bash
alien-run --lib-dir alien-libs/ai-inference/netplan/lib --lib-dir ~/.alien/lib your_program.aln
```

## Test

```bash
make test
```

## License

MIT or Apache-2.0, at your option. See [LICENSE-MIT](LICENSE-MIT) and [LICENSE-APACHE](LICENSE-APACHE).
