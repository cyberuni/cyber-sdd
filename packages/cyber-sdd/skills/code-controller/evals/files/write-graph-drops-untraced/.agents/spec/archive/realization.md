---
metadata:
  ail: "1.0"
  ail.implements.spec: ./README.md
---

# Realization: archive

The collaboration graph of each project criterion of [archive](README.md).

## R1

- **R1.1** (derived) Council -> archive: [archive UC1](../../../src/archive.spec.md#uc1-derived--archive-a-branch-list). Tests: archive tests `names each archived branch`.
  <!-- ail sdd.from: src/archive.js -->

## R2

- **R2.1** (derived) Council -> archive: [archive UC1](../../../src/archive.spec.md#uc1-derived--archive-a-branch-list). Tests: archive tests `skips a branch with an open pull request`.
  <!-- ail sdd.from: src/archive.js -->

## R3

- **R3.1** (derived) Council -> archive: [archive UC1](../../../src/archive.spec.md#uc1-derived--archive-a-branch-list). Tests: archive tests `logs each archived name`, `names each archived branch`.
  <!-- ail sdd.from: src/archive.js -->

## Untraced

- R4
