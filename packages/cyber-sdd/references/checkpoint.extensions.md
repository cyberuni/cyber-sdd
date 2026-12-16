---
description: What SDD adds to repobuddy:checkpoint save and resume for a feature with a spec folder; the SDD logic behind /sdd save and /sdd resume.
tags: [sdd, checkpoint, extensions]
extends: [repobuddy]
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
   answered question with its answer, each open question (under `## Open questions`), and each change not committed
   (under `## Touched`; say that nothing is uncommitted when `count` is 0). Record each declined offer's change as not
   committed. Write the checkpoint whether the Council accepted or declined each offer.

## sections

Write `## Known issues`: each criterion `save-facts` names under `knownIssues`, with its reason. Leave it out when none.

## check

Run `<rules> save-facts <feature> --branch <the saved branch>`. When `checkedOutElsewhere.paths` lists a checkout, return
`blocks`, naming where, and change nothing here.

## reload

1. Take each statement the checkpoint records as settled as settled, and each question it records as answered as
   answered; ask the Council none of them again.
2. Before any work on the next step, run `<rules> changes <feature> --since <the checkpoint's commit>`. When files changed, call `code-controller`'s
   Reconcile on the changed code, reconcile the statements it induces with the spec as `sdd`'s update steps do for an
   edit of the implementation, run the workflows `sdd`'s steps 6 and 7 find by loading `sdd:implement-workflow` (the next step is not done until they have run; a change is never too small to run them, because the controllers and workflows judge whether it matters, never this session), and run again each verdict whose row no
   longer stands (`<rules> stale --file <record> --criterion <ID>`). When the changes already complete the next step,
   tell the Council and stop.
3. List each known issue with its reason for the Council to pick up; list none when it has none.
4. Continue from the checkpoint's next step, through the steps of `sdd` and the workflow the work was in.
   The session changes no code or test itself: a next step that would change one goes through `sdd`'s step 6
   readiness check, then the workflow (step 7).

## offer

Nothing: the commit and the tracker update are offered in `gather`, where the Council's answer changes what is recorded.
