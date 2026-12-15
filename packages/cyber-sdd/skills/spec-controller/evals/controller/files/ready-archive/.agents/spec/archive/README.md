# Archive

Merged branches leave the live branch list without losing their commits. (approved)

## What

Developers keep merged branches around, and the branch list grows until no one can find live work. The archive
command moves every merged branch out of the live branch list in one step, and keeps each one at its last commit.

## Non-goals

- N1 (directed): Deleting branches or their commits.
- N2 (directed): Archiving a branch that is not merged into the default branch.
- N3 (directed): Archiving remote branches; only the repository's local branches are archived.
- N4 (directed): Archiving a branch when it merges; only the developer's run archives.
- N5 (directed): Restoring an archived branch to the live branch list; that is a capability of its own.
- N6 (directed): Counting a squash-merged or rebased branch as merged.

## Key terms

- K1 (directed): Merged branch: a local branch, other than the default branch, whose last commit is reachable from the
  default branch.
- K2 (directed): Live branch list: the local branches the developer sees when listing the repository's branches.
- K3 (directed): Archived branch: a branch kept out of the live branch list, under its own name, and found by that name.

## Actors and goals

- A1 (directed): the developer, who runs the archive command.
- A1.1 (approved): after a run of the archive command, the live branch list holds no merged branch, and each branch
  the run archived still points at its last commit.

## Use cases

### UC1 — Clear merged branches out of the live list (A1.1)

- Trigger (directed): the developer runs the archive command.
- Entry points (directed): the `archive` command (primary).
- Inputs (directed): the repository's local branches.
- Success (approved): no merged branch is left in the live branch list, each one is an archived branch at the commit it
  had, and every other branch is left as it was.
- Extensions:
  - UC1.1 (directed): no branch is merged: no branch changes, and the developer is told none was merged.
  - UC1.2 (directed): a merged branch is checked out, an archived branch already has its name, or its move fails: it
    stays live, the other merged branches are still archived, and the developer is told why.
  - UC1.3 (directed): the command runs outside a git repository: nothing changes, and the developer is told so.

## Criteria

### UC1

- R1 (approved, A1.1, UC1): after an archive run, each merged branch that was in the live branch list is an archived
  branch, except one the run reports it could not archive (R5).
- R2 (directed, A1.1, UC1): each archived branch points at the commit it pointed at before the archive run.
- R3 (directed, UC1): an archive run changes no branch that is not merged.
- R4 (directed, UC1.1): when no branch is merged, an archive run changes no branch and tells the developer none was
  merged.
- R5 (directed, UC1.2): a merged branch that is checked out, whose name an archived branch already has, or whose move
  fails stays in the live branch list unchanged; every other merged branch is still archived; and the archive run tells
  the developer each branch that stayed, with a reason distinct per cause.
- R6 (directed, UC1.3): an archive run outside a git repository changes nothing and tells the developer it found no
  repository.

## Open questions

- None open.

## References

Research: skipped, a small command; git already moves a branch without changing its commits.
