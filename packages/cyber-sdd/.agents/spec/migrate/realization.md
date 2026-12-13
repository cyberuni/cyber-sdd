# Realization: migrate

The realization of the [migrate](README.md) design spec: for each design criterion, a collaboration graph over the pieces that carry it out. Each section is one design criterion, joined by its key `migrate#R<n>`. Each line is one edge. The edges are induced from the split, so each state is `induced`.

The new piece is the skill `migrate-sdd`, a sibling of `init-sdd`, with its functional spec at `skills/migrate-sdd/migrate-sdd.spec.md`. The Council calls it. `sdd` does not route it, and `init-sdd` does not call it. One run moves the one project the Council names.

On a move that puts that project on v2, `migrate-sdd` calls `spec` (`spec-controller`) to write the v2 design specs and their readiness rows, and `code` (`code-controller`) to write the functional specs, the tests, the eval cases, and that project's `realization.md`. `migrate-sdd` writes none of those, and it does not rewrite the project's implementation. It does not read v1 `artifact-type` to choose that handoff. Neither controller is changed.

An open plan the Council names is saved through `repobuddy:checkpoint`, the checkpoint skill this package already depends on. That save does not call `pause-mission`. A completed plan the Council names, and a run that names no plan, never call it. A plan the run does not name stays where it is. No script is added: the move is this skill's procedure.

## migrate#R245

- R245-E1 (induced, from the split) Council -> migrate-sdd: [migrate-sdd UC1](../../../skills/migrate-sdd/migrate-sdd.spec.md#uc1--move-the-one-project-the-council-named). Tests: migrate-sdd cases `one-project`.

## migrate#R246

- R246-E1 (induced, from the split) Council -> migrate-sdd: [migrate-sdd UC2](../../../skills/migrate-sdd/migrate-sdd.spec.md#uc2--park-a-colliding-tree-before-any-v2-design-spec). Tests: migrate-sdd cases `park-colliding`.

## migrate#R247

- R247-E1 (induced, from the split) Council -> migrate-sdd: [migrate-sdd UC3](../../../skills/migrate-sdd/migrate-sdd.spec.md#uc3--cut-the-park-in-the-projects-last-commit). Tests: migrate-sdd cases `cut-park`.

## migrate#R248

- R248-E1 (induced, from the split) Council -> migrate-sdd: [migrate-sdd UC4](../../../skills/migrate-sdd/migrate-sdd.spec.md#uc4--leave-a-hoisted-tree-in-place-until-the-cut). Tests: migrate-sdd cases `hoisted-cut`.

## migrate#R249

- R249-E1 (induced, from the split) migrate-sdd -> spec: [spec UC12](../../../skills/spec-controller/spec-controller.spec.md#uc12--draft-a-design-spec-and-return-its-open-questions-a1).
- R249-E2 (induced, from the split) migrate-sdd -> spec: [spec UC13](../../../skills/spec-controller/spec-controller.spec.md#uc13--check-and-record-a-design-specs-readiness-a1-a3).
- R249-E3 (induced, from the split) migrate-sdd -> code: [code UC2](../../../skills/code-controller/code-controller.spec.md#uc2--write-the-code-that-meets-design-criteria-a1).
- R249-E4 (induced, from the split) Council -> migrate-sdd: [migrate-sdd UC5](../../../skills/migrate-sdd/migrate-sdd.spec.md#uc5--hand-each-capability-to-the-controllers). Tests: migrate-sdd cases `handoff-controllers`.

## migrate#R257

- R257-E1 (induced, from the split) Council -> migrate-sdd: [migrate-sdd UC6](../../../skills/migrate-sdd/migrate-sdd.spec.md#uc6--continue-from-an-existing-park). Tests: migrate-sdd cases `continue-park`.

## migrate#R258

- R258-E1 (induced, from the split) Council -> migrate-sdd: [migrate-sdd UC7](../../../skills/migrate-sdd/migrate-sdd.spec.md#uc7--stop-when-the-park-and-the-live-tree-both-exist). Tests: migrate-sdd cases `stop-both`.

## migrate#R250

- R250-E1 (induced, from the split) Council -> migrate-sdd: [migrate-sdd UC8](../../../skills/migrate-sdd/migrate-sdd.spec.md#uc8--tell-the-council-when-there-is-no-v1-tree). Tests: migrate-sdd cases `no-v1`.

## migrate#R259

- R259-E1 (induced, from the split) migrate-sdd -> `repobuddy:checkpoint`: [checkpoint save](../README.md): one named open plan becomes one checkpoint, saved without calling pause-mission. The dependency is outside this repository, so it has no functional spec here.
- R259-E2 (induced, from the split) Council -> migrate-sdd: [migrate-sdd UC9](../../../skills/migrate-sdd/migrate-sdd.spec.md#uc9--convert-a-named-open-plan-to-a-checkpoint). Tests: migrate-sdd cases `open-plan-checkpoint`.

## migrate#R260

- R260-E1 (induced, from the split) Council -> migrate-sdd: [migrate-sdd UC10](../../../skills/migrate-sdd/migrate-sdd.spec.md#uc10--delete-a-named-completed-plan-with-no-checkpoint). Tests: migrate-sdd cases `delete-completed-plan`.

## migrate#R261

- R261-E1 (induced, from the split) Council -> migrate-sdd: [migrate-sdd UC11](../../../skills/migrate-sdd/migrate-sdd.spec.md#uc11--continue-when-the-council-names-no-plan). Tests: migrate-sdd cases `no-plans-named`.

## migrate#R254

- R254-E1 (induced, from the split) Council -> migrate-sdd: [migrate-sdd UC12](../../../skills/migrate-sdd/migrate-sdd.spec.md#uc12--keep-a-code-scenarios-named-test-and-its-feature-file). Tests: migrate-sdd cases `code-scenario-kept`.

## migrate#R255

- R255-E1 (induced, from the split) Council -> migrate-sdd: [migrate-sdd UC13](../../../skills/migrate-sdd/migrate-sdd.spec.md#uc13--hand-a-skill-scenarios-outcome-to-an-eval). Tests: migrate-sdd cases `skill-scenario-eval`.
- R255-E2 (induced, from the split) migrate-sdd -> code: [code UC2](../../../skills/code-controller/code-controller.spec.md#uc2--write-the-code-that-meets-design-criteria-a1).

## migrate#R256

- R256-E1 (induced, from the split) Council -> migrate-sdd: [migrate-sdd UC14](../../../skills/migrate-sdd/migrate-sdd.spec.md#uc14--keep-a-feature-file-that-has-no-scenario). Tests: migrate-sdd cases `empty-feature-kept`.

## Untraced

None: every design criterion of the migrate spec has a collaboration graph above (14 criteria, 19 edges).
