---
"cyber-sdd-2": patch
---

The verdict commands of `rules.mjs` give the same answer from any folder of a project. From a subfolder, they read a standing row as stale and wrote `@missing` hashes, with no warning. A path you pass may be written from the current folder or from the project folder. `record` now refuses an `--input` that names no file or folder.
