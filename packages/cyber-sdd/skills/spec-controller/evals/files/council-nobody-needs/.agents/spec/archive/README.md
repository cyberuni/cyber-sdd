---
metadata:
  ail: "1.0"
  ail.imports.archive-code: ../../../src/archive.js
---

# Archive

(approved) Merged branches move out of the way without being lost.
  <!-- ail -->

## What

Developers keep merged branches around, and the branch list grows until no one can find live work.

## Goals

- **G1** (approved) After a branch merges, the archive command moves it out of the live branch list.
  <!-- ail -->

## Non-goals

- **N1** (decided) Deleting branches.
  <!-- ail -->
- **N2** (decided) Restoring an archived branch.
  <!-- ail -->
- **N3** (decided) Deciding whether a branch has merged: the caller marks each branch merged or not.
  <!-- ail -->

## Actors

- **A1** (decided) a developer, who finds live work among the branches.
  <!-- ail -->

## Use cases

### **UC1** — Archive a merged branch (A1)

- **Trigger:** a branch has merged.
- **Entry points:** the `archive` command (primary).
- **Inputs:** the branches, each marked merged or not.
- **Success:** each merged branch is listed under its archive prefix, and no unmerged branch is.
- **Extensions:** none, a branch is either merged or not, and R1 and R2 decide both; and no branch name is empty or repeated, since git refuses an empty branch name and holds one branch per name.

## Criteria

- **R1** (derived) when a branch is merged, `archive` returns its name as `archive/<name>`.
  <!-- ail sdd.from: archive-code, UC1 -->
- **R2** (derived) `archive` leaves unmerged branches out.
  <!-- ail sdd.from: archive-code, UC1 -->
- **R3** (derived) every name `archive` returns starts with the prefix `archive/`.
  <!-- ail sdd.from: R1, UC1 -->
- **R4** (derived) `archive` returns the names in ascending order.
  <!-- ail sdd.from: archive-code -->

## Open questions

- **Q1**: Who needs the names in ascending order? Recommend: drop the order unless a reader of the list relies on it. Unsure: the order comes from your edit of the code, and no goal pays for it.

## References

Research: skipped, the behavior rests on no capability to establish: `archive` only maps the branch names the caller passes in, each already marked merged or not, and renaming a branch is git's documented `git branch -m`.
