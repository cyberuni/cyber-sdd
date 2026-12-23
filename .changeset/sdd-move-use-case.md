---
"cyber-sdd-2": minor
---

Split a spec by command.

- `move-statement` moves a use case of a project spec whole, with its fields and extensions, and rewrites every reference to them.
- A moved criterion goes in the group of the use case it cites, and an emptied group or a `None yet.` placeholder is removed.
- `validate --split` accepts the IDs, references, and record entries the commands rewrite.
- `validate` resolves a nested child's parent in a project with no `package.json`.
