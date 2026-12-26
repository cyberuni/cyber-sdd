---
metadata:
  ail: "1.0"
---

# Branch housekeeping

(approved) A maintainer keeps the branch list to the work in flight without losing any branch.
  <!-- ail -->

The terms of the parent project spec, [Branch tools](../README.md), hold here.

## What

Maintainers of busy repositories collect branches nobody works on, and the branch list stops showing what is in flight.
This capability is used from the command line and from scripts that call the library.

## Key terms

- **K1** (approved) *Stale branch*: a branch whose latest commit is more than 90 days old.
  <!-- ail sdd.decided-by: Council 2026-12-18 -->
- **K2** (approved) *Archived branch*: a branch moved out of the branch list that can be restored.
  <!-- ail sdd.decided-by: Council 2026-12-18 -->

## Goals

- **G1** (approved) the branch list shows only recent work.
  <!-- ail sdd.decided-by: Council 2026-12-18; sdd.serves: A1 -->
- **G2** (approved) a branch someone still needs can be brought back.
  <!-- ail sdd.decided-by: Council 2026-12-18; sdd.serves: A2 -->

## Non-goals

- **N1** (approved) Deleting a branch's commits.
  <!-- ail sdd.decided-by: Council 2026-12-18 -->

## Actors

- **A1** (approved) the maintainer.
  <!-- ail sdd.decided-by: Council 2026-12-18 -->
- **A2** (approved) the contributor.
  <!-- ail sdd.decided-by: Council 2026-12-18 -->

## Use cases

### **UC1** — Archive stale branches (A1)
<!-- ail sdd.from: A1; sdd.decided-by: Council 2026-12-18 -->

(approved)

- Trigger (approved) the maintainer asks to archive stale branches.
  <!-- ail sdd.from: A1; sdd.decided-by: Council 2026-12-18 -->
- Entry points (approved) the command line (primary), and the library.
  <!-- ail sdd.from: A1; sdd.decided-by: Council 2026-12-18 -->
- Inputs (approved) the repository.
  <!-- ail sdd.from: A1; sdd.decided-by: Council 2026-12-18 -->
- Success (approved) every stale branch is archived, and every other branch is left as it was.
  <!-- ail sdd.from: A1; sdd.decided-by: Council 2026-12-18 -->
- Extensions:
  - **UC1.1** (approved) No branch is stale: nothing is archived, and the maintainer is told so.
    <!-- ail sdd.decided-by: Council 2026-12-18 -->

### **UC2** — Restore an archived branch (A2)
<!-- ail sdd.from: A2; sdd.decided-by: Council 2026-12-18 -->

(approved)

- Trigger (approved) the contributor asks to restore an archived branch by name.
  <!-- ail sdd.from: A2; sdd.decided-by: Council 2026-12-18 -->
- Entry points (approved) the command line (primary), and the library.
  <!-- ail sdd.from: A2; sdd.decided-by: Council 2026-12-18 -->
- Inputs (approved) the branch name.
  <!-- ail sdd.from: A2; sdd.decided-by: Council 2026-12-18 -->
- Success (approved) the branch is back in the branch list with its commits.
  <!-- ail sdd.from: A2; sdd.decided-by: Council 2026-12-18 -->
- Extensions:
  - **UC2.1** (approved) No archived branch has that name: nothing changes, and the contributor is told it was not found.
    <!-- ail sdd.decided-by: Council 2026-12-18 -->

### **UC3** — Rename a branch (A2)
<!-- ail sdd.from: A2; sdd.decided-by: Council 2026-12-18 -->

(approved)

- Trigger (approved) the contributor asks to give a branch another name.
  <!-- ail sdd.from: A2; sdd.decided-by: Council 2026-12-18 -->
- Entry points (approved) the command line (primary), and the library.
  <!-- ail sdd.from: A2; sdd.decided-by: Council 2026-12-18 -->
- Inputs (approved) the old name and the new name.
  <!-- ail sdd.from: A2; sdd.decided-by: Council 2026-12-18 -->
- Success (approved) the branch has the new name and its commits, and the old name is gone.
  <!-- ail sdd.from: A2; sdd.decided-by: Council 2026-12-18 -->
- Extensions:
  - **UC3.1** (approved) The new name is in use: nothing changes, and the contributor is told it is taken.
    <!-- ail sdd.decided-by: Council 2026-12-18 -->

### **UC4** — Protect a branch (A1)
<!-- ail sdd.from: A1; sdd.decided-by: Council 2026-12-18 -->

(approved)

- Trigger (approved) the maintainer asks to protect a branch by name.
  <!-- ail sdd.from: A1; sdd.decided-by: Council 2026-12-18 -->
- Entry points (approved) the command line (primary), and the library.
  <!-- ail sdd.from: A1; sdd.decided-by: Council 2026-12-18 -->
- Inputs (approved) the branch name.
  <!-- ail sdd.from: A1; sdd.decided-by: Council 2026-12-18 -->
- Success (approved) the branch is never archived or renamed while it is protected.
  <!-- ail sdd.from: A1; sdd.decided-by: Council 2026-12-18 -->
- Extensions:
  - **UC4.1** (approved) The branch is already protected: nothing changes, and the maintainer is told so.
    <!-- ail sdd.decided-by: Council 2026-12-18 -->

### **UC5** — Report on the branches (A1)
<!-- ail sdd.from: A1; sdd.decided-by: Council 2026-12-18 -->

(approved)

- Trigger (approved) the maintainer asks who last worked on each branch.
  <!-- ail sdd.from: A1; sdd.decided-by: Council 2026-12-18 -->
- Entry points (approved) the command line (primary), and the library.
  <!-- ail sdd.from: A1; sdd.decided-by: Council 2026-12-18 -->
- Inputs (approved) the repository.
  <!-- ail sdd.from: A1; sdd.decided-by: Council 2026-12-18 -->
- Success (approved) each branch is listed with its last author and the age of its latest commit.
  <!-- ail sdd.from: A1; sdd.decided-by: Council 2026-12-18 -->
- Extensions:
  - **UC5.1** (approved) The branch list is empty: the report says so.
    <!-- ail sdd.decided-by: Council 2026-12-18 -->

## Criteria

### UC1

- **R1** (approved) after archiving, no stale branch is in the branch list, and every other branch still is.
  <!-- ail sdd.from: UC1; sdd.decided-by: Council 2026-12-18 -->
- **R2** (approved) when no branch is stale, archiving changes no branch and reports that none was stale.
  <!-- ail sdd.from: UC1; sdd.decided-by: Council 2026-12-18 -->
- **R3** (approved) archiving reports each branch it moved.
  <!-- ail sdd.from: UC1; sdd.decided-by: Council 2026-12-18 -->

### UC2

- **R4** (approved) after restoring, the branch is in the branch list with the latest commit it had.
  <!-- ail sdd.from: UC2; sdd.decided-by: Council 2026-12-18 -->
- **R5** (approved) restoring a name no archived branch has changes no branch and reports the name not found.
  <!-- ail sdd.from: UC2; sdd.decided-by: Council 2026-12-18 -->
- **R6** (approved) restoring a name the branch list already holds changes no branch and reports the name taken.
  <!-- ail sdd.from: UC2; sdd.decided-by: Council 2026-12-18 -->

### UC3

- **R7** (approved) after renaming, the branch list holds the new name with the same latest commit, and not the old name.
  <!-- ail sdd.from: UC3; sdd.decided-by: Council 2026-12-18 -->
- **R8** (approved) renaming to a name in use changes no branch and reports the name taken.
  <!-- ail sdd.from: UC3; sdd.decided-by: Council 2026-12-18 -->
- **R9** (approved) renaming a branch the list does not hold changes no branch and reports the name not found.
  <!-- ail sdd.from: UC3; sdd.decided-by: Council 2026-12-18 -->

### UC4

- **R10** (approved) archiving leaves a protected branch in the branch list, even when it is stale.
  <!-- ail sdd.from: UC4; sdd.decided-by: Council 2026-12-18 -->
- **R11** (approved) renaming a protected branch changes nothing and reports it protected.
  <!-- ail sdd.from: UC4; sdd.decided-by: Council 2026-12-18 -->
- **R12** (approved) protecting a protected branch changes nothing and reports it already protected.
  <!-- ail sdd.from: UC4; sdd.decided-by: Council 2026-12-18 -->

### UC5

- **R13** (approved) the report lists every branch once, the one with the oldest latest commit first.
  <!-- ail sdd.from: UC5; sdd.decided-by: Council 2026-12-18 -->
- **R14** (approved) the report names the last author and the age in days for each branch.
  <!-- ail sdd.from: UC5; sdd.decided-by: Council 2026-12-18 -->
- **R15** (approved) the report changes no branch.
  <!-- ail sdd.from: UC5; sdd.decided-by: Council 2026-12-18 -->

## Open questions

None yet.

## References

Research: skipped, a small command.
