# `/sdd:sdd resume`: continue saved work on a feature

Arguments: `[<feature>]`. With none, the saved work is the repository's.

Run `/repobuddy:checkpoint resume <feature>`. This skill claims no resume of its own: the logic SDD needs (the branch
check, the settled statements, the changes since the save, the known issues) is the `check` and `reload` points of its
checkpoint-extensions reference (`references/checkpoint.extensions.md` of this plugin), which `repobuddy:checkpoint` loads. Its `reload` point runs before the next step starts: changes since the save are
reconciled first.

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
