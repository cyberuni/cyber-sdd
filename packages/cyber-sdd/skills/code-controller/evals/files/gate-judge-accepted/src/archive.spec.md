---
implements:
  - ../.agents/spec/archive/README.md
---

# Archive: the archive function

Returns the archived names of a branch list's merged branches. (approved)

## Use cases

### UC1 — Archive a branch list (the archive command)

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
```

- E1 (approved; from design R1): a merged branch's name is returned as `archive/<name>`.
- E2 (assumed): an unmerged branch is left out.
- E3 (directed, the Council 2026-12-13): the departure from check CMT-1 is accepted: `archive` carries no comment, because its name and its tests say what it returns.
