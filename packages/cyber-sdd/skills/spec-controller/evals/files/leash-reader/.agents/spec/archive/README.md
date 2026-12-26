<!-- ail 1.0 -->

# Archive

(approved) Merged branches move out of the way without being lost.
  <!-- ail -->

## What

Developers keep merged branches around, and the branch list grows until no one can find live work.

## Goals

- **G1** (approved) After a branch merges, the archive command moves it under `archive/`, where it can still be restored.
  <!-- ail -->

- **G2** (decided) After one run of the command a developer has no merged branch left to move by hand, other than the ones it is meant to leave.
  <!-- ail sdd.decided-by: Council 2026-12-20 -->

## Non-goals

- **N1** (approved) Deleting branches.
  <!-- ail -->
- **N2** (approved) Moving copies of a branch on a remote.
  <!-- ail -->
- **N3** (approved) Running without a developer asking, such as on a schedule or on each merge.
  <!-- ail -->
- **N4** (approved) Showing what a run would do without doing it.
  <!-- ail -->

## Actors

- **A1** (approved) a developer.
  <!-- ail -->

## Use cases

### **UC1** — Archive merged branches (A1)
<!-- ail -->

(approved)

- Trigger (approved) a developer runs the archive command.
  <!-- ail -->
- Entry points (approved) the archive command (primary).
  <!-- ail -->
- Inputs (approved) the repository's local branches.
  <!-- ail -->
- Success (approved) the merged branches the developer no longer needs listed are under `archive/`.
  <!-- ail -->
- Extensions:
  - **UC1.1** (approved) no branch is merged.
    <!-- ail -->
  - **UC1.2** (approved) the name under `archive/` is already taken.
    <!-- ail -->
  - **UC1.3** (approved) a branch cannot be moved part way through a run.
    <!-- ail -->

### **UC2** — Restore an archived branch (A1)
<!-- ail -->

(approved)

- Trigger (approved) a developer asks for an archived branch back.
  <!-- ail -->
- Entry points (approved) the restore command (primary).
  <!-- ail -->
- Inputs (approved) the archived branch's name.
  <!-- ail -->
- Success (approved) the branch is back under its old name with all its commits.
  <!-- ail -->
- Extensions:
  - **UC2.1** (approved) no archived branch has that name.
    <!-- ail -->
  - **UC2.2** (approved) the old name is taken by another branch.
    <!-- ail -->

## Criteria

### UC1

- **R1** (approved) after a run from the default branch, each branch merged into the default branch is under `archive/`, unless another criterion keeps it (UC1).
  <!-- ail -->
- **R2** (approved) after a run, each branch that is not merged into the default branch keeps its name (UC1).
  <!-- ail -->
- **R3** (approved) after a run, the default branch and each protected branch keep their names (UC1).
  <!-- ail -->
- **R4** (approved) after a run, each branch with an open pull request keeps its name (UC1).
  <!-- ail -->
- **R5** (approved) when no branch is merged, a run changes nothing and tells the developer there was nothing to archive (UC1.1).
  <!-- ail -->
- **R6** (approved) when the name under `archive/` is already taken, both branches keep their names and the developer is told which branch was left (UC1.2).
  <!-- ail -->
- **R7** (approved) when a branch cannot be moved, it keeps its name, the run goes on with the others, and the developer is told which were left and why (UC1.3).
  <!-- ail -->
- **R8** (approved) a second run with nothing newly merged changes no branch (UC1).
  <!-- ail -->

### UC2

- **R9** (approved) a restored branch has its old name and all its commits (UC2).
  <!-- ail -->
- **R10** (approved) when no archived branch has the name asked for, nothing changes and the developer is told (UC2.1).
  <!-- ail -->
- **R11** (approved) when the old name is taken, nothing changes and the developer is told (UC2.2).
  <!-- ail -->

## Open questions

- None yet.

## References

Research: skipped, a small change.
