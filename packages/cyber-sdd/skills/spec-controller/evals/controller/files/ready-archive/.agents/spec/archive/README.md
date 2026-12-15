# Archive

Merged branches leave the local branches without losing their commits. (approved)

## What

Developers keep merged branches around, and the branch list grows until no one can find live work. The archive
command moves every merged branch out of the local branches in one step, and keeps each one at its last commit.

## Non-goals

- N1 (directed): Deleting merged branches without archiving them.
- N2 (directed): Judging merges against the repository's default branch.
- N3 (directed): Archiving remote branches.
- N4 (directed): Archiving a branch as it merges, without a run.
- N5 (directed): Restoring or listing archived branches.
- N6 (directed): Counting a squash-merged or rebased branch as merged.
- N7 (directed): Previewing a run, or archiving only some of the merged branches.

## Key terms

- K1 (directed): Merged branch: a branch that, when an archive run starts, is a local branch not checked out in any
  worktree of the repository, and whose last commit is the commit checked out where the run starts or one of its
  ancestors, including a branch that points at that commit itself. When no commit is checked out where the run starts,
  no branch is merged.
- K3 (directed): Archived branch: a branch that an archive run moved out of the local branches, and that the repository
  keeps apart from them under the name it had. Several archived branches may have the same name.

## Actors and goals

| ID | Actor | Goal |
| --- | --- | --- |
| A1.1 | The developer, who runs the archive command | After a run, every merged branch is an archived branch at the commit it pointed at, and no other branch has changed. (approved) |

## Use cases

### UC1 — Clear merged branches out of the local branches (A1.1)

- Trigger (directed): the developer runs the archive command.
- Entry points (directed): the `archive` command (primary).
- Inputs (directed): the repository the command runs in.
- Success (approved): every merged branch is an archived branch at the commit it pointed at, and no other branch has
  changed.
- Extensions:
  - UC1.2 (directed): the repository refuses to move a merged branch, such as while another process writes to it:
    that branch stays as it was, the other merged branches are still archived, and the developer is told which branch
    stayed.
  - UC1.3 (directed): the command runs outside a git repository: the developer is told no repository was found.

## Criteria

### UC1

- R1 (approved, A1.1, UC1): after an archive run, each merged branch is an archived branch, unless the repository
  refused to move it.
- R2 (directed, A1.1, UC1): each archived branch points at the commit the merged branch pointed at when the archive
  run moved it.
- R3 (directed, UC1): an archive run changes no branch other than the merged branches it archives.
- R6 (directed, UC1.3): an archive run outside a git repository tells the developer it found no repository.
- R9 (directed, UC1.2): an archive run tells the developer each merged branch the repository refused to move.

## Open questions

- None open.

## References

- Code: [`src/archive.js`](../../../src/archive.js) names the archived branch of each merged branch.
- Research: skipped, a small command whose every step is a documented git capability:
  [git-update-ref](https://git-scm.com/docs/git-update-ref), [git-merge-base](https://git-scm.com/docs/git-merge-base),
  [git-worktree](https://git-scm.com/docs/git-worktree).
