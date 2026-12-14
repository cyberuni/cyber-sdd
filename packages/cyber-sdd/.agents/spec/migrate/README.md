# Migrate SDD

A project that had an SDD v1 spec corpus is on SDD v2. (directed, the Council 2026-12-12, migration log S1)

Terms K1 to K11 and K13 are in the parent, [SDD](../README.md). This capability is its own skill, `/migrate-sdd`, a sibling of `/init-sdd` and outside `/sdd:sdd` (migration log S1).

## What

A repository already specified under SDD v1 cannot take a v2 design spec in place. v1 and v2 share the path of a project's design spec, so writing v2 into a directory that still holds the v1 tree hides or destroys the source the move has to read. An open v1 plan is work in flight: blocking the move on it strands the project, and dropping it loses the work. A scenario's steps are not the outcome a later test or eval needs, and deleting the feature file leaves no copy of that text.

This capability moves one project the Council names, in one run, onto v2. (directed, the Council 2026-12-12, O5) It parks a colliding v1 tree before any v2 design spec is written, carries each open plan the Council names across as a checkpoint, hands each capability to the controllers that write v2 specs, accounts for every scenario without translating its steps, and keeps the feature files. The project's own last commit is the cut that removes what v1 still had for that project.

## Key terms

- K20 (directed, the Council 2026-12-12, migration log L4) Project: one v1 project-spec, at whichever of v1's three discovery anchors holds it.
- K15 (directed, the Council 2026-12-12, migration log S2, L4) Colliding tree: a project whose anchor is the path v2 uses for design specs, `<project>/.agents/spec/`. A hoisted tree at `<repo>/.agents/specs/<name>/` is not colliding.
- K16 (directed, the Council 2026-12-12, migration log S2) Park: a colliding tree, moved as a whole to `<project>/.agents/spec-v1/` before any v2 design spec is written, and read from there as the source. That place is outside v1's three discovery anchors.
- K17 (directed, the Council 2026-12-12, migration log S2, L9) Cut: the project's last commit of the move. It deletes the park, or the hoisted tree that stayed in place until then. That commit is when the project leaves v1.
- K18 (directed, the Council 2026-12-12, migration log S3) Open plan: a v1 plan at `.agents/plans/<cr>.plan.md` whose todos are not all completed. A plan whose todos are all completed is not open.
- K21 (directed, the Council 2026-12-12, O2) Named plan: a v1 plan at `.agents/plans/<cr>.plan.md` that the Council names on this run. A run that names only a project names none. v1 records no project on the plan, so the run does not infer one.
- K19 (directed, the Council 2026-12-12, migration log L10, and the checkpoint's required handoff) Handoff: `spec-controller` writes the project's v2 design specs and their readiness rows, and `code-controller` writes the functional specs, the tests, and the eval cases. This capability does not.

## Non-goals

- N8 (directed, the Council 2026-12-12, migration log S1 and R1) `/migrate-sdd` is not a routed word of `/sdd:sdd`. The entry point routes only `save` and `resume`.
- N9 (directed, the Council 2026-12-12, migration log S1 and R2) Moving a v1 corpus is not a mode of `/init-sdd`. Init makes a repository ready, including an empty one.
- N10 (directed, the Council 2026-12-12, migration log S2) No v2 design spec is written into a directory that still holds the v1 tree, and a colliding v1 tree does not stay in place until the cut.
- N11 (directed, the Council 2026-12-12, migration log S3) An open plan does not block the move, is not dropped, and is not left in place by calling `pause-mission`.
- N12 (directed, the Council 2026-12-12, migration log S4) Gherkin steps are not translated into tests or evals, and the feature files are not deleted at the cut.
- N13 (directed, the Council 2026-12-12, migration log L16) v1 `artifact-type` is not how a workflow is chosen, and this capability does not lift a file diff into a truss artifact-set. That lift is still open in truss.
- N14 (directed, the Council 2026-12-12, migration log L10) This capability writes no design spec, no functional spec, no test, no eval, and no `realization.md`, and it does not rewrite implementation code. Those belong to the handoff (K19).
- N15 (directed, the Council 2026-12-12, O5) One run does not move every v1 project in the repository. It moves the one project the Council names.

## Actors

| ID | Actor | Goal |
| --- | --- | --- |
| A1 | the Council | The same A1 as in the parent, [SDD](../README.md). The project they already specified under v1 is on v2, with the work in flight and the scenarios still accounted for (directed, the Council 2026-12-12, migration log S1). |
| A1.1 | the Council | One project that had a v1 spec corpus is on v2, and its v1 tree is no longer the live spec (directed, the Council 2026-12-12, migration log S2, the one-project cut). |
| A1.2 | the Council | An open plan the Council names can be continued after the move, as a checkpoint, and a finished plan the Council names is simply gone. A plan the run does not name stays where it is (directed, the Council 2026-12-12, O2). |
| A5 | a later reader | The old scenario text is still available after the cut, and is not itself a live spec or a suite v2 runs (directed, the Council 2026-12-12, migration log S4). |
| A5.1 | a later reader | Each feature file is kept byte for byte, under the project's v1-features backup, with its old path beneath that folder (directed, the Council 2026-12-12, migration log S4). |

## Use cases

### UC14 — Move one named project onto v2 (A1.1)

- Trigger (directed, the Council 2026-12-12, O5): the Council names one project and asks to move it onto v2.
- Entry node: `named`
- Entry points (directed, migration log S1): skill: `/migrate-sdd` (primary).
- Inputs (directed, migration log S2): the project the Council named, and its v1 tree when it has one.
- Success (directed, migration log S2, L10): the project is on v2. A colliding tree was parked before any v2 design spec was written. The handoff (K19) has produced that project's v2 specs. The cut (K17) has removed the park or the hoisted tree, so the v1 tree is no longer the live spec.
- Extensions:
  - UC14.1 (assumed): the named project has no v1 tree. The Council is told, and nothing is moved.
  - UC14.2 (directed, the Council 2026-12-12, O9): the park already exists and the live tree is gone. The move reads that park and continues.
  - UC14.3 (directed, the Council 2026-12-12, O9): the park already exists and the live tree is still there. The Council is told, and nothing is moved.

### UC15 — Carry the project's plans across the move (A1.2)

- Trigger (directed, the Council 2026-12-12, O2): the move reaches the plans the Council names on the run.
- Entry node: `plans`
- Entry points (directed, migration log S1): skill: `/migrate-sdd` (primary), the same run as UC14.
- Inputs (directed, the Council 2026-12-12, O2): the named plans (K21), if any.
- Success (directed, the Council 2026-12-12, O2): each open named plan is one checkpoint the Council can continue, that plan's transient files are gone, and the move did not leave that plan in place. A named plan whose todos are all completed is gone, with no checkpoint. A plan the run does not name stays where it is.
- Extensions:
  - UC15.1 (directed, the Council 2026-12-12, O2): the Council names no plan. Nothing is converted, nothing is removed, and the move continues.

### UC16 — Keep the feature files (A5.1)

- Trigger (directed, migration log S4): the move accounts for the named project's feature files.
- Entry node: `scen`
- Entry points (directed, migration log S1): skill: `/migrate-sdd` (primary), the same run as UC14.
- Inputs (directed, migration log S4): the project's `.feature` files and the scenarios in them.
- Success (directed, migration log S4): every scenario is accounted for and no step is translated. A code scenario still has the test the scenario-bridge already names. A skill scenario has an eval case authored from the outcome. The byte-for-byte backup of every feature file is the start of the move (R262), and that folder is not a live spec.
- Extensions:
  - UC16.1 (directed, migration log S4, N12): a feature file has no scenario. No test or eval is invented from steps it does not have.

## Decision graph

```mermaid
flowchart TD
  named([The Council names one project])
  named -->|E1: the v1 tree collides and no park exists yet| parkedGone[The project is on v2 and the park is gone]
  named -->|E2: the v1 tree is hoisted and no park exists| hoistedGone[The project is on v2 and the hoisted tree is gone]
  named -->|E3: the project has no v1 tree and no park| told[The Council is told and nothing is moved]
  named -->|E11: the park exists and the live tree is gone| fromPark[The move continues from the existing park]
  named -->|E12: the park exists and the live tree is still there| bothThere[The Council is told and nothing is moved]
```

```mermaid
flowchart TD
  plans([The plans the Council names on the run])
  plans -->|E5: a named plan has unfinished todos| ckpt[That plan is a checkpoint and its files are gone]
  plans -->|E6: a named plan's todos are all completed| planGone[That plan is gone and has no checkpoint]
  plans -->|E7: the Council names no plan| noPlan[No checkpoint is written and no plan is removed]
```

```mermaid
flowchart TD
  scen([A feature file of the named project])
  scen -->|E8: a code scenario| codeKept[Its named test is kept]
  scen -->|E9: a skill scenario| evalKept[An eval case comes from the outcome]
  scen -->|E10: the file has no scenario| fileKept[No test or eval is invented]
```

## Criteria

### UC14

- R245 (directed, the Council 2026-12-12, O5, N15): one run moves the project the Council named and no other project (UC14).
- R246 (directed, migration log S2, K16): when the named project's v1 tree is at the path v2 uses for design specs and `<project>/.agents/spec-v1/` does not already exist, that whole tree is parked there before any v2 design spec is written, and the move reads the tree from there (UC14, E1).
- R247 (directed, migration log S2, K17): after that park, the project's last commit of the move deletes it, and the project is no longer a live v1 spec (UC14, E1).
- R248 (directed, migration log S2, K17): when the named project's v1 tree is hoisted, does not occupy v2's design-spec path, and no park exists, it stays in place until the project's last commit of the move, which deletes it, and the project is no longer a live v1 spec (UC14, E2).
- R249 (directed, migration log L10, K19): on a move that puts the project on v2, `spec-controller` writes the v2 design specs and their readiness rows, `code-controller` writes the functional specs, the tests, and the eval cases, and this capability writes none of them and no `realization.md` (UC14, E1, E2, E11).
- R257 (directed, the Council 2026-12-12, O9): when `<project>/.agents/spec-v1/` already exists and the live tree is gone, the move reads that park as the source and continues (UC14.2, E11).
- R258 (directed, the Council 2026-12-12, O9): when `<project>/.agents/spec-v1/` already exists and the live tree is still there, the Council is told and nothing is moved (UC14.3, E12).
- R250 (assumed, from the outcome: a project that had no v1 corpus is not moved): when the named project has no v1 tree, the Council is told and nothing is moved (UC14.1, E3).

### UC15

- R251 (retired, the Council 2026-12-12 chose O2: a run converts only the plans it names, so this no longer judges every open plan) each open plan becomes one checkpoint the Council can continue, that checkpoint carries the plan's unfinished work as what to do next, the plan's transient files are gone, and the move did not leave the plan in place (UC15, E5).
- R252 (retired, the Council 2026-12-12 chose O2: a run removes only a completed plan it names) a plan whose todos are all completed is gone, and no checkpoint was written for it (UC15, E6).
- R253 (retired, the Council 2026-12-12 chose O2: naming no plan is the case, and v1 records no project on a plan) when the project has no plan, no checkpoint is written for a plan, and the move continues (UC15.1, E7).
- R259 (directed, the Council 2026-12-12, O2, K18, K21): each open named plan becomes one checkpoint the Council can continue, that checkpoint carries the plan's unfinished work as what to do next, the plan's transient files are gone, and the move did not leave that plan in place. An open plan the run does not name stays where it is (UC15, E5).
- R260 (directed, the Council 2026-12-12, O2, K21): a named plan whose todos are all completed is gone, and no checkpoint was written for it. A completed plan the run does not name stays where it is (UC15, E6).
- R261 (directed, the Council 2026-12-12, O2, K21): when the Council names no plan on the run, no checkpoint is written for a plan, no plan is removed, and the move continues (UC15.1, E7).

### UC16

- R254 (directed, migration log S4): a code scenario keeps the test the scenario-bridge already names, and its steps are not translated into a test or an eval (UC16, E8).
- R255 (directed, migration log S4): a skill scenario has an eval case authored from its outcome rather than from its steps (UC16, E9).
- R256 (directed, migration log S4, N12): a feature file with no scenario gets no test and no eval invented for it (UC16.1, E10).
- R262 (directed, the Council 2026-12-12): at the start of the move, before plans and before any controller, every feature file under the v1 source is the same bytes under `<project>/.agents/v1-features/` with its old path beneath that folder (UC14).

## Open questions

None open.

## References

- [SDD](../README.md): the parent. `/migrate-sdd` keeps its own skill, beside [init](../init/README.md), by migration log S1.
- [Migration log](../../../../../.research/sdd-v1-to-v2-migration/log.md): the research for this capability. It covers the idea (a v1 corpus cannot share v2's design-spec path), the feasibility (v1's three anchors, the controllers, and checkpoints), and the prior art that was rejected (migration log R1 and R2). Drafting this spec changed none of S1 to S4 or L16. The Council chose one named project per run on 2026-12-12 (O5), and chose that a run converts only the plans it names (O2).
- ADR-0038: the v2 layout this move lands on (migration log L3). The ledger is not imported (migration log L5).
