<!-- ail 1.0 -->

# Archive

(approved) Merged branches move out of the way without being lost.
  <!-- ail -->

## What

Developers keep merged branches around, and the branch list grows until no one can find live work.

## Goals

- **G1** (approved) After a branch merges, the archive command moves it under `archive/`, where it can still be restored.
  <!-- ail -->

## Non-goals

- **N1** (approved) Deleting branches.
  <!-- ail -->

## Actors

- **A1** (approved) a developer.
  <!-- ail -->

## Use cases

### **UC1** (approved) — Archive merged branches (A1)
<!-- ail -->

- Trigger (approved) a developer runs the archive command.
  <!-- ail -->
- Entry points (approved) the archive command (primary).
  <!-- ail -->
- Inputs (approved) the repository's branches.
  <!-- ail -->
- Success (approved) each merged branch is under `archive/`.
  <!-- ail -->
- Extensions: none, every run reaches the goal.

## Criteria

### UC1

- **R1** (approved) after a run, each merged branch is under `archive/` (UC1).
  <!-- ail -->
- **R2** (approved) after a run, each branch that is not merged keeps its name (UC1).
  <!-- ail -->

## Open questions

- None yet.

## References

Research: skipped, a small change.
