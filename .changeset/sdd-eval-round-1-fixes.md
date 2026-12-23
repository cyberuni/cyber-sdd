---
"cyber-sdd-2": patch
---

Write an open question by hand, and see every input of a spec command at once.

- An open question is not a statement: `create` now refuses the prefix `Q`, and `spec-controller` says to write it by hand, with no state.
- A usage error of a command that writes or checks a spec now ends with the command's full usage.
- A Review always grades the research line, even when the spec does not claim to be ready.
- The skills name a project spec's file `spec.md`, as `create-spec` writes it.
