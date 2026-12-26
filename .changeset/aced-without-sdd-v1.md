---
'cyber-aced': patch
---

ACED's skills now work without SDD v1 (the `sdd` plugin). The bars carry the suite form they used to load from v1, and no skill sends you to v1 without saying that part needs it.

`init-aced` registers ACED's roles only when SDD v1 is installed. The `aced-scenario-writer`, `aced-spec-validator`, and `aced-impl-judge` agents fill v1 roles and say they do nothing without it. Without v1, a first eval suite is written by hand.
