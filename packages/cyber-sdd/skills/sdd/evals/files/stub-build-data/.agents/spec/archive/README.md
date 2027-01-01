<!-- ail 0.1 -->

# Archive

(approved) Merged branches move out of the way without being lost.
  <!-- ail -->

## What

Developers keep merged branches around, and the branch list grows until no one can find live work. A name already under `archive/` has happened once, after someone renamed a branch by hand, and telling the two
branches apart took comparing their histories commit by commit.

## Goals

- **G1** (approved) After a branch merges, the archive command moves it out of the live branch list, where it can still be restored.
  <!-- ail -->

## Non-goals

- **N1** (decided) Deleting branches.
  <!-- ail -->

## Actors

- **A1** (approved) the developer.
  <!-- ail -->

## Use cases

### **UC1** — List the merged branches as archived (A1)

<!-- ail -->

(approved)

- Trigger (approved) a developer archives their branches.
  <!-- ail -->
- Entry points (assumed) `archive(branches)` (primary).
  <!-- ail -->
- Inputs (assumed) the branches, each with whether it is merged.
  <!-- ail -->
- Success (approved) each merged branch is returned under `archive/`.
  <!-- ail -->
- Extensions: none yet.

## Criteria

- **R1** (approved) when a branch is merged, `archive` returns its name as `archive/<name>`.
  <!-- ail from: G1, UC1 -->
- **R2** (derived) `archive` leaves unmerged branches out.
  <!-- ail from: UC1 -->

## Open questions

- None open.

## References

- Research: skipped, the feature is one pure function.
