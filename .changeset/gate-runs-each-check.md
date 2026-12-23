---
"cyber-sdd-2": patch
---

The code gate runs the check of each criterion it is asked about, also when the change touched none of its inputs and when a standing row is not stale. Before, a run could take a standing row as the result and write no row.
