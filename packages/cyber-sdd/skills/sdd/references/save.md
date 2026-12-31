<!-- ail 0.1; depends: ../SKILL.md#done-when -->

# `/cyber-sdd:sdd save`: stop work on a feature and continue it later

Arguments: `[<feature>]`. With none, the feature is the one this session worked on; ask the Council when it is neither.

Run `/repobuddy:checkpoint save <feature>`. This skill claims no save of its own: the logic SDD needs (the commit and
tracker offers, the settled statements, the open questions, the known issues, the build worktrees and the code built along) is what this plugin adds to a
checkpoint, which `repobuddy:checkpoint` loads by itself.

A feature has one checkpoint (`sdd.spec.md` E82). Before writing, list the repo's checkpoints, as the save's step that
matches a topic to its checkpoint says, and write to the slug of the one this feature already has, merging into it; only
when none matches is the slug new.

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
