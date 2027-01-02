# alien-fbank

Audio and speech DSP front-end in pure [Alien](https://github.com/alienlang/alien). No I/O, no capabilities (`--caps none --strict-types`), and only the Alien standard library (`result`, `ml.math_pure`, `num.dsp`).

## Modules

| Module | Covers |
|---|---|
| `fbank` | Kaldi 80-mel log-fbank and Whisper log-mel spectrogram front-ends |
| `fbank.fft` | Specialized real FFT (512 split, 400 16x25) and 256-point STFT magnitude |
| `fbank.resample` | Windowed-sinc (Hann) 16 kHz resampler and polyphase wrapper |
| `fbank.vad` | RMS energy prefilter and hysteresis speech-segment timestamping |
| `fbank.math` | Binary32 scalar and in-place vector math / activation helpers |

## Use it

```bash
alien-run --lib-dir alien-libs/fbank/lib --lib-dir ~/.alien/lib your_program.aln
```

## Test

```bash
make test
```
