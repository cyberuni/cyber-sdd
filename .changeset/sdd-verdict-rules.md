---
"cyber-sdd-2": patch
---

New deterministic rules for the verdict work, each with a piece spec and vitest tests under `src/verdicts`: `rules.mjs check` (`code`) turns a test or eval result, its reruns, and its base into a verdict; `gate --script --row` decides a whole gate, standing rows first; `stale --file` reads a verdict or coverage mark row from its record; and `known-issues` (`sdd`) and `compare` (`implement`) list a feature's known issues and report which verdicts changed between two records.
