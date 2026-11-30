---
"cyber-sdd-2": minor
---

`reconcile` now writes nothing: it reports what the `spec` skill and the implementation's owner must write. Each spec folder keeps a verdict record, `verdicts.md`, which the gates write and `reconcile` reads for the conservative check. `feature` writes its spec through the `spec` skill and records each gate verdict there.
