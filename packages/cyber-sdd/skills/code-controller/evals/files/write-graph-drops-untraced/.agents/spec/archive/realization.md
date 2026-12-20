---
implements:
  spec: ./README.md
metadata:
  ail: "1.0"
---

# Realization: archive

The collaboration graph of each design criterion of [archive](README.md).

## R1

- R1-E1 (induced) Council -> archive: [archive UC1](../../../src/archive.spec.md#uc1--archive-a-branch-list). Tests: archive tests `names each archived branch`.
  <!-- ail id: R1-E1; sdd.from: src/archive.js -->

## R2

- R2-E1 (induced) Council -> archive: [archive UC1](../../../src/archive.spec.md#uc1--archive-a-branch-list). Tests: archive tests `skips a branch with an open pull request`.
  <!-- ail id: R2-E1; sdd.from: src/archive.js -->

## R3

- R3-E1 (induced) Council -> archive: [archive UC1](../../../src/archive.spec.md#uc1--archive-a-branch-list). Tests: archive tests `logs each archived name`, `names each archived branch`.
  <!-- ail id: R3-E1; sdd.from: src/archive.js -->

## Untraced

- R4
