---
description: What SDD adds to repobuddy:checkpoint save and resume for a feature with a spec folder; the SDD logic behind /sdd save and /sdd resume.
tags: [sdd, checkpoint, extensions]
extends: [repobuddy]
notice: "One tier of the reference `checkpoint.extensions`. Another tier may override it: resolve it with the `reference` skill (`reference load checkpoint.extensions`), and read this file only when that cannot run."
---
Each section fills one point of `checkpoint.extensions`. The topic SDD owns is a feature that has a spec folder or an
implementation; for any other topic every point is skipped. `<rules>` is `node <the sdd skill's folder>/scripts/rules.mjs`.

## gather

1. Run `<rules> save-facts <feature>`. It prints each uncommitted file, each statement with its state, the branch, HEAD,
   unpushed commits, and the feature's known issues. Read the spec for each question answered and open, and the
   tracker item under References, if it names one.
2. **Offer the commit.** When `uncommitted.count` is above 0, offer the Council a commit of each coherent unit apart,
   with `repobuddy:commit`, and carry out each accepted one before the checkpoint is written. Run `save-facts` again
   after a commit, so the files still uncommitted are the ones recorded. Offer nothing when nothing is uncommitted.
3. **Offer the tracker update.** When the spec names a tracker item, offer to update it with the next step and the
   state of the work. Offer nothing when it names none.
4. Return, with the next step first: each settled statement with its state (under `## Settled decisions`), each
   answered question with its answer, each open question (under `## Open questions`), each build worktree with what it
   holds, and code brought over that no workflow has taken, with its files and parts (under `## Built along`), and each file still uncommitted,
   a declined offer's change included, under `## Not in git` as `git status --short` prints it (`nothing` when `count`
   is 0). Write the checkpoint whether the Council accepted or declined each offer.

## sections

Write `## Known issues`: each criterion `save-facts` names under `knownIssues`, with its reason. Leave it out when none.

## check

Run `<rules> save-facts <feature> --branch <the saved branch>`. When `checkedOutElsewhere.paths` lists a checkout, return
`blocks`, naming where, and change nothing here.

## reload

1. Take each statement the checkpoint records as settled as settled, and each question it records as answered as
   answered; ask the Council none of them again. Code under `## Built along` is no hand edit of the code.
2. Return the skill `cyber-sdd:sdd` and its resume steps (`/cyber-sdd:sdd resume <feature>`) to carry the next step. When the
   session is already in them, return nothing more: they reconcile the changes since the save and list the known
   issues before the next step.

## offer

Nothing: the commit and the tracker update are offered in `gather`, where the Council's answer changes what is recorded.
