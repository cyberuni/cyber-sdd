---
tests:
  - root.test.ts
  - declared-root.test.ts
metadata:
  ail: "0.1"
  ail.implements.spec-integrity: ../../.agents/spec/spec-integrity/README.md
  ail.implements.config-design: ../../.agents/spec/config/README.md
  ail.imports.root: ./root.ts
---

# Root: the project a command works on when none is named

The code spec of the default project of the `rules.mjs` commands that read or change the spec set (spec-integrity R385, R327, R342), with its code in `src/spec/root.ts` and its criteria in its vitest tests. A command run with no folder works on the package that holds the `.agents/spec/` folder, the project of R385, and never on the working directory as such, which from a repository root reached the checkouts under `.claude/worktrees/` (F98).

- **A1** (derived) the `rules.mjs` commands of the `spec-controller` skill's script, which work on one project (spec-integrity R342).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R385, root -->

## Use cases

### **UC1** — Find the default project (A1)

<!-- ail sdd.from: root; sdd.serves: spec-integrity#R385 -->

(derived)

- **Trigger:** a command is run with no project folder named.
- **Entry node:** `D` in the flowchart.
- **Entry points:** `defaultRoot(cwd)` in `src/spec/root.ts` (primary).
- **Inputs:** the working directory.
- **Success:** the project folder, or a refusal that names the candidates or says there is none.
- **Extensions:** none, every input has an outcome.

## Decision graph

```mermaid
flowchart TD
  D([Find the default project])
  D -->|E1: a folder at or below a project| o1[The nearest folder above it that holds .agents/spec/]
  D -->|E2: a folder above exactly one project| o2[That project]
  D -->|E3: a folder above several projects| o3[Refused, the candidates named]
  D -->|E4: a folder with no project| o4[Refused, saying so]
  D -->|E5: rules.mjs check-spec with no folder| o5[The check of the default project]
  D -->|E6: another checkout of the repository| o6[Never read]
  D -->|E7: a repository that declares a project folder| o7[The declared folder]
  D -->|E8: inside a folder below the root that holds its own spec| o8[That folder]
  D -->|E9: the declaration cannot be used| o9[Refused, the file and why named]
  D -->|E10: the root holds a spec and declares another folder| o10[Refused, both folders named]
```

- **E1** (derived) when the repository declares no project folder and the working directory is inside a project, the default project is the nearest folder above it, or it, that holds the `.agents/spec/` folder, so a command run from a package or a folder of it works on that package (spec-integrity R385).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R385 -->
- **E2** (derived) when no folder at or above the working directory holds `.agents/spec/` and exactly one folder below it does, that folder is the default project, found without entering another checkout of the repository (E6).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R385 -->
- **E3** (derived) when several folders below the working directory hold `.agents/spec/`, the default is refused, each candidate is named, and the caller names one.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R385 -->
- **E4** (derived) when no folder at, above, or below the working directory holds `.agents/spec/`, the default is refused and says that no project is there.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R385 -->
- **E5** (derived) `rules.mjs check-spec` with no folder reads the default project, not the working directory: run from a repository root it checks the package that holds `.agents/spec/` and none of the checkouts under `.claude/worktrees/`, and the same for `create` and `read`.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R327, R342} -->
- **E6** (derived) the folders of other checkouts, `.claude/worktrees/` and any folder that holds a `.git` file, a linked git worktree, are never entered when the default is found and never read as spec files of a project.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R385, R327} -->
- **E7** (derived) when the repository that holds the working directory declares a project folder in `.agents/cyber-sdd/project.json` at its root, as `root`, a path from that root, that folder is the default project, also before it holds `.agents/spec/` (config R1).
  <!-- ail from: config-design -->
- **E8** (derived) a folder below the repository root that holds `.agents/spec/` stays the project of a working directory inside it, whatever the repository declares (config R2).
  <!-- ail from: config-design -->
- **E9** (derived) a declaration that is not JSON, names no `root`, or names a path that is absolute, leaves the repository, links outside it, or is no folder, refuses the default, names the file and why, and nothing else is used in its place (config R4).
  <!-- ail from: config-design -->
- **E10** (derived) when the repository root holds `.agents/spec/` and declares another folder, the default is refused and both folders are named (config R5).
  <!-- ail from: config-design -->
