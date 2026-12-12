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
- **serves:** archive#R1, archive#R2, archive#R3

## Decision graph

```mermaid
flowchart TD
  B([A branch in the list])
  B -->|E1: it is merged| a[Its name is returned under archive/]
  B -->|E2: it is not merged| out[It is left out]
  B -->|E3: the list is 10 million branches| ix[Its names are returned within 1 microsecond]
```

- E1 (approved; from design R1): a merged branch's name is returned as `archive/<name>`.
- E2 (approved; from design R2): a branch that is not merged is left out.
- E3 (approved; from design R3): `archive` returns within 1 microsecond for 10 million branches.
