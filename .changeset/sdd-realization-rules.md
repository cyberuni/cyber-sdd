---
"cyber-sdd-2": patch
---

New deterministic rules for the realization and for a feature's deletion, each with a piece spec and vitest tests: `select.mjs --check <feature> --design R1,R2` (`implement`) validates the realization a Write produced (it reads in the strict form, each named criterion has edges, each cited spec and test exists, even when the file is untracked); `select.mjs --serves` names the design criteria a piece or a test serves, the reverse of select; and `rules.mjs leftovers <feature>` (`feature` and `implement`) lists what still refers to a deleted feature's name and removed files, by kind, so `feature` never opens a realization.
