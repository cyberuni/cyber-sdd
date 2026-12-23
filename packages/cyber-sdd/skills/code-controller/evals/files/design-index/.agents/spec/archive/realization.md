---
metadata:
  ail: "1.0"
  ail.implements.spec: ./README.md
---

# Realization: archive

The collaboration graph of each project criterion of [archive](README.md).

## R1

- R1.1 (induced) Council -> archive: [archive UC1](../../../src/archive/archive.spec.md#uc1--archive-a-branch-list). Tests: archive tests `names each archived branch`.
  <!-- ail id: R1.1; sdd.from: src/archive/archive.js -->

## R2

- R2.1 (induced) Council -> archive: [archive UC1](../../../src/archive/archive.spec.md#uc1--archive-a-branch-list). Tests: archive tests `skips a branch with an open pull request`.
  <!-- ail id: R2.1; sdd.from: src/archive/archive.js -->

## R3

- R3.1 (induced) Council -> archive: [archive UC1](../../../src/archive/archive.spec.md#uc1--archive-a-branch-list). Tests: archive tests `names each archived branch`.
  <!-- ail id: R3.1; sdd.from: src/archive/archive.js -->
- R3.2 (induced) archive -> log: [log UC1](../../../src/log/log.spec.md#uc1--format-the-archived-names). Tests: log tests `logs each archived name`.
  <!-- ail id: R3.2; sdd.from: src/log/log.js -->
