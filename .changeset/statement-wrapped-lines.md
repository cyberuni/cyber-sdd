---
"cyber-sdd-2": patch
---

`rules.mjs lint`, the spec facts, and the conservative-change check now read a statement whose provenance parenthesis wraps onto indented lines as one statement, instead of reporting it as an unclosed parenthesis.
