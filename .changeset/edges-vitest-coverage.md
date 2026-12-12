---
"cyber-sdd-2": patch
---

`check:edges` now counts a vitest test titled with a skill spec's name and an edge, such as `spec E57: ...`, as covering that edge of the skill's functional spec, so a test that decides an edge exactly can replace an eval case.
