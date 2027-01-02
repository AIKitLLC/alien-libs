# alien-subtitle

Timed subtitle formatters, strict SRT/WebVTT parsers, timeline sync/FPS resync, ASS/SSA v4+ exporter, and tag strippers in pure [Alien](https://github.com/alienlang/alien). No I/O, no capabilities (`--caps none --strict-types`), and zero external package dependencies.

## Modules

| Module | Role | Main exports |
|---|---|---|
| `subtitle` | Formatters (`SRT`/`VTT`/`CSV`/`LRC`/`JSON`/`Vosk`/`ASS`) + rich tags + facade re-exports | `words-to-cues`, `cues-to-srt`, `cues-to-vtt`, `cues-to-ass`, `parse-srt`, `parse-vtt`, `cues-shift-ms`, `cues-scale-fps`, `cues-clamp-overlaps`, `cues-filter-empty`, `strip-cue-tags` |
| `subtitle.parser` | Zero-import strict SRT & WebVTT parser (BOM, CRLF, NOTE/STYLE/REGION, entity unescape) | `ParsedCue`, `strip-utf8-bom`, `parse-ts-ms`, `parse-srt-raw`, `parse-vtt-raw` |
| `subtitle.sync` | Zero-import timestamp shift, FPS drift resync, overlap clamping & empty-cue filtering | `SyncCue`, `shift-ms`, `scale-fps-ms`, `sync-cues-shift`, `sync-cues-scale-fps`, `sync-cues-clamp-overlaps`, `sync-cues-filter-empty` |
| `subtitle.ass` | Zero-import ASS/SSA v4+ header/Dialogue formatter & `{...}` / `<...>` inline tag stripper | `format-ts-ass`, `escape-ass-text`, `format-ass-header`, `format-ass-dialogue`, `strip-cue-tags` |

```lisp
(import subtitle :as sub)
(let* ((srt (sub/cues-to-srt (sub/words-to-cues words 8 4.0)))
       (parsed (sub/parse-srt srt)))
  (sub/cues-to-ass (sub/cues-shift-ms parsed 500) "Demo"))
```

## Use it

```bash
alien-run --lib-dir alien-libs/subtitle/lib --lib-dir ~/.alien/lib your_program.aln
```

## Test

```bash
make test
```
