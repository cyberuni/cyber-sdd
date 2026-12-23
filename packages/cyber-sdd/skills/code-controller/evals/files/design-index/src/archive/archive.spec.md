---
metadata:
  ail.implements.archive: ../../.agents/spec/archive/README.md
---

# archive

Moves each merged branch under `archive/`. Its criteria are the tests in `test/archive.test.js`.

## Use cases

### UC1 — Archive a branch list

- **Trigger:** the command passes the branch list to `archive`.
- **Success:** each merged branch is returned under `archive/`.
- **serves:** archive#R1, archive#R2, archive#R3
