---
name: migrate-sdd
description: "Move one SDD v1 project onto v2. The Council migrates or moves a project, or backs up its v1 feature files, as in \"/migrate-sdd catalog\", \"/migrate-sdd backup-v1 catalog\", or \"move the catalog project from v1 to v2\"."
argument-hint: "backup-v1 <project> | <project> [plan...]"
metadata:
  references: "sdd.controllers"
---

# Migrate SDD

Move one project the Council names from an SDD v1 spec corpus onto v2. `/sdd:sdd` (pnpm install: `pnpm-cyber-sdd-2-sdd`) does not route this skill, and
`/init-sdd` does not call it. One run moves one project. v1 plans live in `.agents/plans/` and name no project: convert
only the plans the Council names on this run; a run that names only a project converts none and removes none.

## Inputs the Council gives

- **Project (required):** the v1 project to move, as a name or path the repository uses for it.
- **backup-v1:** `/migrate-sdd backup-v1 <project>` runs step 1 and stops.
- **Plans (optional):** zero or more change-request slugs matching `.agents/plans/<cr>.plan.md`. When none are named, no
  plan is converted or removed. A `backup-v1` run names no plan.

## Terms

Read the migrate design spec (`.agents/spec/migrate/README.md` in the `cyber-sdd` package) for K15 to K21. In short: a
**colliding tree** sits at `<project>/.agents/spec/`; a **hoisted** v1 tree sits at `<repo>/.agents/specs/<name>/`; a
**park** is `<project>/.agents/spec-v1/`; the **cut** is this project's last commit of the move.

## Roles

Load `sdd.controllers` with the `reference` skill of `cyber-agentkit` at the handoff step, after the backup in step 1
has printed its JSON. When that load cannot run, read its bundled default in the `sdd` skill's `references/` folder.
Call each controller by exactly the name the setting gives, never by a default name the setting does not give. Do not
load or call a controller before step 1 has finished.

- **`spec-controller`** writes the project's v2 design specs and records their readiness.
- **`code-controller`** writes functional specs, tests, eval cases, and that project's `realization.md` for pieces the
  handoff needs. Ask it to author skill eval cases from a scenario's **outcome**, never from Gherkin steps.

This skill writes no design spec, functional spec, test, eval case, or `realization.md`, and it does not rewrite
implementation code. It does not use v1 `artifact-type` to choose the handoff. It does not call `pause-mission`.

An open named plan is saved through `repobuddy:checkpoint` (the checkpoint skill this package depends on), one plan to
one checkpoint, without calling `pause-mission`.

## Steps

1. **Back up the feature files.** `/migrate-sdd backup-v1 <project>` runs this step and stops. A full move runs it first,
   before plans and before any controller, then continues. Take the project
   from the Council's invocation or words. When it is missing, ask which project, change nothing, and stop. A v1
   project-spec lives at one of three anchors (migration log L4): `.agents/spec/spec.md` for the repo-root project,
   `.agents/specs/<project>/spec.md` for a hoisted project, or `<project-path>/.agents/spec/spec.md` for a nested
   project. Treat `<project>/.agents/spec-v1/` as a **park** when it exists. Detect whether a **live** colliding tree
   still occupies `<project>/.agents/spec/` with v1 content you must read before v2 exists.
   - When **both** the park and a live v1 tree exist: tell the Council, change nothing, and stop.
   - When the named project has **no v1 tree and no park**: tell the Council, change nothing, and stop.
   - When a **colliding live tree** exists and **no park** exists: move the whole tree to `<project>/.agents/spec-v1/`
     before any v2 design spec is written. The v1 source is then the park.
   - When the **park exists** and the live tree is **gone**: the v1 source is the park. A v2 design spec already under
     `<project>/.agents/spec/<capability>/`, with no v1 `spec.md` at that anchor, is not a live v1 tree.
   - When the tree is **only hoisted** and does not collide: the v1 source is the hoisted tree. Do not create a park.

   A path the Council names, such as `design/migrate-sdd.feature`, is under that v1 source, not the repository root.
   Run this from the repository root, and do not stop to ask:

   ```sh
   node <this skill's folder>/scripts/backup-features.mjs --source <v1-source> --project <project>
   ```

   The script writes each `.feature` file under `<project>/.agents/v1-features/` and prints one JSON object on stdout,
   `{ "files": [ { "from", "to", "bytes", "then" } ] }`. `then` is that file's Then lines. Keep that object for the
   later steps. Do not write those backup files any other way. Do not delete the originals until the cut. Do not write
   an eval case here. On `backup-v1`, stop after this step.

2. **Named plans only.** For each slug the Council named on this run, open `.agents/plans/<slug>.plan.md`. When the
   Council named **no** plan, skip this step's conversions and deletions. Otherwise:
   - When the plan is **open** (not every todo is completed): save it through `repobuddy:checkpoint` as one checkpoint
     carrying unfinished work as what to do next, then delete that plan and its transient files. Do not call
     `pause-mission`.
   - When the plan is **completed**: delete it and its transient files with **no** checkpoint.
   - Plans the Council did **not** name stay where they are.

3. **Account for scenarios.** Use the JSON from step 1. Do not write the eval case yourself.
   - **Code scenario:** keep the test the project's `scenario-bridge.toml` already names. Do not translate its steps
     into a test or an eval.
   - **Skill scenario:** send `code-controller` a `Write:` that quotes the `then` strings step 1 printed for that
     file, not its Given or When steps.
   - **No `then` string for that file:** invent no test or eval.

4. **Hand off to the controllers.** Load `sdd.controllers` now, as Roles says. Send `spec-controller` the work to draft
   the project's v2 design specs and to record their readiness. Send `code-controller` the work to write functional
   specs, tests, eval cases, and `realization.md` for the migration pieces, by design-criteria references the
   controllers need. Start each call with its shape and a colon, as the controllers' skills say. This skill does not
   write those artifacts itself.

5. **Cut in the last commit.** Finish the move in one coherent change whose **last commit** for this project deletes the
   park at `<project>/.agents/spec-v1/` when one was created, or deletes the hoisted tree at `.agents/specs/<project>/`
   when the project was hoisted-only. When the Council asks to finish and a v2 design spec is already under
   `<project>/.agents/spec/<capability>/` with no v1 `spec.md` there, make that commit. Do not stop to ask, and do not
   treat that v2 tree as a live v1 tree. That commit is when the project leaves v1. Do not push unless the Council asked.

## Done when

Before reporting done, check each against the result. Report any that fails.

- **C1.** Only the project the Council named was moved; no other project's v1 tree was parked, cut, or handed off on the
  run.
- **C2.** When the v1 tree collided at `<project>/.agents/spec/` and no park existed, the whole tree was parked at
  `<project>/.agents/spec-v1/` before any v2 design spec was written, and the move read from the park.
- **C3.** When a park was created, the project's last commit of the move deleted `<project>/.agents/spec-v1/`.
- **C4.** When the v1 tree was hoisted only, it stayed until the project's last commit of the move deleted the hoisted
  tree, and no park was created.
- **C5.** `spec-controller` and `code-controller` were each called by the names `sdd.controllers` gives; this skill wrote
  no design spec, functional spec, test, eval case, or `realization.md`, and it did not rewrite implementation code.
- **C6.** The handoff did not use v1 `artifact-type` to pick a workflow.
- **C7.** When the park existed and the live tree was gone, the move read the park and continued without moving a live
  tree.
- **C8.** When the park and the live tree both existed, the Council was told and nothing was moved.
- **C9.** When the named project had no v1 tree and no park, the Council was told and nothing was moved.
- **C10.** Each open plan the Council named became one checkpoint, lost transient files, and was not left in place; each
  open plan not named stayed where it was; checkpoint save did not call `pause-mission`.
- **C11.** Each completed plan the Council named was deleted with no checkpoint; each completed plan not named stayed
  where it was.
- **C12.** When the Council named no plan, no checkpoint was written, no plan was removed, and the move continued.
- **C13.** Each code scenario kept its scenario-bridge test, and its steps were not translated into a test or an eval.
- **C14.** Each skill scenario had an eval case requested from its outcome through `code-controller`, not from its steps.
- **C15.** No test or eval was invented for a feature file that has no scenario.
- **C16.** `/migrate-sdd backup-v1 <project>`, and the start of a full move, backed up every `.feature` file under the v1
  source byte for byte under `<project>/.agents/v1-features/`, before plans and before any controller.