---
"cyber-sdd-2": minor
---

Deriving tests from a spec moves from `spec` to `code`. The `implement` workflow owns the test set, so a request to derive tests runs `implement`, which sends `code` a Write for the referenced criteria; `code` writes one native, deterministic test per criterion ID (an eval case for a skill-instruction criterion), returns a criterion that cannot become a test for `spec`'s Write, and never changes what an existing test asserts. `spec` no longer has a Derive tests mode.
