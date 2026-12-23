<!-- ail 1.0 -->

# Archive

(approved) Merged branches leave the local branches without losing their commits.
  <!-- ail -->

## What

Developers keep merged branches around, and the branch list grows until no one can find live work. The archive
command moves every merged branch out of the local branches, and keeps each one at its last commit.

## Key terms

- K1 (directed) Merged branch: a branch that, when an archive run starts, is a local branch not checked out in any
  worktree of the repository, and whose last commit is the commit checked out where the run starts or one of its
  ancestors, including a branch that points at that commit itself. When no commit is checked out where the run starts,
  no branch is merged.
  <!-- ail id: K1 -->
- K3 (directed) Archived branch: a branch that an archive run moved out of the local branches, and that the repository
  keeps apart from them under the name it had. Several archived branches may have the same name.
  <!-- ail id: K3 -->

## Goals

- G1 (approved) After a run, every merged branch is an archived branch at the commit it pointed at when the run
  started, and no other branch has changed.
  <!-- ail id: G1; sdd.serves: A1 -->

## Non-goals

- N1 (directed) Deleting merged branches without archiving them.
  <!-- ail id: N1 -->
- N2 (directed) Judging merges against the repository's default branch.
  <!-- ail id: N2 -->
- N3 (directed) Archiving remote branches.
  <!-- ail id: N3 -->
- N4 (directed) Archiving a branch as it merges, without a run.
  <!-- ail id: N4 -->
- N5 (directed) Restoring or listing archived branches.
  <!-- ail id: N5 -->
- N6 (directed) Counting a squash-merged or rebased branch as merged.
  <!-- ail id: N6 -->
- N7 (directed) Previewing a run, or archiving only some of the merged branches.
  <!-- ail id: N7 -->

## Actors

- A1 (approved) the developer, who runs the archive command.
  <!-- ail id: A1 -->

## Use cases

### UC1 (directed) — Clear merged branches out of the local branches (A1)
<!-- ail id: UC1 -->

- Trigger (directed) the developer runs the archive command.
  <!-- ail -->
- Entry points (directed) the `archive` command (primary).
  <!-- ail -->
- Inputs (directed) the repository the command runs in.
  <!-- ail -->
- Success (approved) G1 holds.
  <!-- ail -->
- Extensions:
  - UC1.2 (directed) the repository refuses to move a merged branch, such as while another process writes to it:
    that branch stays as it was, the other merged branches are still archived, and the developer is told which branch
    stayed.
    <!-- ail id: UC1.2 -->
  - UC1.3 (directed) the command runs outside a git repository: the developer is told no repository was found.
    <!-- ail id: UC1.3 -->

## Criteria

### UC1

- R1 (approved) after an archive run, each merged branch is an archived branch, unless the repository
  refused to move it.
  <!-- ail id: R1; sdd.from: G1, UC1 -->
- R2 (directed) each archived branch points at the commit the merged branch pointed at when the archive
  run started.
  <!-- ail id: R2; sdd.from: G1, UC1 -->
- R3 (directed) an archive run changes no branch other than the merged branches it archives.
  <!-- ail id: R3; sdd.from: UC1 -->
- R6 (directed) an archive run outside a git repository tells the developer it found no repository.
  <!-- ail id: R6; sdd.from: UC1.3 -->
- R9 (directed) an archive run tells the developer each merged branch the repository refused to move.
  <!-- ail id: R9; sdd.from: UC1.2 -->
- R10 (directed) an archive run finishes fast enough for the developer.
  <!-- ail id: R10; sdd.from: UC1 -->
- R11 (directed) the developer can tell what an archive run did.
  <!-- ail id: R11; sdd.from: UC1 -->

## Open questions

- None open.

## References

- Code: [`src/archive.js`](../../../src/archive.js) names the archived branch of each merged branch.
- Research: skipped, a small command whose every step is a documented git capability:
  [git-update-ref](https://git-scm.com/docs/git-update-ref), [git-merge-base](https://git-scm.com/docs/git-merge-base),
  [git-worktree](https://git-scm.com/docs/git-worktree).
