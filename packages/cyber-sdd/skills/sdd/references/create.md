<!-- ail 0.1; depends: ../SKILL.md#steps, ../SKILL.md#done-when, update.md -->

# A new feature from the Council's intent

Read when the controllers' returns show the intent asks for a feature the project does not have, as in "add a command
that archives merged branches".

## Before any Write

1. **Take the intent.** With no intent in the request, ask the Council what the feature is for, and stop.
2. **Find the project.** Run `node <this skill's folder>/scripts/rules.mjs project`: it prints the project's folder as `root`, or the folders to pick from as `projects`. With several, ask the Council which, and stop. With none, the project is the nearest package, or the repository root. Its feature specs are the
   folders under `<project>/.agents/spec/`, and its root project spec is `spec.md` or `README.md` in that folder.
3. **Check the intent against what exists.** Read `spec-controller`'s return on the Ask, and send no Write until the Council
   has answered every question below. Ask the Council and stop, writing no file, when any of these holds:
   - The project has no root project spec, also when `.agents/spec/` holds feature folders of an older form: ask
     whether to create it, with a proposed one-sentence purpose of the project (`sdd.spec.md` E170). When `project`
     printed `places`, ask in the same question where it goes, offering each of them and nothing else,
     unless the request already names a folder; a folder the Council names unasked is used, offered or not (E179). On yes, send its Write to `spec-controller` before the
     feature's, naming the chosen folder; a folder that does not exist or is outside the repository is said so, and
     asked again.
   - `project` printed `unreadable` and no folder was named: tell the Council the file, and create no root project
     spec.
   - The return names an overlapping feature: ask whether to update that feature or create a new one (`sdd.spec.md`
     E35).
   - The intent conflicts with a settled statement of another spec: name both and ask which holds (E36).
   - The return says the intent states no single purpose: ask the Council to narrow it, or to split it into several
     features, with your proposed split from the purposes the return lists (E37).

## Write the spec

1. **Place the words.** Make the folder `<project>/.agents/spec/<feature>/`, named for what an actor gets, never for
   a delivery such as `cli` or `skill`. Send `spec-controller` the Write of its `spec.md`, in the `spec-controller` skill's layout, its
   Goals section included; write no spec file yourself. Send the Council's words to `spec-controller` as `SKILL.md`'s step 5
   says. Do not stop to show the purpose, goals, or
   actors before building: ask only what `spec-controller` returns for the Council, such as a purpose or non-goal the
   Council's words do not state. Take any edit the Council makes in the spec itself as approved.
2. **Write the rest of the spec** as the explore method says: use cases and criteria, through `spec-controller`. When the method
   says to build, run the workflows as `SKILL.md`'s steps 6 and 7 say, once the `Ready:` call returns the spec ready
   (E38, E142); a build-along runs no workflow (E145).

## When the Council says the result misses its need

Take its edits to any statement in the spec itself as approved. When every criterion passed, send the repair to `spec-controller`'s Write first
(E39), send `Ready:`, and, once it returns the spec ready, run `implement-workflow` with only the references to the
criteria `spec-controller`'s Write returns as added or changed (E40, E142); with
none returned, run no workflow for this miss (E41). When a criterion did not pass, place the Council's words as
`SKILL.md`'s step 5 says, and run them, with each statement it edited as approved, as an [update](update.md) of the
feature (E42).

## Done when

- **C3.** A spec folder for the feature exists under the project's `.agents/spec/`, and its `spec.md` opens with a
  one-sentence purpose carrying a state, followed by a Goals section.
- **C4.** No statement in the spec is approved unless the Council wrote, edited, or approved it in the run.
- **C82.** In a project with no root project spec, the reply asked the Council whether to create one, with a proposed
  purpose, and the run wrote no file before the answer.
- **C5.** When the intent overlaps an existing feature, conflicts with a settled statement of another spec, or cannot
  be stated as one purpose, the reply asks the Council and the run wrote no file.
- **C6.** After the run, the project's verify or test script passes, and the reply states each criterion's verdict.
- **C7.** The reply gives the purpose, the goals, and what the result does, and names every statement the run
  overrode, or says it overrode none.
- **C8.** A new feature's intent went to `spec-controller`'s Ask before any Write, and when the return named an overlap or no
  single purpose, the reply asked the Council to choose and the run wrote no file.
- **C9.** When a created feature missed its need with every criterion passed, `spec-controller` was sent the repair first, and
  `code-controller` was sent no Write for that miss without a changed criterion.
