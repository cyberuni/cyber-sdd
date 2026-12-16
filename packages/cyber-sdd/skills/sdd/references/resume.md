# `/sdd:sdd resume`: continue saved work on a feature

Arguments: `[<feature>]`. With none, the saved work is the repository's.

This argument runs no workflow of its own. It resumes through `repobuddy:checkpoint`, and continues the work as the next step
says.

## Steps

1. **Find the saved work.** Load `repobuddy:checkpoint` and run its `resume`. Tell the Council and stop, changing
   nothing, in each of these cases:
   - No work is saved.
   - The saved work's branch is checked out in another checkout: name where. `node <this skill's folder>/scripts/rules.mjs
     save-facts <feature> --branch <the saved branch>` lists those checkouts as `checkedOutElsewhere.paths`
     (`src/sdd/save-facts.spec.md` E4).

   When work on several features is saved and none was named, ask the Council which to resume, and stop.
2. **Take the settled statements as settled.** Read each statement the checkpoint records as settled, and each
   question it records as answered. Ask the Council none of them again.
3. **List the known issues.** Run `node <this skill's folder>/scripts/rules.mjs save-facts <feature>`: its
   `knownIssues` are those `known-issues` finds over the feature's verdict records, its design spec's folder and the
   folders of its functional specs (`src/sdd/save-facts.spec.md` E6, `src/verdicts/read.spec.md` E5 to E8). List each
   criterion it names, with its reason, for the Council to pick up. List none when it names none.
4. **Find what changed since the save.** Run `node <this skill's folder>/scripts/rules.mjs changes <feature> --since
   <the checkpoint's commit>` (`src/sdd/changes.spec.md` E1, E3, E5): it lists the files and statements that differ
   between the checkpoint's commit and the working tree. When files changed, call
   `code-controller`'s Reconcile on the changed code, and reconcile the statements it induces with the spec as
   [update](update.md) does for an edit of the implementation, and run the workflows as `SKILL.md`'s steps 6 and 7 say. Run again each verdict whose row no longer
   stands, as `rules.mjs stale --file <record> --criterion <ID>` decides (`src/verdicts/read.spec.md` E1). When the changes already complete the next step, tell the Council and stop.
5. **Continue** from the checkpoint's next step, through the steps of `SKILL.md` and the workflow the work was in.
   The session changes no code or test itself: a next step that would change one goes through `SKILL.md` step 6's
   readiness check, then the workflow (step 7).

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
