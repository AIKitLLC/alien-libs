;; alien-deps manifest, format 1 draft: https://github.com/alienlang/alien-deps/blob/main/docs/design.md
(alien-package
  (format 1)
  (name alien-temporalflicker)
  (namespace temporalflicker)
  (version "0.1.0")
  (license "MIT OR Apache-2.0")
  (license-files "LICENSE-MIT" "LICENSE-APACHE")
  (lib "lib")
  (caps none)
  (alien (>= "0.1.1") (< "0.2.0")))
