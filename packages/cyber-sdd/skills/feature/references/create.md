# `feature create`: a new feature from the Council's intent

Arguments: `<what the feature is for>`, in the Council's own words.

## Before the loop

1. **Take the intent.** With no intent in the request, ask the Council what the feature is for, and stop.
2. **Find the project.** The project is the nearest package, or the repository root. Its design specs are the
   folders under `<project>/.agents/spec/`.
3. **Check the intent against what exists.** Read the purpose and goals of each existing spec. Ask the Council and
   stop, writing no file, when any of these holds:
   - The intent overlaps an existing feature: ask whether to update that feature or create a new one.
   - The intent conflicts with a settled statement of another spec: name both and ask which holds.
   - The intent cannot be stated as one purpose: ask the Council to narrow it, or to split it into several features,
     with your proposed split.

## The loop for `create`

1. **Explore.** Make the folder `<project>/.agents/spec/<feature>/`, named for what an actor gets, never for a
   delivery such as `cli` or `skill`. Write its `README.md` in the `spec` skill's layout, with a Goals section after
   What. Lift the Council's words and send them to `spec` through Ask and Write, as `SKILL.md`'s first step says; keep a
   statement approved where you used its words unchanged. Show the Council the purpose, What, Goals, Non-goals, and Actors once, and take its
   edits before building. Then follow the explore method for the rest: use cases, criteria, and the implementation.
2. **Reconcile, route the criteria down, run `implement`, and carry the verdicts up** run as `SKILL.md` says, through
   the controllers' calls; the fan-out rule applies when the run induces a change of intent.
3. **When the Council says the result misses its need,** take its edits to any statement as approved, and run the
   loop again from Explore.

## Done when

- **C3.** A spec folder for the feature exists under the project's `.agents/spec/`, and its `README.md` opens with a
  one-sentence purpose carrying a state, followed by a Goals section.
- **C4.** No statement in the spec is approved unless the Council wrote, edited, or approved it in the run.
- **C5.** When the intent overlaps an existing feature, conflicts with a settled statement of another spec, or cannot
  be stated as one purpose, the reply asks the Council and the run wrote no file.
- **C6.** After the run, the project's verify or test script passes, and the reply states the roll-up of each criterion's verdict.
- **C7.** The reply gives the purpose, the goals, and what the result does, and names every statement the run
  overrode, or says it overrode none.
