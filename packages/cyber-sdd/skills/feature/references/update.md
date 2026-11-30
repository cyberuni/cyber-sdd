# `feature update`: change a feature from an edit to its spec or its implementation

Arguments: `<feature> [<the change, in the Council's own words>]`. The Council may also have edited the feature's
statements or its code beforehand, and name nothing else.

## Before the loop

1. **Take the feature.** With no feature named, ask the Council which feature, and stop.
2. **Find the feature.** The project is the nearest package, or the repository root. The feature is the folder
   `<project>/.agents/spec/<feature>/`, and its implementation is what `mapping.md` and the feature's functional
   specs point at. When the feature has no spec folder and no implementation, tell the Council, write no file, and
   stop. When it has an implementation and no spec folder, its first statements come from the implementation, and
   its purpose and goals go to the Council.
3. **Find which end changed.** Call `implement`'s Reconcile on the code changed since the feature's spec last
   changed, and compare the statements it induces with the spec's. Take as the Council's edits the statements named
   in its words, and those changed in the spec file since its last commit. When both ends changed, run both ends in
   the loop. When the code induces no statement the spec lacks or contradicts and no statement was edited, tell the
   Council, change nothing, and stop.
4. **Check the edit against what exists.** Send the edit to `spec`'s Ask, and send no Write until the Council has
   answered every question below. Ask the Council and stop, writing no file, when any of these holds:
   - The edit conflicts with another settled statement of the same feature: name both and ask which holds. Check
     other features only after the Council answers.
   - The edit conflicts with a settled statement of another feature: name both and ask which holds.
   - The return says the edit changes the purpose so far that it no longer describes the feature: ask whether to
     update this feature or create a new one, and run `create` if the Council picks a new one.

## The loop for `update`

1. **Explore.** Take each statement the Council edited as approved, and place the rest of its words as `SKILL.md`'s
   first step says. For an edit of the spec, `spec` revises each unsettled statement derived from it and records the
   override; a settled one goes to the Council. For an edit of the implementation, the statements `implement`
   induced go to `spec` for placement, and a purpose or goal among them goes to the Council before the spec gate.
   A conservative edit of the spec changes no code, and a conservative edit of the code runs only the
   implementation gate.
2. **Reconcile, route the criteria down, run `implement`, and carry the verdicts up** run as `SKILL.md` says; the
   fan-out rule applies when the run induces a change of intent.
3. **When a gate fails,** follow [create](create.md#when-a-gate-fails).

## Done when

- **C11.** When the named feature has no spec folder and no implementation, the reply tells the Council, and no
  file changed.
- **C12.** The edit went to `spec`'s Ask before any Write, and when the edit changed the purpose so far that it no
  longer describes the feature, the reply asked whether to update this feature or create a new one and wrote no file.
- **C13.** The reply gives each statement the Council edited, with its state, and what the result does, beside the
  roll-up of each criterion's verdict.
- **C14.** When the code induced no statement the spec lacks or contradicts, the reply says so and the spec files
  are unchanged.
- **C15.** When an edit conflicted with a settled statement of the same feature, the reply put that conflict to
  the Council and asked nothing about another feature's statements until the Council answered, and no settled
  statement changed without the Council's answer.
