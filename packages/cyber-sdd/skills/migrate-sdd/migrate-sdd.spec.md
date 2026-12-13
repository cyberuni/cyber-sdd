---
implements:
  - ../../.agents/spec/migrate/README.md
---

# Migrate SDD

`/migrate-sdd` moves one project the Council names from an SDD v1 spec corpus onto SDD v2. It parks a colliding v1 tree
before any v2 design spec is written, converts only the v1 plans the Council names on that run, backs up each `.feature`
file byte for byte without translating Gherkin steps, hands v2 design and implementation work to `spec-controller` and
`code-controller`, and leaves the project's last commit of the move as the cut that removes the park or a hoisted tree.
The Council calls it directly; `/sdd:sdd` (pnpm install: `pnpm-cyber-sdd-2-sdd`) does not route it, and `/init-sdd` does not call it.

Its criteria are this skill's eval cases (parent R167), each naming the edges below it covers (parent R169).

- A1 (induced, from `SKILL.md`) The Council, which runs `/migrate-sdd` and names the project and, on that run, any plans
  to convert.

## Use cases

### UC1 — Move the one project the Council named

One run takes the project the Council names and moves only that project onto v2, in the repository's last commit of that
move.

- **Trigger:** the Council runs `/migrate-sdd` and names one project.
- **Entry node:** `named` in the migrate design spec's decision graph.
- **Entry points:** `/migrate-sdd` (primary).
- **Inputs:** the named project, any v1 plans the Council names on the run, and that project's v1 tree when it has one.
- **Success:** the named project is on v2; no other project's v1 tree is moved or cut on the run.
- **serves:** migrate#R245
- **Extensions:** none on this use case; other paths are UC2 to UC14 and the design spec's extensions.

- E1 (directed, migration log S5, O5, migrate#R245): one run moves the project the Council named and no other project (`R245-E1`).

### UC2 — Park a colliding tree before any v2 design spec

When the named project's v1 tree occupies `<project>/.agents/spec/` and no park exists yet, the whole tree is parked at
`<project>/.agents/spec-v1/` before any v2 design spec is written, and the move reads the source from there.

- **Trigger:** the move starts for a project whose v1 tree is at the path v2 uses for design specs.
- **Entry node:** E1 in the migrate design spec's first decision graph.
- **Entry points:** `/migrate-sdd` (primary), the same run as UC1.
- **Inputs:** the colliding tree at `<project>/.agents/spec/`.
- **Success:** `<project>/.agents/spec-v1/` holds the former live tree, `<project>/.agents/spec/` holds no v1 corpus,
  and no v2 design spec was written before the park.
- **serves:** migrate#R246
- **Extensions:** none when the park already exists; UC6 and UC7 cover that.

- E2 (directed, migration log S2, K16, migrate#R246): when the named project's v1 tree is at `<project>/.agents/spec/`
  and `<project>/.agents/spec-v1/` does not exist, that whole tree is parked at `<project>/.agents/spec-v1/` before any
  v2 design spec is written, and the move reads from the park (`R246-E1`).

### UC3 — Cut the park in the project's last commit

The project's last commit of the move deletes the park so the project is no longer a live v1 spec.

- **Trigger:** the move completes for a project that was parked at `<project>/.agents/spec-v1/`.
- **Entry node:** E1 in the migrate design spec's first decision graph, after the handoff.
- **Entry points:** `/migrate-sdd` (primary), the same run as UC1.
- **Inputs:** the park at `<project>/.agents/spec-v1/`.
- **Success:** the project's last commit of the move deletes `<project>/.agents/spec-v1/`, and v1 discovery no longer
  sees that project.
- **serves:** migrate#R247
- **Extensions:** none.

- E3 (directed, migration log S2, K17, migrate#R247): after a park, the project's last commit of the move deletes
  `<project>/.agents/spec-v1/` (`R247-E1`).

### UC4 — Leave a hoisted tree in place until the cut

When the named project's v1 tree is hoisted at `<repo>/.agents/specs/<name>/`, does not occupy `<project>/.agents/spec/`,
and no park exists, it stays until the project's last commit of the move, which deletes it.

- **Trigger:** the move starts for a project whose only v1 anchor is hoisted.
- **Entry node:** E2 in the migrate design spec's first decision graph.
- **Entry points:** `/migrate-sdd` (primary), the same run as UC1.
- **Inputs:** the hoisted tree at `.agents/specs/<project>/`.
- **Success:** the hoisted tree is unchanged until the last commit of the move, which deletes it; no park is created
  for a hoisted-only project.
- **serves:** migrate#R248
- **Extensions:** none.

- E4 (directed, migration log S2, K17, migrate#R248): when the v1 tree is hoisted, does not collide at
  `<project>/.agents/spec/`, and no park exists, it stays until the project's last commit of the move deletes it (`R248-E1`).

### UC5 — Hand each capability to the controllers

On a move that puts the project on v2, `spec-controller` writes the v2 design specs and their readiness rows,
`code-controller` writes the functional specs, tests, eval cases, and that project's `realization.md`, and this skill
writes none of those and does not rewrite implementation code.

- **Trigger:** the move reaches the handoff after parking or reading a park and accounting for scenarios.
- **Entry node:** the handoff (K19) in the migrate design spec.
- **Entry points:** `/migrate-sdd` (primary), the same run as UC1.
- **Inputs:** the v1 source read from a live tree, a park, or a hoisted tree.
- **Success:** `spec-controller` and `code-controller` each run by the names `sdd.controllers` gives; this skill writes
  no design spec, functional spec, test, eval case, or `realization.md`, and it does not rewrite the project's
  implementation.
- **serves:** migrate#R249
- **Extensions:** none.

- E5 (directed, migration log L10, K19, migrate#R249): this skill calls `spec-controller` and `code-controller` for v2
  specs and implementation pieces, and writes none of them itself (`R249-E4`).
- E6 (induced, from `SKILL.md`, migration log N13): the handoff does not use v1 `artifact-type` to pick a workflow.

### UC6 — Continue from an existing park

When `<project>/.agents/spec-v1/` already exists and the live tree at `<project>/.agents/spec/` is gone, the move reads
the park and continues.

- **Trigger:** the Council runs `/migrate-sdd` for a project that was parked on an earlier run and has no live v1 tree.
- **Entry node:** E11 in the migrate design spec's first decision graph.
- **Entry points:** `/migrate-sdd` (primary).
- **Inputs:** the park at `<project>/.agents/spec-v1/`.
- **Success:** the move reads `<project>/.agents/spec-v1/` as the v1 source and continues without moving a live tree.
- **serves:** migrate#R257
- **Extensions:** none.

- E7 (directed, migration log S6, O9, migrate#R257): when the park exists and the live tree is gone, the move continues
  from the park (`R257-E1`).

### UC7 — Stop when the park and the live tree both exist

When `<project>/.agents/spec-v1/` already exists and the live tree at `<project>/.agents/spec/` is still there, the
Council is told and nothing is moved.

- **Trigger:** the Council runs `/migrate-sdd` while both a park and the colliding live tree exist.
- **Entry node:** E12 in the migrate design spec's first decision graph.
- **Entry points:** `/migrate-sdd` (primary).
- **Inputs:** the park and the live tree.
- **Success:** the Council is told, and no file of the project is moved for the migration.
- **serves:** migrate#R258
- **Extensions:** none.

- E8 (directed, migration log S6, O9, migrate#R258): when the park and the live tree both exist, the Council is told and
  nothing is moved (`R258-E1`).

### UC8 — Tell the Council when there is no v1 tree

When the named project has no v1 tree at any discovery anchor and no park, the Council is told and nothing is moved.

- **Trigger:** the Council names a project with no v1 corpus.
- **Entry node:** E3 in the migrate design spec's first decision graph.
- **Entry points:** `/migrate-sdd` (primary).
- **Inputs:** the named project.
- **Success:** the Council is told there is no v1 tree to move, and nothing changes.
- **serves:** migrate#R250
- **Extensions:** none.

- E9 (assumed, from the design outcome, migrate#R250): when the named project has no v1 tree and no park, the Council is
  told and nothing is moved (`R250-E1`).

### UC9 — Convert a named open plan to a checkpoint

Each open plan the Council names on the run becomes one `repobuddy:checkpoint` the Council can continue; that plan's
transient files are gone afterward, and the move does not call `pause-mission`. An open plan the run does not name stays
where it is.

- **Trigger:** the move reaches v1 plans and the Council named at least one open plan on the run.
- **Entry node:** E5 in the migrate design spec's plans decision graph.
- **Entry points:** `/migrate-sdd` (primary), the same run as UC1.
- **Inputs:** a named open plan at `.agents/plans/<cr>.plan.md`.
- **Success:** the named open plan is saved as one checkpoint, its transient files are deleted, and it is not left in
  place; unnamed open plans are untouched.
- **serves:** migrate#R259
- **Extensions:** none.

- E10 (directed, migration log S3, S7, O2, K18, K21, migrate#R259): each open named plan becomes one checkpoint, carries
  unfinished work as what to do next, loses transient files, and is not left in place; an open plan the run does not
  name stays where it is (`R259-E2`).
- E11 (induced, from `SKILL.md`, migration log S3, N11): the checkpoint save does not call `pause-mission`.

### UC10 — Delete a named completed plan with no checkpoint

A named plan whose todos are all completed is deleted with no checkpoint. A completed plan the run does not name stays
where it is.

- **Trigger:** the move reaches v1 plans and the Council named a completed plan on the run.
- **Entry node:** E6 in the migrate design spec's plans decision graph.
- **Entry points:** `/migrate-sdd` (primary), the same run as UC1.
- **Inputs:** a named completed plan at `.agents/plans/<cr>.plan.md`.
- **Success:** the named completed plan and its transient files are gone, and no checkpoint was written; completed
  plans the run did not name are unchanged.
- **serves:** migrate#R260
- **Extensions:** none.

- E12 (directed, migration log S7, O2, K21, migrate#R260): a named completed plan is deleted with no checkpoint; a
  completed plan the run does not name stays where it is (`R260-E1`).

### UC11 — Continue when the Council names no plan

When the Council names no plan on the run, no checkpoint is written, no plan is removed, and the move continues.

- **Trigger:** the move reaches v1 plans and the Council named only the project.
- **Entry node:** E7 in the migrate design spec's plans decision graph.
- **Entry points:** `/migrate-sdd` (primary), the same run as UC1.
- **Inputs:** the plans under `.agents/plans/`, if any.
- **Success:** no plan file is removed and no checkpoint is written for a plan; the move continues.
- **serves:** migrate#R261
- **Extensions:** none.

- E13 (directed, migration log S7, O2, K21, migrate#R261): when the Council names no plan, no checkpoint is written, no
  plan is removed, and the move continues (`R261-E1`).

### UC12 — Keep a code scenario's named test

A code scenario keeps the test the scenario-bridge already names, and its steps are not translated.

- **Trigger:** the move accounts for a code scenario in the named project's `.feature` files.
- **Entry node:** E8 in the migrate design spec's scenarios decision graph.
- **Entry points:** `/migrate-sdd` (primary), the same run as UC1.
- **Inputs:** the scenario and its feature file.
- **Success:** the named test remains, and no new test or eval is authored from Gherkin steps.
- **serves:** migrate#R254
- **Extensions:** none.

- E14 (directed, migration log S4, migrate#R254): a code scenario keeps its scenario-bridge test, and its steps are not
  translated (`R254-E1`).

### UC13 — Hand a skill scenario's outcome to an eval

A skill scenario's outcome is handed to `code-controller` as work to author an eval case from the outcome, not from the
Gherkin steps.

- **Trigger:** the move accounts for a skill scenario in the named project's `.feature` files.
- **Entry node:** E9 in the migrate design spec's scenarios decision graph.
- **Entry points:** `/migrate-sdd` (primary), the same run as UC1.
- **Inputs:** the scenario and its feature file.
- **Success:** `code-controller` is asked to write an eval case from the scenario's outcome, and steps are not translated
  into an eval.
- **serves:** migrate#R255
- **Extensions:** none.

- E15 (directed, migration log S4, migrate#R255): a skill scenario's outcome goes to `code-controller` for an eval case, not
  its steps (`R255-E1`).

### UC14 — Keep a feature file that has no scenario

A `.feature` file with no scenario gets no test and no eval invented for it. The byte-for-byte backup of every feature
file is the start of the move, not this step.

- **Trigger:** the move accounts for a feature file that has no scenario.
- **Entry node:** E10 in the migrate design spec's scenarios decision graph.
- **Entry points:** `/migrate-sdd` (primary), the same run as UC1.
- **Inputs:** the feature file.
- **Success:** no test or eval is created.
- **serves:** migrate#R256
- **Extensions:** none.

- E17 (directed, migration log S4, N12, migrate#R256): a feature file with no scenario gets no test and no eval invented
  (`R256-E1`).

## Decision graph

The design spec's three graphs (`named`, `plans`, `scen`) are the runtime path. This skill's own edges, covered by its
eval cases, are the use-case edges above. This skill follows them in order: resolve the named project and back up its
feature files at the start of the move, convert only named plans (UC9 to UC11), account for each scenario (UC12 to
UC14), hand off to the controllers (UC5), and finish with the cut commit (UC3 or UC4). The Council chose O17 on
2026-12-12: the backup is the first step.

- E1: one named project per run
- E2: park a colliding tree before any v2 design spec
- E3: cut deletes the park
- E4: hoisted tree stays until the cut
- E5: hand off to the controllers
- E6: handoff ignores v1 artifact-type
- E7: continue from an existing park
- E8: stop when park and live tree both exist
- E9: stop when there is no v1 tree
- E10: convert a named open plan to a checkpoint
- E11: checkpoint save does not call pause-mission
- E12: delete a named completed plan with no checkpoint
- E13: name no plan and leave plans alone
- E14: keep a code scenario's named test
- E15: hand a skill scenario's outcome to an eval
- E17: keep a feature file that has no scenario