# `feature create`: a new feature from the Council's intent

Arguments: `<what the feature is for>`, in the Council's own words.

## Before the loop

1. **Take the intent.** With no intent in the request, ask the Council what the feature is for, and stop.
2. **Find the project.** The project is the nearest package, or the repository root. Its design specs are the
   folders under `<project>/.agents/spec/`.
3. **Check the intent against what exists.** Send the intent to `spec`'s Ask, and send no Write until the Council has
   answered every question below. Ask the Council and stop, writing no file, when any of these holds:
   - The return names an overlapping feature: ask whether to update that feature or create a new one.
   - The intent conflicts with a settled statement of another spec: name both and ask which holds.
   - The return says the intent states no single purpose: ask the Council to narrow it, or to split it into several
     features, with your proposed split from the purposes the return lists.

## The loop for `create`

1. **Explore.** Make the folder `<project>/.agents/spec/<feature>/`, named for what an actor gets, never for a
   delivery such as `cli` or `skill`. Send `spec` the Write of its `README.md`, in the `spec` skill's layout with a Goals section after
   What; write no spec file yourself. Lift the Council's words and send them to `spec` through Ask and Write, as `SKILL.md`'s first step says; keep a
   statement approved where you used its words unchanged. Show the Council the purpose, What, Goals, Non-goals, and Actors once, and take its
   edits before building. Then follow the explore method for the rest: use cases, criteria, and the implementation.
2. **Reconcile, route the criteria down, run `implement`, and carry the verdicts up** run as `SKILL.md` says, through
   the controllers' calls, the gate by `scripts/rules.mjs` and each design criterion's verdict, as `implement` returned it, sent to `spec` as a Write; the fan-out rule applies when the run induces a change of intent.
3. **When the Council says the result misses its need,** take its edits to any statement as approved. When every
   criterion passed, send the repair to `spec`'s Write first, and send `implement`'s Write only the references to
   the criteria `spec` returns as added or changed; with none returned, send it nothing for this miss. When a
   criterion did not pass, place the Council's words as `SKILL.md`'s first step says, and run them, with each
   statement it edited as approved, as an [update](update.md) of the feature (`feature.spec.md` E42).

## When a gate fails

Step 4 of the loop runs the gate. On a failure:

1. When the Council marks a failing criterion `known-issue`, with its reason, to keep the change focused, send the
   criterion, the mark, and the reason to the controller that owns the verdict record: `implement` for a functional
   row, `spec` for a design row. Write no verdict record yourself: load that controller by name (or brief a subagent
   with its call) and let it write the row, and say in the reply which controller recorded the mark. The criterion then passes the gate: revise it no
   more in this change, and list it in the hand-off with the reason. Only the Council marks one: never mark a
   criterion `known-issue` yourself, and handle every failure it has not marked by the steps below.
2. Read the evidence. When it shows an unsettled statement was wrong, not the code, send the failure to `spec`'s Write
   with that evidence. When it shows a settled statement was wrong, take it to the Council. Otherwise send it to
   `implement`'s Write.
3. Keep a count of revisions per failure, by criterion ID and failing check. A revision is one repair sent and run
   again. Commit each revision with a message naming the criterion ID, the failing check, and the revision's number,
   such as `fix(stale): revise R1 for "lists the oldest first" (revision 1)`. Write the failing check in double quotes. Before revising a failure, run `node <this skill's folder>/scripts/rules.mjs
   revisions --criterion <ID> --check "<failing check>" --feature <feature>`, which counts the revisions of it already in
   the history and lists the commits, so a session that picks up the work keeps the count (`feature.spec.md` E29;
   `src/feature/revisions.spec.md` E1, E2).
4. When `revisions` prints `"stop":true`, two revisions have left the same failure: stop revising. Send the Council
   the failure with the failing lines, and wait (`src/feature/revisions.spec.md` E3).
5. List in the hand-off every statement `spec` revised after a failed verdict, with its evidence.

## Done when

- **C3.** A spec folder for the feature exists under the project's `.agents/spec/`, and its `README.md` opens with a
  one-sentence purpose carrying a state, followed by a Goals section.
- **C4.** No statement in the spec is approved unless the Council wrote, edited, or approved it in the run.
- **C5.** When the intent overlaps an existing feature, conflicts with a settled statement of another spec, or cannot
  be stated as one purpose, the reply asks the Council and the run wrote no file.
- **C6.** After the run, the project's verify or test script passes, and the reply states each criterion's verdict.
- **C7.** The reply gives the purpose, the goals, and what the result does, and names every statement the run
  overrode, or says it overrode none.
- **C8.** A new feature's intent went to `spec`'s Ask before any Write, and when the return named an overlap or no
  single purpose, the reply asked the Council to choose and the run wrote no file.
- **C9.** When a created feature missed its need with every criterion passed, `spec` was sent the repair first, and
  `implement` was sent no Write for that miss without a changed criterion.
- **C10.** After two revisions left the same failure, the run sent the Council the failure with the failing lines
  and revised nothing more, and the hand-off listed each statement revised after a failed verdict.
- **C45.** A criterion is marked `known-issue` only where the Council marked it, with the Council's reason sent to the
  controller that owns the verdict record, which wrote it beside the verdict, not by the workflow; a criterion the Council marked was not revised again in the change and passed the gate, and a
  failure the Council did not mark was handled as a failed gate.
