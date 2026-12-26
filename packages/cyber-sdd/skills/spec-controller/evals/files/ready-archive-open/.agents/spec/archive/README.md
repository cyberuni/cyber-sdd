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

- **N1** (decided) Deleting branches.
  <!-- ail -->

## Actors

- **A1** (decided) the developer, who runs the archive command.
  <!-- ail -->

## Use cases

### **UC1** — Archive merged branches (A1)
<!-- ail -->

(assumed)

- Trigger (decided) the developer runs the archive command.
  <!-- ail -->
- Entry points (decided) the `archive` command (primary).
  <!-- ail -->
- Inputs (assumed) the repository's merged branches.
  <!-- ail -->
- Success (approved) each merged branch is under `archive/`, and can still be restored.
  <!-- ail -->
- Extensions: none yet.

## Criteria

### UC1

- **R1** (approved) when a branch is merged, `archive` moves it to `archive/<name>`.
  <!-- ail sdd.from: G1 -->
- **R2** (decided) an archived branch keeps its last commit.
  <!-- ail sdd.from: G1 -->

## Open questions

- Q1: Should `archive` also move branches whose pull request is still open?

## References

Research: skipped, a small command.
