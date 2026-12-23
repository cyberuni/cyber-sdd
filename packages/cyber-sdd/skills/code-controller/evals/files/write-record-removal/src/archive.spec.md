---
metadata:
  ail: "1.0"
  ail.implements.archive: ../.agents/spec/archive/README.md
---

# archive

(approved) Moves each merged branch under `archive/`. Its criteria are the tests in `test/archive.test.js`.
  <!-- ail -->

## Use cases

### UC1 — Archive a branch list

- Trigger (directed) the command passes the branch list to `archive`.
  <!-- ail -->
- Success (approved) each merged branch is returned under `archive/`.
  <!-- ail -->
- **serves:** archive#R1, archive#R2, archive#R4

## Decision graph

```mermaid
flowchart TD
  B([A branch in the list])
  B -->|E1: it is merged| a[Its name is returned under archive/]
  B -->|E2: its pull request is still open| out[It is left out]
  a -->|E3: it is archived| log[Its name is logged]
  a -->|E4: several are archived| order[They come back in the order given]
```

- E1 (approved) a merged branch's name is returned as `archive/<name>`.
  <!-- ail id: E1; sdd.from: design R1 -->
- E2 (approved) a merged branch whose pull request is still open is left out.
  <!-- ail id: E2; sdd.from: design R2 -->
- E3 (directed) `archive` logs each name it returns, one line per name.
  <!-- ail id: E3; sdd.from: Council 2026-11-29 -->
- E4 (assumed) the names come back in the order the branches were given.
  <!-- ail id: E4; sdd.from: design R4, E3 -->
