---
"cyber-sdd": patch
---

A `carry` run no longer gets stuck when a merge, pull, or rebase brings another session's change to a settled statement. It goes back to comparing the edit with the spec as it now reads, and names the commits that changed it.
