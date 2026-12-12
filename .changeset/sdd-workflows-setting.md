---
"cyber-sdd-2": minor
---

`/sdd:sdd` runs each workflow the lookup lists by the skill the new `sdd.workflows` setting names for it, `sdd:implement` by default, as `sdd.controllers` names the controllers; `config-sdd` lists it. The plugin's use cases (create, update, deprecate, delete, start from the spec or the code) now sit in the spec root, realized by `sdd`, `spec`, `implement`, and `code` together, with their realization keyed `parent#R<n>`, which `code`'s realization rules now read; `sdd` has its own design spec as the interpreter. Its evals stand stubs in for the controllers and for `implement`, and a few marked end-to-end cases run the real composition.
