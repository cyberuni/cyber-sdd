---
"cyber-sdd-2": patch
---

Protect a use case's field bullets. `conservative` now compares each field bullet that carries a state, named by its use case and field, such as `UC1 Success`, so rewording or removing an approved or directed field is no longer reported as conservative. `changes` lists such edits, and `save-facts` lists these fields and the use-case headings among the statements. `save-facts` also reads a spec named `spec.md`, which it reported as no spec.
