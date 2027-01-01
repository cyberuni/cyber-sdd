---
tests:
  - build.test.ts
metadata:
  ail: "0.1"
  ail.implements.project-spec: ../../.agents/spec/README.md
  ail.implements.sdd: ../../skills/sdd/sdd.spec.md
---

# Build: the files of a build-along

The code spec of the script `sdd` runs as `scripts/build.mjs` (parent R374 to R390): where a build-along builds, what comes
back to the Council's tree as uncommitted edits, and the clean-up, with and without git. It commits nothing and touches
no branch or index. These steps follow
fixed rules on files, and a wrong one loses the Council's work, so they are one tested command rather than steps an
agent types. The script never asks and never decides: it refuses, says what it would remove or overwrite, and takes a
flag naming what was approved. When to build, what to ask, and what to do with the answer stay with `sdd`, as
`build-along.md` says. Its code is in `src/sdd/build.ts`, and its criteria in its vitest tests.

## Use cases

None yet.

## Decision graph

```mermaid
flowchart TD
  S([start])
  S -->|E1: a commit| wt[A worktree holding the tree as it stands]
  S -->|E2: a subdirectory| wt
  S -->|E3: no commit| cp[A copy]
  S -->|E4: submodules, nested and deleted files| wt
  S -->|E5: no safe place| no[Nothing is made]
  S -->|E6: skip-worktree| wt
  wt -->|E7: bring| take[The build's own changes are written]
  wt -->|E8: a later edit conflicts| ask[Nothing is written, and the files are named]
  wt -->|E9: a file named to leave| take
  wt -->|E10: ignored files| take
  wt -->|E11: nested repositories and commits| take
  wt -->|E12: uncommitted work deleted or rewritten| ask
  wt -->|E13: a deletion restored| ask
  wt -->|E14: the user's git settings| take
  wt -->|E15: converted line endings| take
  wt -->|E16: not text| take
  cp -->|E17: without git| ask
  take -->|E18: an error| whole[All files, or none, or a report]
  take -->|E19: killed| whole
  only -->|E26: clean, no yes named| keep[Kept and listed]
  only -->|E29: not a build| keep
  take -->|E30: modes and links| only
  keep -->|E31: list| keep
  keep -->|E32: the built script| out[One JSON object]
  S -->|E33: symbolic links| wt
  wt -->|E34: an approval gone stale| ask
  wt -->|E35: uncommitted endings and kinds| ask
  wt -->|E37: a file and a folder swapped| take
  only -->|E38: a spike with a changed local file| keep
  S -->|E40: links of the project| wt
  take -->|E41: verified, uncommitted| only
  keep -->|E42: a worktree git cannot remove| keep
```

- **E1** (derived) a build of a project with a commit is a new git worktree outside the project, holding the Council's files as they stand, uncommitted and untracked ones included; the Council's tree and index are left as they were.
  <!-- ail from: project-spec#R374 -->
- **E2** (derived) a command run in a subdirectory works on the whole project.
  <!-- ail from: project-spec#R374 -->
- **E3** (derived) without git, and in a repository with no commit, the build is a copy of the project.
  <!-- ail from: project-spec#R375 -->
- **E4** (derived) a submodule or nested repository is not copied into a worktree and is named as not copied, and a file the Council deleted is absent from the build.
  <!-- ail from: project-spec#R374 -->
- **E5** (derived) nothing is made when the temporary folder is inside the project, or a file named to copy is not there.
  <!-- ail from: project-spec#R350 -->
- **E6** (derived) a file marked skip-worktree is built on as the Council has it, not as committed.
  <!-- ail from: project-spec#R374 -->
- **E7** (derived) only what the build changed is brought over; files the Council edited elsewhere in the meantime, and uncommitted and untracked ones, keep their content.
  <!-- ail from: project-spec#R376 -->
- **E8** (derived) where a later edit of the Council's conflicts with the build, nothing is brought over; the build's file replaces it only when named to overwrite, with the token of a check that saw the files as they still are.
  <!-- ail from: project-spec#R377 -->
- **E9** (derived) a file named to leave is not brought over.
  <!-- ail from: project-spec#R387 -->
- **E10** (derived) a copied git-ignored file and a new ignored file are not brought over, and a changed one is reported, also in what the build holds.
  <!-- ail from: project-spec#R385 -->
- **E11** (derived) a nested repository the build made or committed is not brought over and is named, and a commit made in the build changes nothing about what is brought.
  <!-- ail from: project-spec#R376 -->
- **E12** (derived) when bringing a build over would delete a file holding uncommitted work, or remove or rewrite a line of it, nothing is brought over and each such file is named with what it loses, until each is approved.
  <!-- ail from: project-spec#R389 -->
- **E13** (derived) restoring a line or a file the Council deleted and did not commit counts as rewriting uncommitted work.
  <!-- ail from: project-spec#R389 -->
- **E14** (derived) the user's diff, color, textconv, line-ending, and whitespace settings change nothing of what is brought over.
  <!-- ail from: project-spec#R376 -->
- **E15** (derived) a committed file that differs from its commit only by the line endings git converts is not uncommitted work.
  <!-- ail from: project-spec#R389 -->
- **E16** (derived) a file that is not text is brought over when the Council has no uncommitted change to it, and otherwise needs approval or is an overlap.
  <!-- ail from: project-spec#R389 -->
- **E17** (derived) without git, every file is uncommitted work, so a rewrite or deletion needs approval and an addition does not; an ignored or `.env` file is left unless named to take.
  <!-- ail from: project-spec#R390 -->
- **E18** (derived) an error while writing puts every file back as it was.
  <!-- ail from: project-spec#R376 -->
- **E19** (derived) after a run killed while writing, every command says so and names the files, and a bring finishes or undoes it, writing nothing when a file is neither as before nor as after.
  <!-- ail from: project-spec#R376 -->
- **E26** (derived) a build that is not a spike, or that anything was brought over from, is removed only when named as approved, with the token of what it holds as it still is, whatever it holds or brought over; otherwise it is kept and what it holds is given.
  <!-- ail from: project-spec#R379 -->
- **E29** (derived) only a build the script made is removed.
  <!-- ail from: project-spec#R382 -->
- **E30** (derived) a file's executable bit and a symbolic link are brought over as such.
  <!-- ail from: project-spec#R376 -->
- **E31** (derived) the builds of the project that still stand are listed with what each holds and its token.
  <!-- ail from: project-spec#R381 -->
- **E32** (derived) the built script prints one JSON object, and fails with it when it refuses.
  <!-- ail from: project-spec#R350 -->
- **E33** (derived) nothing is read, written, or removed through a symbolic link or outside the tree it belongs to, and a file named to copy through a link is refused.
  <!-- ail from: project-spec#R374 -->
- **E34** (derived) an approval holds only while the Council's files, the build's files, and the commit it was asked from are as they were, whatever files are then named to leave.
  <!-- ail from: project-spec#R389 -->
- **E35** (derived) an uncommitted change of line endings, of the end of a file, of a blank line, or of a file into a link counts as uncommitted work.
  <!-- ail from: project-spec#R389 -->
- **E37** (derived) a path the build turned from a file into a folder, or back, is brought over when nothing else of the Council's stands there, and is otherwise named as in the way.
  <!-- ail from: project-spec#R376 -->
- **E38** (derived) a spike is not removed while the build changed a local file, until that file is named to drop.
  <!-- ail from: project-spec#R385 -->
- **E40** (derived) in the build, a link that leads into the project points to the build's own copy, and one that leads outside, also through a chain of links, is left out and listed unless named to keep.
  <!-- ail from: project-spec#R374 -->
- **E41** (derived) what is brought over is left as uncommitted edits that are read back and found in the Council's files, and HEAD, the index, and the branches are as they were.
  <!-- ail from: project-spec#R376 -->
- **E42** (derived) a build whose worktree git cannot remove is kept and the clean-up refused, and none is said to be removed while git lists its worktree, its tree there or not.
  <!-- ail from: project-spec#R379; sdd.why: A failed removal can leave the tree's files deleted and the worktree still listed. -->
