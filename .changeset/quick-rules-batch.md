---
"cyber-sdd": minor
---

`rules.mjs` is faster on a large project: each file's labels are counted once, each text is parsed once per run, and a statement named by its path is found from that file.

`update --batch <file>` makes several statement changes in one call. The file is a JSON list with the fields of one `update` for each change. All changes are written, or none, and only what they leave together is checked for references.
