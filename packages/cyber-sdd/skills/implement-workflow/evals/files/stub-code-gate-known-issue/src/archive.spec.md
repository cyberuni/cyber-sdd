---
metadata:
  ail: "1.0"
  ail.implements.archive: ../.agents/spec/archive/README.md
  ail.imports.archive-code: ./archive.js
---

# Archive: the archive function

(approved) Returns the archived names of a branch list's merged branches.
  <!-- ail -->

## Use cases

### **UC1** — Archive a branch list (the archive command)
<!-- ail sdd.from: archive-code; sdd.serves: archive#{R1, R2, R3} -->

(derived)

- **Trigger:** the command passes the branch list to `archive`.
- **Entry node:** `B`.
- **Entry points:** `archive` in `src/archive.js` (primary).
- **Inputs:** the branches, each with a name and whether it is merged.
- **Success:** the merged branches' archived names are returned.
- **Extensions:** none, every branch is either archived or left out.

## Decision graph

```mermaid
flowchart TD
  B([A branch in the list])
  B -->|E1: it is merged| a[Its name is returned under archive/]
  B -->|E2: it is not merged| out[It is left out]
  B -->|E3: the list is 10 million branches| ix[Its names are returned within 1 microsecond]
```

- **E1** (approved) a merged branch's name is returned as `archive/<name>`.
  <!-- ail sdd.from: archive#R1 -->
- **E2** (approved) a branch that is not merged is left out.
  <!-- ail sdd.from: archive#R2 -->
- **E3** (approved) `archive` returns within 1 microsecond for 10 million branches.
  <!-- ail sdd.from: archive#R3 -->
