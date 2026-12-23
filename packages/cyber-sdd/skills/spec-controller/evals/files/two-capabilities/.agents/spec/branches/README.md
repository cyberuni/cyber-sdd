<!-- ail 1.0 -->

# Branch housekeeping

A maintainer keeps the branch list to the work in flight without losing any branch.

## What

Maintainers of busy repositories collect branches nobody works on. This capability moves the stale ones out of the
list and brings one back on request. It is used from the command line and from scripts that call the library.

## Key terms

- K1 (approved) **Stale branch**: a branch whose latest commit is more than 90 days old.
  <!-- ail id: K1 -->
- K2 (approved) **Archived branch**: a branch moved out of the branch list that can be restored.
  <!-- ail id: K2 -->

## Goals

- G1 (approved) the branch list shows only recent work.
  <!-- ail id: G1; sdd.serves: A1 -->
- G2 (approved) a branch someone still needs can be brought back.
  <!-- ail id: G2; sdd.serves: A2 -->

## Non-goals

- N1 (approved) Deleting a branch's commits.
  <!-- ail id: N1 -->

## Actors

- A1 (approved) the maintainer.
  <!-- ail id: A1 -->
- A2 (approved) the contributor.
  <!-- ail id: A2 -->

## Use cases

### **UC1** (approved) — Archive stale branches (A1)
<!-- ail id: UC1 -->

- Trigger (approved) the maintainer asks to archive stale branches.
  <!-- ail -->
- Entry points (approved) the command line (primary), and the library.
  <!-- ail -->
- Inputs (approved) the repository.
  <!-- ail -->
- Success (approved) every stale branch is archived, and every other branch is left as it was.
  <!-- ail -->
- Extensions:
  - UC1.1 (approved) No branch is stale: nothing is archived, and the maintainer is told so.
    <!-- ail id: UC1.1 -->

### **UC2** (approved) — Restore an archived branch (A2)
<!-- ail id: UC2 -->

- Trigger (approved) the contributor asks to restore an archived branch by name.
  <!-- ail -->
- Entry points (approved) the command line (primary), and the library.
  <!-- ail -->
- Inputs (approved) the branch name.
  <!-- ail -->
- Success (approved) the branch is back in the branch list with its commits.
  <!-- ail -->
- Extensions:
  - UC2.1 (approved) No archived branch has that name: nothing changes, and the contributor is told it was not found.
    <!-- ail id: UC2.1 -->

## Criteria

- R1 (approved) (UC1) after archiving, no stale branch is in the branch list, and every other branch still is.
  <!-- ail id: R1 -->
- R2 (approved) (UC1) when no branch is stale, archiving changes no branch and reports that none was stale.
  <!-- ail id: R2 -->
- R3 (approved) (UC2) after restoring, the branch is in the branch list with the latest commit it had.
  <!-- ail id: R3 -->
- R4 (approved) (UC2) restoring a name no archived branch has changes no branch and reports the name not found.
  <!-- ail id: R4 -->

## Open questions

None open.

## References

Research: skipped, a small command.
