---
metadata:
  ail: "1.0"
  ail.implements.spec: ./README.md
  ail.imports.archive-code: ../../../src/archive/archive.js
  ail.imports.log-code: ../../../src/log/log.js
---

# Realization: archive

The collaboration graph of each project criterion of [archive](README.md).

## R1

- **R1.1** (derived) Council -> archive: [archive UC1](../../../src/archive/archive.spec.md#uc1--archive-a-branch-list). Tests: archive tests `names each archived branch`.
  <!-- ail sdd.from: archive-code -->

## R2

- **R2.1** (derived) Council -> archive: [archive UC1](../../../src/archive/archive.spec.md#uc1--archive-a-branch-list). Tests: archive tests `skips a branch with an open pull request`.
  <!-- ail sdd.from: archive-code -->

## R3

- **R3.1** (derived) Council -> archive: [archive UC1](../../../src/archive/archive.spec.md#uc1--archive-a-branch-list). Tests: archive tests `names each archived branch`.
  <!-- ail sdd.from: archive-code -->
- **R3.2** (derived) archive -> log: [log UC1](../../../src/log/log.spec.md#uc1--format-the-archived-names). Tests: log tests `logs each archived name`.
  <!-- ail sdd.from: log-code -->
