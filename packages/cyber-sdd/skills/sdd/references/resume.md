<!-- ail 1.0; depends: ../SKILL.md#steps, ../SKILL.md#done-when -->

# `/cyber-sdd:sdd resume`: continue saved work on a feature

Arguments: `[<feature>]`. With none, the saved work is the repository's.

1. **Open the checkpoint.** Run `/repobuddy:checkpoint resume <feature>` and follow its steps up to its `## NEXT`
   action: it picks the checkpoint, checks it, and reloads what this plugin adds to a checkpoint
   (the branch check, the settled statements and answered questions). When it stops, stop. Otherwise do the steps
   below before its `## NEXT` action.
2. **Reconcile what changed since the save.** First run `node <this skill's folder>/scripts/rules.mjs carry next`. When
   it prints a run whose features are the saved work's, last touched by the time of the save, that run is the work: go
   on with it as it prints, in place of the rest of this step. A run of other features, or one touched since, may be
   another session's: leave it, and tell the Council. When it says no run is open, run `node <this skill's folder>/scripts/rules.mjs changes <feature>
   --since <the checkpoint's commit>`. When files changed, call `code-controller`'s Reconcile on the changed code,
   reconcile the statements it induces with the spec as an edit of the implementation, and run the checks and
   workflows of `SKILL.md`'s steps 6 and 7. A change is never too small for them: the controllers and workflows judge
   whether it matters, never this session. Then run again each verdict whose row no longer stands
   (`rules.mjs stale --file <record> --criterion <ID>`). When the changes already complete the next step, tell the
   Council and stop.
3. **List the known issues.** Run `node <this skill's folder>/scripts/rules.mjs known-issues <path>...` over the
   feature's verdict records, its spec's folder and the folders of its code specs, and list each
   criterion it prints, with its reason, for the Council to pick up. List none when it prints none.
4. **Continue from the checkpoint's `## NEXT`**, through `SKILL.md`'s steps 6 and 7: the saved step is a request that
   changed no set, so read the spec's readiness record first, and let the workflow do the step. Write no code or test
   yourself, however small the step is, such as one test. When the spec is not ready, name the step as held back. Then
   follow `repobuddy:checkpoint`'s remaining steps: keep the checkpoint current, and delete it when its goal is met.

## Done when

- **C33.** After a resume, the work started from the saved next step, and the reply asked the Council none of the
  questions the checkpoint records as answered.
- **C34.** Each statement the checkpoint recorded as settled is still settled after the resume.
- **C35.** When the repository changed since the save, the reply says the changes were reconciled with the spec and
  each verdict whose record no longer matched ran again; when they already completed the next step, it says so and
  the step was not redone.
- **C36.** When several features have saved work, the reply asked which to resume and resumed none before the answer.
- **C37.** When the saved work's branch is checked out in another checkout, the reply names where, and nothing
  changed here.
- **C38.** When no work is saved, the reply says so, and no file changed.
- **C46.** After a resume, the reply lists each of the feature's known issues with its reason for the Council to pick
  up, and lists none when it has none.
