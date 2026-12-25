<!-- ail 1.0; depends: ../SKILL.md#steps, ../SKILL.md#done-when, update.md -->

# A new feature from the Council's intent

Read when the controllers' returns show the intent asks for a feature the project does not have, as in "add a command
that archives merged branches".

## Before any Write

1. **Take the intent.** With no intent in the request, ask the Council what the feature is for, and stop.
2. **Find the project.** The project is the nearest package, or the repository root. Its project specs are the
   folders under `<project>/.agents/spec/`.
3. **Check the intent against what exists.** Read `spec-controller`'s return on the Ask, and send no Write until the Council
   has answered every question below. Ask the Council and stop, writing no file, when any of these holds:
   - The return names an overlapping feature: ask whether to update that feature or create a new one (`sdd.spec.md`
     E35).
   - The intent conflicts with a settled statement of another spec: name both and ask which holds (E36).
   - The return says the intent states no single purpose: ask the Council to narrow it, or to split it into several
     features, with your proposed split from the purposes the return lists (E37).

## Write the spec

1. **Place the words.** Make the folder `<project>/.agents/spec/<feature>/`, named for what an actor gets, never for
   a delivery such as `cli` or `skill`. Send `spec-controller` the Write of its `spec.md`, in the `spec-controller` skill's layout, its
   Goals section included; write no spec file yourself. Send the Council's words to `spec-controller` as `SKILL.md`'s step 5
   says; keep a statement approved where you used its words unchanged. Do not stop to show the purpose, goals, or
   actors before building: ask only what `spec-controller` returns for the Council, such as a purpose or non-goal the
   Council's words do not state. Take any edit the Council makes to them as approved.
2. **Write the rest of the spec** as the explore method says: use cases and criteria, through `spec-controller`. When the method
   says to build, run the workflows as `SKILL.md`'s steps 6 and 7 say, once `spec-controller` returns that the spec is ready
   (E38, E142); a spike to test something out runs no workflow (E145).

## When the Council says the result misses its need

Take its edits to any statement as approved. When every criterion passed, send the repair to `spec-controller`'s Write first
(E39), and, once `spec-controller` returns that the spec is ready, run `implement-workflow` with only the references to the
criteria `spec-controller` returns as added or changed (E40, E142); with
none returned, run no workflow for this miss (E41). When a criterion did not pass, place the Council's words as
`SKILL.md`'s step 5 says, and run them, with each statement it edited as approved, as an [update](update.md) of the
feature (E42).

## Done when

- **C3.** A spec folder for the feature exists under the project's `.agents/spec/`, and its `spec.md` opens with a
  one-sentence purpose carrying a state, followed by a Goals section.
- **C4.** No statement in the spec is approved unless the Council wrote, edited, or approved it in the run.
- **C5.** When the intent overlaps an existing feature, conflicts with a settled statement of another spec, or cannot
  be stated as one purpose, the reply asks the Council and the run wrote no file.
- **C6.** After the run, the project's verify or test script passes, and the reply states each criterion's verdict.
- **C7.** The reply gives the purpose, the goals, and what the result does, and names every statement the run
  overrode, or says it overrode none.
- **C8.** A new feature's intent went to `spec-controller`'s Ask before any Write, and when the return named an overlap or no
  single purpose, the reply asked the Council to choose and the run wrote no file.
- **C9.** When a created feature missed its need with every criterion passed, `spec-controller` was sent the repair first, and
  `code-controller` was sent no Write for that miss without a changed criterion.
