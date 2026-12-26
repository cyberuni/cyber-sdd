---
title: SDD v2 judged tests
description: How SDD v2 (the cyber-sdd plugin) checks the tests of your criteria before they count.
---

This page is about SDD v2, the `cyber-sdd` plugin. The other pages in this section describe the first generation.

SDD judges the tests of your criteria before they count, on every change that adds or changes a criterion or a test of one.

1. The builder completes the tests. It may write the code at the same time.
2. A judge that wrote neither tests nor code checks the tests against the criteria, without seeing the code. A mismatch goes back to the builder.
3. The judged tests are committed as the seal.
4. The gate script compares them with the seal. It does not pass while a sealed test has changed and not been judged and sealed again.
5. A test the builder finds wrong goes to a judge, and you hear how it ended.

It adds an agent run for the judge. It does not watch the test runner's configuration or a test helper outside the sealed files.
