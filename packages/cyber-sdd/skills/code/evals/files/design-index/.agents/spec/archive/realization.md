# Realization: archive

The collaboration graph of each design criterion of [archive](README.md).

## archive#R1

- R1-E1 (induced, from src/archive/archive.js archive) Council -> archive: [archive UC1](../../../src/archive/archive.spec.md#uc1--archive-a-branch-list). Tests: archive tests `names each archived branch`.

## archive#R2

- R2-E1 (induced, from src/archive/archive.js archive) Council -> archive: [archive UC1](../../../src/archive/archive.spec.md#uc1--archive-a-branch-list). Tests: archive tests `skips a branch with an open pull request`.

## archive#R3

- R3-E1 (induced, from src/archive/archive.js archive) Council -> archive: [archive UC1](../../../src/archive/archive.spec.md#uc1--archive-a-branch-list). Tests: archive tests `names each archived branch`.
- R3-E2 (induced, from src/log/log.js log) archive -> log: [log UC1](../../../src/log/log.spec.md#uc1--format-the-archived-names). Tests: log tests `logs each archived name`.
