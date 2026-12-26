---
'cyber-sdd-2': minor
---

SDD now checks the tests of your criteria before they count. The builder completes the tests, a judge that wrote neither tests nor code checks them against the criteria, and they are committed as a seal. The gate script compares them with the seal, and does not pass while a sealed test has changed and not been judged again. A change that adds or changes a criterion or its test costs one more agent run.
