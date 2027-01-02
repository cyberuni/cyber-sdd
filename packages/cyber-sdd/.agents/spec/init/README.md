---
metadata:
  ail: "0.1"
  ail.imports.sdd508: https://github.com/cyberuni/cyber-sdd/issues/508
---

# Init SDD

(assumed) A repository is ready to use SDD.
  <!-- ail -->

> The `/init-sdd` skill is a placeholder; what is specified here runs in the `sdd` skill and the SDD commands.

The terms of [SDD](../README.md) hold here.

## What

In a monorepo the project spec may belong to one package rather than the repository root, and work may start in any folder of the repository. SDD follows the repository's workspace settings to choose where the spec goes, and finds it again by where it is.

## Goals

- **G1** (decided) The project spec sits where the Council chose, offered the places the repository's own workspace layout gives, with no setting of SDD's own.
  <!-- ail sdd.decided-by: Council 2027-01-01, Council 2027-01-01 D1 -->
- **G2** (decided) Work started in any folder of a repository reaches its project spec without the folder being named.
  <!-- ail sdd.decided-by: Council 2027-01-01 -->

## Non-goals

- **N1** (decided) Recording where the project spec is kept in a settings file or key of SDD's own.
  <!-- ail sdd.decided-by: Council 2027-01-01 -->

## Actors

- **A1** (derived) The Council, who chooses where a new project spec goes.
  <!-- ail from: sdd508 -->
- **A2** (derived) Anyone, a person or an agent, who works on a repository's specs from one of its folders.
  <!-- ail from: sdd508 -->

## Use cases

### **UC1** — Choose where a new project spec goes (A1)

<!-- ail from: sdd508 -->

(derived)

- Trigger (derived) a project spec is about to be created
  <!-- ail from: sdd508 -->
- Entry points (derived) the sdd skill
  <!-- ail from: sdd508 -->
- Inputs (derived) the repository's workspace settings and the Council's answer
  <!-- ail from: sdd508 -->
- Success (derived) the spec is created in the folder the Council chose or named, or, with no workspace packages and none named, where it goes without asking
  <!-- ail from: sdd508 -->
- Extensions (derived) none, every case has a criterion
  <!-- ail from: sdd508 -->

### **UC2** — Find the project spec from a folder of the repository (A2)

<!-- ail from: sdd508 -->

(derived)

- Trigger (derived) work starts with no project named
  <!-- ail from: sdd508 -->
- Entry points (derived) the SDD commands
  <!-- ail from: sdd508 -->
- Inputs (derived) the current folder and the repository's specs
  <!-- ail from: sdd508 -->
- Success (derived) the project the work is on is used, or the ones to pick from are listed
  <!-- ail from: sdd508 -->
- Extensions (derived) none, every case has a criterion
  <!-- ail from: sdd508 -->

## Criteria

- **R1** (decided) Before a project spec is created in a repository whose workspace settings match at least one package, the Council is asked where it goes, once for each spec created, offered the repository root and each of those packages, and nothing is written before it answers, unless its request already named the folder.
  <!-- ail sdd.decided-by: Council 2027-01-01, Council 2027-01-01 {D1, D2, D4}; sdd.serves: G1, UC1; sdd.why: Council 2027-01-01 answered "yes" to "May `sdd-508` pod remove \"another folder\" choice, get fresh review whole spec, record actual result, and run SDD's gate if it passes?", relayed by d766b4. D4 marks the removal of that choice from the question, and a folder the Council names unasked is still used. -->
- **R2** (decided) The project spec is created in the folder the Council chose.
  <!-- ail sdd.decided-by: Council 2027-01-01; sdd.serves: G1, UC1 -->
- **R3** (decided) The workspace packages are read from the repository's pnpm workspace settings, or from the workspaces its root package.json names.
  <!-- ail sdd.decided-by: Council 2027-01-01; sdd.serves: G1, UC1 -->
- **R4** (decided) In a repository whose workspace settings match no package, the Council is not asked to choose a place for its first project spec, and that spec goes in the folder it named, else in the nearest package at or above the current folder, else in the repository root.
  <!-- ail sdd.decided-by: Council 2027-01-01, Council 2027-01-01 {D1, D2, D3}; sdd.serves: G1, UC1 -->
- **R5** (decided) When no folder at, above, or below the current folder is a project, one that holds a `.agents/spec/` folder, the rest of the same git repository is searched, and the one project found is used.
  <!-- ail sdd.decided-by: Council 2027-01-01, Council 2027-01-01 D1; sdd.serves: G2, UC2 -->
- **R6** (decided) When several projects are found and the current folder is inside none of them, they are listed for the caller to name one, and nothing is written.
  <!-- ail sdd.decided-by: Council 2027-01-01; sdd.serves: G2, UC2 -->
- **R7** (derived) A current folder inside a project works on the nearest one at or above it, even when others lie below, and one inside none but above exactly one project works on that one, before any other part of the repository is searched.
  <!-- ail from: sdd508; sdd.serves: G2, UC2 -->
- **R8** (derived) The search never leaves the current folder's git repository, and never enters another checkout inside it: a linked worktree, a submodule, or a nested clone.
  <!-- ail from: sdd508; sdd.serves: G2, UC2 -->
- **R10** (derived) When the workspace settings that are followed cannot be read and the Council named no folder, no place is offered, no spec is created, and the file is named.
  <!-- ail from: sdd508; sdd.serves: G1, UC1 -->
- **R11** (derived) When the pnpm workspace file lists any package pattern, or cannot be read, it is the one followed, even when its patterns match no package; otherwise the workspaces of the root package.json are.
  <!-- ail from: sdd508; sdd.serves: G1, UC1 -->
- **R12** (derived) A folder the Council names unasked for the project spec is used, and it is not asked where.
  <!-- ail from: sdd508; sdd.serves: G1, UC1; sdd.why: The Council's yes removes the choice of another folder from the question, and a folder it names unasked is still used. -->
- **R13** (derived) When the repository, or outside one any folder that R16 searches, already holds a project spec, another is created only when the Council asks for one, in the folder it names, and it is asked for one when it names none.
  <!-- ail from: sdd508; sdd.serves: G1, UC1 -->
- **R14** (derived) When no project is found anywhere searched, the caller is told so, and nothing is created unasked.
  <!-- ail from: sdd508; sdd.serves: G2, UC2 -->
- **R15** (derived) Installed dependencies in node_modules are never searched, and in a git repository neither is any folder that git ignores, such as build output.
  <!-- ail from: sdd508; sdd.serves: G2, UC2 -->
- **R16** (derived) Outside any git repository, only the folders at, above, and below the current one are searched, a repository below it included and a linked worktree not.
  <!-- ail from: sdd508; sdd.serves: G2, UC2 -->
- **R17** (derived) Outside any git repository, the Council is not asked to choose a place for a first project spec, and that spec goes in the folder it named, else in the nearest package at or above the current folder, else in the current folder.
  <!-- ail from: sdd508; sdd.serves: G1, UC1 -->
- **R18** (derived) When the folder the Council names does not exist or is outside the repository, the Council is told so and asked again, and nothing is written.
  <!-- ail from: sdd508; sdd.serves: G1, UC1 -->

## Open questions

None yet.

## References

- [cyber-sdd#508](https://github.com/cyberuni/cyber-sdd/issues/508)
- Research: skipped, the design is the Council's and reads the workspace settings that pnpm and npm already define.
