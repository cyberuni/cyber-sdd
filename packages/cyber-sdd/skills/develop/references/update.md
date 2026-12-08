# `develop update`: change a feature from an edit to its spec or its implementation

Arguments: `<feature> [<the change, in the Council's own words>]`. The Council may also have edited the feature's
statements or its code beforehand, and name nothing else.

## Before the loop

1. **Take the feature.** With no feature named, ask the Council which feature, and stop.
2. **Find the feature.** The project is the nearest package, or the repository root. The feature is the folder
   `<project>/.agents/spec/<feature>/`, and its implementation is what the feature's functional
   specs and `realization.md` point at, which you do not open. When the feature has no spec folder and no implementation, tell the Council, write no file, and
   stop. When it has an implementation and no spec folder, its first statements come from the implementation, and
   its purpose and goals go to the Council.
3. **List the known issues.** When the feature has a spec folder, run `node <this skill's folder>/scripts/rules.mjs
   known-issues <path>...` over its verdict records, its design spec's folder and the folders of its functional specs
   (`src/verdicts/read.spec.md` E5 to E8), and list each criterion it prints, with its reason, for the Council to pick
   up. List none when it prints none.
4. **Find which end changed.** Run `node <this skill's folder>/scripts/rules.mjs changes <feature>`
   (`src/feature/changes.spec.md` E1 to E5). It lists the files changed since the feature's spec last changed, each by
   kind and end, and each statement added, removed, or changed in the spec files; `ends` and `both` say which end
   changed, and `unmatched` lists the changed files no edge of the feature's realization stands on, for you to place. Call `implement`'s Reconcile on the code files it lists, and compare the statements it
   induces with the spec's. Take as the Council's edits the statements named in its words, and those the script lists
   as changed in the feature's design spec, since its last commit. An edit the Council made to code,
   including a test, is a code edit: what it induces is placed as induced, and a conflict with a settled statement
   goes to the Council (`develop.spec.md` E54), even though the Council made the edit. When both ends changed, run
   both ends in the loop, and send `spec` every statement the code induces that the spec lacks, not only those that
   conflict (`develop.spec.md` E56). When the code induces no statement the spec lacks or contradicts and no statement was
   edited, the change is conservative: tell the Council, send `spec` nothing, change no spec, run only `implement`'s
   gate, report its verdicts, and stop (E10, E46).
5. **Check the edit against what exists.** Send the edit to `spec`'s Ask, and send no Write until the Council has
   answered every question below. Ask the Council and stop, writing no file, when any of these holds:
   - The edit conflicts with another settled statement of the same feature: name both and ask which holds. Check
     other features only after the Council answers, and raise no question about them until then. One exception: when the Council says the feature passes every
     criterion and still misses its need, its words are edits to the statements they change, not a conflict; repair
     the spec first, as [create](create.md) step 3 of its loop says (`develop.spec.md` E39, E40). A criterion you
     expect the code cannot meet is no conflict either: write its check and let the gate decide, since only the test
     runner decides a criterion.
   - The edit conflicts with a settled statement of another feature: name both and ask which holds.
   - The return says the edit changes the purpose so far that it no longer describes the feature: ask whether to
     update this feature or create a new one, and run `create` if the Council picks a new one.

## The loop for `update`

1. **Explore.** Take each statement the Council edited as approved, and place the rest of its words as `SKILL.md`'s
   first step says. For an edit of the spec, `spec` revises each unsettled statement derived from it and records the
   override; a settled one goes to the Council. For an edit of the implementation, the statements `implement`
   induced go to `spec` for placement, and a purpose or goal among them goes to the Council before the spec gate.
   A conservative edit of the spec changes no code and routes nothing down: ask `implement` for the design criteria's
   verdicts again, answered from the existing verdicts, and report them (E9). A conservative edit of the code runs only the implementation gate (E10).
2. **Reconcile, route the criteria down, run `implement`, and carry the verdicts up** run as `SKILL.md` says, the
   gate by `scripts/rules.mjs` and each design criterion's verdict, as `implement` returned it, sent to `spec` as a Write; the fan-out rule applies when the run
   induces a change of intent.
3. **When a gate fails,** follow [create](create.md#when-a-gate-fails).

## Done when

- **C11.** When the named feature has no spec folder and no implementation, the reply tells the Council, and no
  file changed.
- **C12.** The edit went to `spec`'s Ask before any Write, and when the edit changed the purpose so far that it no
  longer describes the feature, the reply asked whether to update this feature or create a new one and wrote no file.
- **C13.** The reply gives each statement the Council edited, with its state, and what the result does, beside
  each criterion's verdict.
- **C14.** When the code induced no statement the spec lacks or contradicts, the reply says so and the spec files
  are unchanged.
- **C15.** When an edit conflicted with a settled statement of the same feature, the reply put that conflict to
  the Council and asked nothing about another feature's statements until the Council answered, and no settled
  statement changed without the Council's answer.
- **C39.** Each statement induced from the edited code was placed by `spec` as induced, and the reply gives it; an
  unsettled statement it conflicted with was replaced by the newer induction, with the replacement recorded; and a
  conflict with a settled statement went to the Council with both outcomes, keep the edit and approve the new
  statement or keep the settled one and undo the edit, with no settled statement changed before its answer.
- **C40.** A purpose or goal induced from code went to the Council for approval before the spec gate, and was not
  recorded as settled without its answer; a feature with code and no spec folder took its first statements from its
  code, as induced.
- **C44.** When the feature has a spec folder, the reply lists each of its known issues with its reason for the
  Council to pick up, and lists none when it has none.
