---
metadata:
  ail: "0.1"
  ail.imports.sdd508: https://github.com/cyberuni/cyber-sdd/issues/508
---

# Init SDD

(assumed) A new spec goes where the Council agreed, and is found from the folders of its repository.
  <!-- ail -->

> The `/init-sdd` skill is a placeholder; what is specified here runs in the `sdd` skill and the SDD commands.

The terms of [SDD](../README.md) hold here.

## What

In a monorepo a spec may belong to one package rather than the repository root, and work may start in any folder of the repository. SDD works out the project from the request or the current folder, shows the folder a new spec goes in, and writes nothing until the Council agrees. It finds an existing spec by where it is.

## Goals

- **G1** (decided) A project or feature spec is created only in a folder the Council was shown and agreed to, in the project its request or current folder gives, with no setting of SDD's own.
  <!-- ail sdd.decided-by: Council 2027-01-01, Council 2027-01-01 {D1, D5} -->
- **G2** (decided) Work started in any folder of a repository reaches its project spec without the folder being named.
  <!-- ail sdd.decided-by: Council 2027-01-01 -->

## Non-goals

- **N1** (decided) Recording where the project spec is kept in a settings file or key of SDD's own.
  <!-- ail sdd.decided-by: Council 2027-01-01 -->

## Actors

- **A1** (derived) The Council, who confirms where a new project or feature spec goes.
  <!-- ail from: sdd508 -->
- **A2** (derived) Anyone, a person or an agent, who works on a repository's specs from one of its folders.
  <!-- ail from: sdd508 -->

## Use cases

### **UC1** — Choose where a new spec goes (A1)

<!-- ail from: sdd508 -->

(derived)

- Trigger (derived) a project or feature spec is about to be created
  <!-- ail from: sdd508 -->
- Entry points (derived) the sdd skill
  <!-- ail from: sdd508 -->
- Inputs (derived) the request, the current folder, the workspace packages, the projects with specs, and the Council's answer
  <!-- ail from: sdd508 -->
- Success (derived) the spec is created in the folder the Council confirmed, or nothing is written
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

- **R5** (decided) When no folder at, above, or below the current folder is a project, one that holds a `.agents/spec/` folder, the rest of the same git repository is searched, and the one project found is used.
  <!-- ail sdd.decided-by: Council 2027-01-01, Council 2027-01-01 D1; sdd.serves: G2, UC2 -->
- **R19** (decided) When a project or feature spec is to be created, its project is the workspace package or the project with specs that the request names, and when it names none, the project the current folder is in.
  <!-- ail sdd.decided-by: Council 2027-01-01; sdd.serves: G1, UC1 -->
- **R20** (decided) Before a project or feature spec is created, the Council is shown the folder it goes in, and nothing is written until it says yes.
  <!-- ail sdd.decided-by: Council 2027-01-01; sdd.serves: G1, UC1 -->
- **R21** (decided) When the project cannot be told, the Council is asked which project, and none is guessed.
  <!-- ail sdd.decided-by: Council 2027-01-01; sdd.serves: G1, UC1 -->
- **R22** (decided) The location of a new spec is never in another worktree or clone than the current checkout.
  <!-- ail sdd.decided-by: Council 2027-01-01; sdd.serves: G1, UC1 -->

## Open questions

None yet.

## References

- [cyber-sdd#508](https://github.com/cyberuni/cyber-sdd/issues/508)
- Research: skipped, the design is the Council's and reads the workspace settings that pnpm and npm already define.
