---
"cyber-sdd-2": patch
---

A design criterion's roll-up now ranks the verdicts that pass the gate by what still needs attention (root spec R174): `known-issue`, then `known-failing`, then `declined`. So `rules.mjs roll-up` over `known-issue` and `declined` reads `known-issue`, and over `known-failing` and `declined` reads `known-failing`. No gate result changes.
