---
tests:
  - workspace.test.ts
metadata:
  ail: "0.1"
  ail.implements.init: ../../.agents/spec/init/README.md
---

# Workspace: the packages a new project spec is offered

## Use cases

None yet.

## Decision graph

```mermaid
flowchart TD
  R([Read the workspace packages])
  R -->|E1: a pnpm workspace file| o1[The packages its patterns match]
  R -->|E2: workspaces in package.json| o2[The packages its patterns match]
  R -->|E3: both settings| o3[pnpm when it lists a pattern]
  R -->|E4: globs and exclusions| o4[Matched as written]
  R -->|E5: dependencies and checkouts| o5[Never a package]
  R -->|E6: an unreadable file| o6[Named, nothing listed]
```

- **E1** (derived) the packages are the folders below the repository root that hold a `package.json` and match a pattern of `pnpm-workspace.yaml` (init R3).
  <!-- ail from: init -->
- **E2** (derived) with no such file, they match the `workspaces` of the root `package.json`, a list or an object with `packages` (init R3).
  <!-- ail from: init -->
- **E3** (derived) a pnpm workspace file that lists any pattern is the one followed, even when it matches no package; one that lists none leaves `package.json` to be followed (init R11).
  <!-- ail from: init -->
- **E4** (derived) a pattern may use `*`, `**`, `?`, and `{a,b}`, and one that begins `!` takes the folders it matches out (init R3).
  <!-- ail from: init -->
- **E5** (derived) `node_modules`, `.claude/worktrees/`, and another checkout inside the repository hold no package (init R8, R15).
  <!-- ail from: init -->
- **E6** (derived) a settings file that cannot be read is named, and no package is listed (init R10).
  <!-- ail from: init -->
