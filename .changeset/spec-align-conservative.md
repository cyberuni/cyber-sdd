---
"cyber-sdd-2": patch
---

The `spec` skill now says what parent K11 says about a conservative spec change: a change is conservative when every settled criterion keeps its ID and is the same statement, and adding or rewording an unsettled criterion does not count against it. `spec.spec.md` E59 to E61, the controller reference, and Done-when C25 are aligned, and the eval case `reconcile-inner` now expects the change to be conservative, since it only adds unsettled criteria.
