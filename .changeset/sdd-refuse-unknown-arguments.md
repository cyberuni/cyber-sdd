---
"cyber-sdd-2": patch
---

A `rules.mjs` command now refuses an argument it does not take, naming it and writing nothing. Before, an unknown flag was ignored. When the extra word is a field of the use case, as in `update "a.spec.md#UC1" Success`, the message gives the address to use, `"a.spec.md#UC1 Success"`.
