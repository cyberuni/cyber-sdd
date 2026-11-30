---
"cyber-sdd-2": minor
---

The implementation controller decides how the code is split: on a Write, its Architect plans the structure from the design criteria, updates each piece's functional spec first, then the code and tests, and returns the split as mapping rows that the `feature` workflow records in `mapping.md`. A design criterion's verdict is decided by the roll-up over the mapping alone; the separate acceptance check is retired (R114, R115, R120), and the `accept-*` eval cases are removed or re-keyed to the skill's own criteria.
