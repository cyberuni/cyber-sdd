---
implements:
  - ../../.agents/spec/spec-integrity/README.md
tests:
  - root.test.ts
metadata:
  ail: "1.0"
---

# Root: the project a command works on when none is named

The functional spec of the default project of the `rules.mjs` commands that read or change the spec set (spec-integrity R385, R327, R342), with its code in `src/spec/root.ts` and its criteria in its vitest tests. A command run with no folder works on the package that holds the `.agents/spec/` folder, the project of R385, and never on the working directory as such, which from a repository root reached the checkouts under `.claude/worktrees/` (F98).

- A1 (induced) the `rules.mjs` commands of the `spec-controller` skill's script, which work on one project (spec-integrity R342).
  <!-- ail id: A1; sdd.from: src/spec/root.ts, ../../.agents/spec/spec-integrity/README.md#R385 -->

## Use cases

### UC1 — Find the default project (A1)

- **Trigger:** a command is run with no project folder named.
- **Entry node:** `D` in the flowchart.
- **Entry points:** `defaultRoot(cwd)` in `src/spec/root.ts` (primary).
- **Inputs:** the working directory.
- **Success:** the project folder, or a refusal that names the candidates or says there is none.
- **serves:** ../../.agents/spec/spec-integrity/README.md#R385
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
```

- E1 (induced) when the working directory is inside a project, the default project is the nearest folder above it, or it, that holds the `.agents/spec/` folder, so a command run from a package or a folder of it works on that package (spec-integrity R385).
  <!-- ail id: E1; sdd.from: ../../.agents/spec/spec-integrity/README.md#R385 -->
- E2 (induced) when no folder at or above the working directory holds `.agents/spec/` and exactly one folder below it does, that folder is the default project, found without entering another checkout of the repository (E6).
  <!-- ail id: E2; sdd.from: ../../.agents/spec/spec-integrity/README.md#R385 -->
- E3 (induced) when several folders below the working directory hold `.agents/spec/`, the default is refused, each candidate is named, and the caller names one.
  <!-- ail id: E3; sdd.from: ../../.agents/spec/spec-integrity/README.md#R385 -->
- E4 (induced) when no folder at, above, or below the working directory holds `.agents/spec/`, the default is refused and says that no project is there.
  <!-- ail id: E4; sdd.from: ../../.agents/spec/spec-integrity/README.md#R385 -->
- E5 (induced) `rules.mjs check-spec` with no folder reads the default project, not the working directory: run from a repository root it checks the package that holds `.agents/spec/` and none of the checkouts under `.claude/worktrees/`, and the same for `create` and `read`.
  <!-- ail id: E5; sdd.from: ../../.agents/spec/spec-integrity/README.md#R327, ../../.agents/spec/spec-integrity/README.md#R342 -->
- E6 (induced) the folders of other checkouts, `.claude/worktrees/` and any folder that holds a `.git` file, a linked git worktree, are never entered when the default is found and never read as spec files of a project.
  <!-- ail id: E6; sdd.from: ../../.agents/spec/spec-integrity/README.md#R385, ../../.agents/spec/spec-integrity/README.md#R327 -->
