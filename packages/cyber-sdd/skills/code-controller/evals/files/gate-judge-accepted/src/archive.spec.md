---
metadata:
  ail: "0.1"
  ail.implements.archive: ../.agents/spec/archive/README.md
  ail.imports.archive-code: ./archive.js
---

# Archive: the archive function

(approved) Returns the archived names of a branch list's merged branches.
  <!-- ail -->

## Use cases

### **UC1** — Archive a branch list (the archive command)
<!-- ail from: archive-code -->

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
  B -->|E3: the departure from check CMT-1 is accepted| c[archive carries no comment]
```

- **E1** (approved) a merged branch's name is returned as `archive/<name>`.
  <!-- ail from: archive#R1 -->
- **E2** (assumed) an unmerged branch is left out.
  <!-- ail -->
- **E3** (decided) the departure from check CMT-1 is accepted: `archive` carries no comment, because its name and its tests say what it returns.
  <!-- ail sdd.decided-by: Council 2026-12-13 -->
