---
metadata:
  ail: "1.0"
  ail.implements.spec: ./README.md
  ail.imports.archive: ../../../src/archive.js
---

# Realization: archive

The collaboration graph of each project criterion of [archive](README.md).

## R1

- **R1.1** (induced) Council -> archive: [archive UC1](../../../src/archive.spec.md#uc1-directed--archive-a-branch-list). Tests: archive tests `names each archived branch`.
  <!-- ail sdd.from: archive -->

## R2

- **R2.1** (induced) Council -> archive: [archive UC1](../../../src/archive.spec.md#uc1-directed--archive-a-branch-list). Tests: archive tests `skips a branch with an open pull request`.
  <!-- ail sdd.from: archive -->

## R4

- **R4.1** (induced) Council -> archive: [archive UC1](../../../src/archive.spec.md#uc1-directed--archive-a-branch-list). Tests: archive tests `keeps the order of the branches`.
  <!-- ail sdd.from: archive -->
