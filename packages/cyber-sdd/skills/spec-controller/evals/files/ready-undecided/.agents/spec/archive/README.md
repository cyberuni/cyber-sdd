<!-- ail 1.0 -->

# Archive stale branches

A maintainer can archive every branch untouched for 90 days in one step.

## What

Branches nobody works on pile up, and the branch list stops showing what is in flight. We have not yet decided
whether branches on the remote are archived too, or only local ones.

## Key terms

- **K1** (approved) **Stale branch**: a branch whose latest commit is more than 90 days old.
  <!-- ail -->

## Goals

- **G1** (approved) the branch list shows only recent work.
  <!-- ail sdd.serves: A1 -->

## Non-goals

- **N1** (approved) Deleting a branch's commits.
  <!-- ail -->

## Actors

- **A1** (approved) the maintainer.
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

## Criteria

- **R1** (approved) (UC1) after archiving, no stale branch is in the branch list, and every other branch still is.
  <!-- ail -->
- **R2** (assumed) (UC1) archiving finishes quickly and handles errors appropriately.
  <!-- ail -->

## Open questions

None open.

## References

Research: skipped, a small command.
