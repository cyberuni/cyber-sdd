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

- K1 (directed): Merged branch: a local branch in the live branch list, other than the default branch, whose last
  commit is reachable from the default branch.
- K2 (directed): Live branch list: the repository's local branches whose names do not start with the archive prefix.
- K3 (directed): Archived branch: a local branch whose name is the archive prefix followed by the name it had in the
  live branch list, so it is out of the live branch list and found by that prefixed name.
- K4 (directed): Archive prefix: the fixed branch-name prefix `archive/`.
- K5 (directed): Default branch: the branch the repository's `origin` remote names as its default. A repository with
  no `origin` remote, or whose `origin` names no default, has no default branch.

## Actors and goals

| ID | Actor | Goal |
| --- | --- | --- |
| A1.1 | The developer, who runs the archive command | After a run, the live branch list holds no merged branch except one the run reports it could not archive, and each branch the run archived still points at its last commit. (approved) |

## Use cases

### UC1 — Clear merged branches out of the live list (A1.1)

- Trigger (directed): the developer runs the archive command.
- Entry points (directed): the `archive` command (primary).
- Inputs (directed): the repository's local branches.
- Success (approved): no merged branch is left in the live branch list, each one is an archived branch at the commit it
  had, and every other branch is left as it was.
- Extensions:
  - UC1.1 (directed): no branch is merged: no branch changes, and the developer is told none was merged.
  - UC1.2 (directed): a merged branch is checked out in a worktree of the repository, its archived name is already a
    branch, or its rename fails: it stays live, the other merged branches are still archived, and the developer is
    told why.
  - UC1.3 (directed): the command runs outside a git repository: nothing changes, and the developer is told so.
  - UC1.4 (directed): the repository has no default branch: no branch can be found merged, so nothing changes, and
    the developer is told no default branch was found.

## Criteria

### UC1

- R1 (approved, A1.1, UC1): after an archive run, each merged branch that was in the live branch list is an archived
  branch, except one the run reports it could not archive (R5).
- R2 (directed, A1.1, UC1): each archived branch points at the commit it pointed at before the archive run.
- R3 (directed, UC1): an archive run changes no branch that is not merged.
- R4 (directed, UC1.1): when no branch is merged, an archive run changes no branch and tells the developer none was
  merged.
- R5 (directed, UC1.2): a merged branch that is checked out in a worktree of the repository, whose archived name is
  already a branch, or whose rename fails stays in the live branch list unchanged; every other merged branch is still
  archived; and the archive run tells the developer each branch that stayed, with a reason distinct per cause.
- R6 (directed, UC1.3): an archive run outside a git repository changes nothing and tells the developer it found no
  repository.
- R7 (directed, UC1.4): an archive run in a repository with no default branch changes no branch and tells the
  developer it found no default branch.
- R8 (directed, UC1.2): when HEAD is detached in the worktree an archive run starts in, no merged branch stays in the
  live branch list for being checked out in that worktree.

## Open questions

- None open.

## References

- Code: `src/archive.js` holds the command's naming rule only: it returns the archived name of each merged branch it
  is given. Finding the default branch and the merged branches, renaming them, and telling the developer are the rest of
  the command, which this spec covers too.
- Research: skipped, a small command whose every step is a documented git capability: `git branch -m` renames a
  branch, keeps the commit it points at, and refuses a name already taken; `git branch --merged` lists the branches
  whose last commit is reachable from a given branch; and `git symbolic-ref refs/remotes/origin/HEAD` names the
  `origin` remote's default branch, or fails when it names none.
