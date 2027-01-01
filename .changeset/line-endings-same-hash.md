---
"cyber-sdd": patch
---

A checkout where git converts line endings no longer makes recorded verdicts stale or breaks the seal of judged tests. SDD now reads a text file's line endings as LF before hashing it. Hashes recorded from files with LF endings stay valid.
