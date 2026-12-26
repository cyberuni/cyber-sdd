---
'cyber-sdd-2': minor
---

SDD now checks the tests of your criteria before they count. The builder completes the tests, a judge that wrote neither tests nor code checks them against the criteria, and they are committed as a seal. A script compares them with the seal before each gate, so a changed test does not pass until it is judged again. A change that adds or changes a criterion or its test costs one more agent run.
