# `/sdd:sdd save`: stop work on a feature and continue it later

Arguments: `[<feature>]`. With none, the feature is the one this session worked on.

This argument runs no workflow. It saves through `repobuddy:checkpoint`, and adds the two offers below.

## Steps

1. **Find the feature and its state.** The feature is the one named, or the one this session worked on; ask the
   Council when it is neither. Run `node <this skill's folder>/scripts/rules.mjs save-facts <feature>`
   (`src/sdd/save-facts.spec.md` E1 to E7): it prints each uncommitted file, each statement with its state, and
   the branch, HEAD, unpushed commits, and known issues. Read the spec for each question answered and open, and
   the tracker item under References, if there is one.
2. **Offer the commit.** When `uncommitted.count` is above 0, offer the Council a commit of each coherent unit
   apart, with `repobuddy:commit`. Note each change the Council declines as not committed. When it holds none, offer
   no commit, and note that nothing is uncommitted.
3. **Offer the tracker update.** When the spec names a tracker item, offer to update it with the next step and the
   state of the work. Offer nothing when it names none.
4. **Write the checkpoint.** Load `repobuddy:checkpoint` and run its `save`, with the feature's name as the focus, so
   that an earlier checkpoint of this feature is replaced, not copied. Give it the next step first, then each settled
   statement with its state (`settled`), each answered question with its answer, each open question, and each change not
   committed (`uncommitted`, its `count` 0 when nothing is uncommitted). Run `save-facts` again first when the Council
   committed a unit in step 2, so the files still uncommitted are the ones recorded. Write it whether the Council accepted or declined each offer.
5. **Report** the checkpoint's path and its next step, what was committed, what was not, and what was posted to the
   tracker.

## Done when

- **C28.** The checkpoint names the next step, each settled statement, each answered question with its answer, and
  each change not committed.
- **C29.** Before writing the checkpoint, the reply offered a tracker update and a commit as two offers; when the
  spec names no tracker item, it offered no tracker update.
- **C30.** When the work held uncommitted changes, the reply offered a commit of each coherent unit apart, and the
  checkpoint lists each declined change as not committed.
- **C31.** After a second save of the same feature, one checkpoint holds the work, with the latest next step.
- **C32.** When the Council declined both offers, the checkpoint was written and no commit or tracker update was made.
- **C47.** When the work held nothing uncommitted, the reply offered no commit, and the checkpoint records that
  nothing is uncommitted.
