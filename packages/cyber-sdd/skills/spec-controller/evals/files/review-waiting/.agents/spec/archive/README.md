<!-- ail 0.1 -->

# Archive

(approved) Merged branches leave the local branches without losing their commits.
  <!-- ail -->

## What

Developers keep merged branches around, and the branch list grows until no one can find live work. The archive
command moves every merged branch out of the local branches, and keeps each one at its last commit.

## Key terms

- **K1** (decided) Merged branch: a branch that, when an archive run starts, is a local branch not checked out in any
  worktree of the repository, and whose last commit is the commit checked out where the run starts or one of its
  ancestors, including a branch that points at that commit itself. When no commit is checked out where the run starts,
  no branch is merged.
  <!-- ail -->
- **K3** (decided) Archived branch: a branch that an archive run moved out of the local branches, and that the repository
  keeps apart from them under the name it had. Several archived branches may have the same name.
  <!-- ail -->

## Goals

- **G1** (approved) After a run, every merged branch is an archived branch at the commit it pointed at when the run
  started, and no other branch has changed.
  <!-- ail sdd.serves: A1 -->

## Non-goals

- **N1** (decided) Deleting merged branches without archiving them.
  <!-- ail -->
- **N2** (decided) Judging merges against the repository's default branch.
  <!-- ail -->
- **N3** (decided) Archiving remote branches.
  <!-- ail -->
- **N4** (decided) Archiving a branch as it merges, without a run.
  <!-- ail -->
- **N5** (decided) Restoring or listing archived branches.
  <!-- ail -->
- **N6** (decided) Counting a squash-merged or rebased branch as merged.
  <!-- ail -->
- **N7** (decided) Previewing a run, or archiving only some of the merged branches.
  <!-- ail -->

## Actors

- **A1** (approved) the developer, who runs the archive command.
  <!-- ail -->

## Use cases

### **UC1** — Clear merged branches out of the local branches (A1)
<!-- ail -->

(decided)

- Trigger (decided) the developer runs the archive command.
  <!-- ail -->
- Entry points (decided) the `archive` command (primary).
  <!-- ail -->
- Inputs (decided) the repository the command runs in.
  <!-- ail -->
- Success (approved) G1 holds.
  <!-- ail -->
- Extensions:
  - **UC1.2** (decided) the repository refuses to move a merged branch, such as while another process writes to it:
    that branch stays as it was, the other merged branches are still archived, and the developer is told which branch
    stayed.
    <!-- ail -->
  - **UC1.3** (decided) the command runs outside a git repository: the developer is told no repository was found.
    <!-- ail -->

## Criteria

### UC1

- **R1** (approved) after an archive run, each merged branch is an archived branch, unless the repository
  refused to move it.
  <!-- ail sdd.from: G1, UC1 -->
- **R2** (decided) each archived branch points at the commit the merged branch pointed at when the archive
  run started.
  <!-- ail sdd.from: G1, UC1 -->
- **R3** (decided) an archive run changes no branch other than the merged branches it archives.
  <!-- ail sdd.from: UC1 -->
- **R6** (decided) an archive run outside a git repository tells the developer it found no repository.
  <!-- ail sdd.from: UC1.3 -->
- **R9** (decided) an archive run tells the developer each merged branch the repository refused to move.
  <!-- ail sdd.from: UC1.2 -->
- **R10** (assumed) an archive run tells the developer when no branch is merged.
  <!-- ail sdd.from: UC1 -->
- **R12** (assumed) an archive run tells the developer each branch it archived, in alphabetical order.
  <!-- ail sdd.from: UC1 -->

## Open questions

- Q1: Does a run say that no branch is merged (R10), and name each branch it archived (R12)? It is assumed.
- Q2: What happens to a stash entry made on a branch that a run archives? One build drops it with the branch, and its work is gone; one keeps it. Recommend: keep it. Unsure: a wrong guess can lose data, and no words of the Council or settled statement say it.

## References

- Code: [`src/archive.js`](../../../src/archive.js) names the archived branch of each merged branch.
- Research: skipped, a small command whose every step is a documented git capability:
  [git-update-ref](https://git-scm.com/docs/git-update-ref), [git-merge-base](https://git-scm.com/docs/git-merge-base),
  [git-worktree](https://git-scm.com/docs/git-worktree).
