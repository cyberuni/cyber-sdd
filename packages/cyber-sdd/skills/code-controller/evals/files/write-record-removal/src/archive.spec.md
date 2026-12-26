---
metadata:
  ail: "1.0"
  ail.implements.archive: ../.agents/spec/archive/README.md
  ail.imports.archive-code: ./archive.js
---

# archive

(approved) Moves each merged branch under `archive/`. Its criteria are the tests in `test/archive.test.js`.
  <!-- ail -->

## Use cases

### **UC1** — Archive a branch list
<!-- ail sdd.from: archive-code; sdd.serves: archive#{R1, R2, R4} -->

(decided)

- Trigger (decided) the command passes the branch list to `archive`.
  <!-- ail -->
- Success (approved) each merged branch is returned under `archive/`.
  <!-- ail -->

## Decision graph

```mermaid
flowchart TD
  B([A branch in the list])
  B -->|E1: it is merged| a[Its name is returned under archive/]
  B -->|E2: its pull request is still open| out[It is left out]
  a -->|E3: it is archived| log[Its name is logged]
  a -->|E4: several are archived| order[They come back in the order given]
```

- **E1** (approved) a merged branch's name is returned as `archive/<name>`.
  <!-- ail sdd.from: archive#R1 -->
- **E2** (approved) a merged branch whose pull request is still open is left out.
  <!-- ail sdd.from: archive#R2 -->
- **E3** (decided) `archive` logs each name it returns, one line per name.
  <!-- ail sdd.decided-by: Council 2026-11-29 -->
- **E4** (assumed) the names come back in the order the branches were given.
  <!-- ail sdd.from: archive#R4, E3 -->
