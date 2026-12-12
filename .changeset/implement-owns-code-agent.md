---
"cyber-sdd-2": patch
---

The `implement` workflow now reads `{spec}` and owns `{code, agent}`, not `{code, test}`: tests are no set, and each set carries its own. Its `metadata.owns` is `code agent`.
