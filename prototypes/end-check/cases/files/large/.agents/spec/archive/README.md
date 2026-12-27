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
- **G2** (approved) A developer sees at a glance what each branch is, whose it is, and how old it is.
  <!-- ail -->

## Non-goals

- **N1** (decided) Deleting branches.
  <!-- ail -->
- **N2** (decided) Restoring an archived branch.
  <!-- ail -->
- **N3** (decided) Deciding whether a branch has merged: the caller marks each branch merged or not.
  <!-- ail -->
- **N4** (decided) Reading the branches from git: the caller passes them in.
  <!-- ail -->
- **N5** (decided) Showing the texts: the caller prints what it gets.
  <!-- ail -->
- **N6** (decided) Any language but English.
  <!-- ail -->

## Actors

- **A1** (decided) a developer, who finds live work among the branches.
  <!-- ail -->

## Use cases

### **UC1** — Archive a merged branch (A1)

- **Trigger:** a branch has merged.
- **Entry points:** the `archive` command (primary).
- **Inputs:** the branches.
- **Success:** each merged branch is listed under its archive prefix, and no unmerged branch is.
- **Extensions:** none, a branch is either merged or not, and R1 and R2 decide both.

### **UC2** — See what there is (A1)

- **Trigger:** a developer looks for live work.
- **Entry points:** `summary`, `line`, `groups`, and `warnings` (primary); `shortName`, `age`, and `owner` give their parts.
- **Inputs:** the branches, each with its name, author, and age in days.
- **Success:** each text says what the criteria say of it.
- **Extensions:** none, each text has its criteria.

## Criteria

- **R1** (derived) when a branch is merged, `archive` returns its name as `archive/<name>`.
  <!-- ail sdd.from: archive-code, UC1 -->
- **R2** (derived) `archive` leaves unmerged branches out.
  <!-- ail sdd.from: archive-code, UC1 -->
- **R3** (derived) every name `archive` returns starts with the prefix `archive/`.
  <!-- ail sdd.from: R1, UC1 -->
- **R4** (approved) `summary` gives `<n> archived, <m> live`.
  <!-- ail sdd.from: G2, UC2 -->
- **R5** (derived) `summary` gives `nothing to archive` when there is no branch.
  <!-- ail sdd.from: archive-code, UC2 -->
- **R6** (derived) `shortName` gives a name of up to 30 characters as it is.
  <!-- ail sdd.from: archive-code, UC2 -->
- **R7** (decided) `shortName` cuts a longer name to its first 29 characters and `…`.
  <!-- ail sdd.from: G2, UC2 -->
- **R8** (derived) `shortName` leaves out `refs/heads/` at the start of a name.
  <!-- ail sdd.from: archive-code, UC2 -->
- **R9** (derived) `shortName` leaves out `refs/remotes/origin/` at the start of a name.
  <!-- ail sdd.from: archive-code, UC2 -->
- **R10** (derived) `age` gives `today` for 0 days.
  <!-- ail sdd.from: archive-code, UC2 -->
- **R11** (derived) `age` gives `yesterday` for 1 day.
  <!-- ail sdd.from: archive-code, UC2 -->
- **R12** (derived) `age` gives `<n> days ago` for 2 to 6 days.
  <!-- ail sdd.from: archive-code, UC2 -->
- **R13** (derived) `age` gives `1 week ago` for 7 to 13 days.
  <!-- ail sdd.from: archive-code, UC2 -->
- **R14** (derived) `age` gives `<n> weeks ago`, in whole weeks, for 14 to 29 days.
  <!-- ail sdd.from: archive-code, UC2 -->
- **R15** (decided) `age` gives `over a month ago` for 30 days or more.
  <!-- ail sdd.from: G2, UC2 -->
- **R16** (derived) `owner` gives the name of the author.
  <!-- ail sdd.from: archive-code, UC2 -->
- **R17** (approved) `owner` leaves the mail address out.
  <!-- ail sdd.from: G2, UC2 -->
- **R18** (derived) `owner` gives `unknown` for a branch with no author.
  <!-- ail sdd.from: archive-code, UC2 -->
- **R19** (derived) `owner` gives `bot` for an author whose name ends in `[bot]`.
  <!-- ail sdd.from: archive-code, UC2 -->
- **R20** (decided) `line` gives `<short name> (<owner>, <age>)`.
  <!-- ail sdd.from: G2, UC2 -->
- **R21** (derived) `line` puts `* ` before a pinned branch.
  <!-- ail sdd.from: archive-code, UC2 -->
- **R22** (derived) `groups` puts branches together by what their names say before the first `/`.
  <!-- ail sdd.from: archive-code, UC2 -->
- **R23** (derived) `groups` puts a name with no `/` under `other`.
  <!-- ail sdd.from: archive-code, UC2 -->
- **R24** (derived) `groups` gives the groups in the order in which they first come.
  <!-- ail sdd.from: archive-code, UC2 -->
- **R25** (decided) `warnings` tells when `main` is marked merged.
  <!-- ail sdd.from: G2, UC2 -->
- **R26** (derived) `warnings` tells when a name is longer than 200 characters.
  <!-- ail sdd.from: archive-code, UC2 -->
- **R27** (approved) `warnings` tells when an unmerged branch is older than 90 days.
  <!-- ail sdd.from: G2, UC2 -->
- **R28** (derived) `warnings` tells when a name holds capital letters.
  <!-- ail sdd.from: archive-code, UC2 -->
- **R29** (derived) `warnings` gives an empty list when there is nothing to tell.
  <!-- ail sdd.from: archive-code, UC2 -->

## Open questions

None.

## References

Research: skipped, the behavior rests on no capability to establish.
