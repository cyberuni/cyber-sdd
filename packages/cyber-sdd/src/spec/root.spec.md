---
tests:
  - root.test.ts
  - monorepo.test.ts
metadata:
  ail: "0.1"
  ail.implements.spec-integrity: ../../.agents/spec/spec-integrity/README.md
  ail.implements.init: ../../.agents/spec/init/README.md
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
  D -->|E11: no project at, above, or below| o7[The one of the rest of the repository]
  D -->|E12: a project outside the repository| o8[Never read]
  D -->|E13: an ignored folder or node_modules| o9[Never searched]
  D -->|E14: outside any git repository| o10[At, above, and below only]
  D -->|E15: rules.mjs project| o11[The project and the places for a new one]
  D -->|E16: a named folder missing or outside| o12[Refused]
  D -->|E17: unreadable workspace settings| o13[No place offered, the file named]
  D -->|E18: a nested clone inside the repository| o14[Never entered]
```

- **E1** (derived) when the working directory is inside a project, the default project is the nearest folder above it, or it, that holds the `.agents/spec/` folder, looked for no higher than the git repository the working directory is in, so a command run from a package or a folder of it works on that package (spec-integrity R385; init R7, R8).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R385 -->
- **E2** (derived) when no folder at or above the working directory holds `.agents/spec/` and exactly one folder below it does, that folder is the default project, found without entering another checkout of the repository (E6).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R385 -->
- **E3** (derived) when several folders below the working directory hold `.agents/spec/`, the default is refused, each candidate is named, and the caller names one.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R385 -->
- **E4** (derived) when neither the folders at and above the working directory, those below it, nor the rest of its git repository holds `.agents/spec/`, the default is refused and says that no project is there (init R14).
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#R385 -->
- **E5** (derived) `rules.mjs check-spec` with no folder reads the default project, not the working directory: run from a repository root it checks the package that holds `.agents/spec/` and none of the checkouts under `.claude/worktrees/`, and the same for `create` and `read`.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R327, R342} -->
- **E6** (derived) the folders of other checkouts, `.claude/worktrees/` and any folder that holds a `.git` file, a linked git worktree, are never entered when the default is found and never read as spec files of a project.
  <!-- ail sdd.from: ../../.agents/spec/spec-integrity/README.md#{R385, R327} -->
- **E11** (derived) when no folder at, above, or below the working directory holds `.agents/spec/`, the rest of its git repository is searched: the one folder found is the default project, and several are refused, each named (init R5, R6).
  <!-- ail from: init -->
- **E12** (derived) the search for the default never leaves the git repository the working directory is in (init R8).
  <!-- ail from: init -->
- **E13** (derived) inside a git repository, a folder git ignores is never searched, and `node_modules` is never searched anywhere (init R15).
  <!-- ail from: init -->
- **E14** (derived) outside any git repository, only the folders at, above, and below the working directory are searched (init R16).
  <!-- ail from: init -->
- **E15** (derived) `rules.mjs project` prints the project found or the ones to pick from, and the places a new project spec may go: the repository root and each workspace package, or none when no package matches (init R1, R4).
  <!-- ail from: init -->
- **E16** (derived) `rules.mjs create-spec project` for a root project spec refuses a `--root` that is no folder, or is outside the git repository the command is run in, and writes nothing (init R18).
  <!-- ail from: init -->
- **E17** (derived) workspace settings that cannot be read leave `rules.mjs project` offering no place and naming the file (init R10).
  <!-- ail from: init -->
- **E18** (derived) inside a git repository, the search for the default enters no nested clone, a folder that holds a `.git` folder (init R8).
  <!-- ail from: init -->
