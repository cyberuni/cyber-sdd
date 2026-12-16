---
"cyber-sdd-2": minor
---

`select.mjs --trace <feature>` checks that each criterion in force under a design spec's Criteria has a collaboration graph in its realization or is listed under the realization's `## Untraced`, one `- <feature>#R<n>` per line, and that no graph or entry names a criterion that is not in force. The repository's verify runs it over the spec root as `check:trace`.
