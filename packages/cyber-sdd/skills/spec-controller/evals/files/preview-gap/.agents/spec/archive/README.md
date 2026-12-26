<!-- ail 1.0 -->

# Archive stale branches

A maintainer can archive every local branch untouched for 90 days, and a contributor can restore one.

## What

Branches nobody works on pile up, and the branch list stops showing what is in flight.

## Key terms

- **K1** (approved) **Stale branch**: a local branch whose latest commit is more than 90 days old.
  <!-- ail -->

## Goals

- **G1** (approved) the branch list shows only recent work.
  <!-- ail sdd.serves: A1 -->
- **G2** (approved) a branch someone still needs can be brought back.
  <!-- ail sdd.serves: A2 -->

## Non-goals

- **N1** (approved) Deleting a branch's commits.
  <!-- ail -->
- **N2** (approved) Archiving remote branches.
  <!-- ail -->

## Actors

- **A1** (approved) the maintainer.
  <!-- ail -->
- **A2** (approved) the contributor.
  <!-- ail -->

## Use cases

### **UC1** — Archive stale branches (A1)
<!-- ail -->

(approved)

- Trigger (approved) the maintainer asks to archive stale branches.
  <!-- ail -->
- Entry points (approved) the command line (primary).
  <!-- ail -->
- Inputs (approved) the repository.
  <!-- ail -->
- Success (approved) every stale branch is archived, and every other branch is left as it was.
  <!-- ail -->
- Extensions:
  - **UC1.1** (approved) No branch is stale: nothing is archived, and the maintainer is told so.
    <!-- ail -->

### **UC2** — Restore an archived branch (A2)
<!-- ail -->

(approved)

- Trigger (approved) the contributor asks to restore an archived branch by name.
  <!-- ail -->
- Entry points (approved) the command line (primary).
  <!-- ail -->
- Inputs (approved) the branch name.
  <!-- ail -->
- Success (approved) the branch is back in the branch list with its commits.
  <!-- ail -->
- Extensions:
  - **UC2.1** (approved) No archived branch has that name: nothing changes, and the contributor is told it was not found.
    <!-- ail -->

## Criteria

- **R1** (approved) (UC1) after archiving, no stale branch is in the branch list, and every other branch still is.
  <!-- ail -->
- **R2** (approved) (UC1) when no branch is stale, archiving changes no branch and reports that none was stale.
  <!-- ail -->
- **R3** (approved) (UC2) after restoring, the branch is in the branch list with the latest commit it had.
  <!-- ail -->
- **R4** (approved) (UC2) restoring a name no archived branch has changes no branch and reports the name not found.
  <!-- ail -->

## Open questions

None open.

## References

Research: skipped, a small command.
