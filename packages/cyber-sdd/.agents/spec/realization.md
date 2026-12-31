---
metadata:
  ail: "0.1"
  ail.implements.project-spec: ./README.md
  ail.imports.sdd: ../../skills/sdd/SKILL.md
  ail.imports.folder-check: ../../src/spec/folder-check.ts
  ail.imports.statement: ../../src/spec/statement.ts
  ail.imports.ids: ../../src/spec/ids.ts
  ail.imports.facts: ../../src/spec/facts.ts
  ail.imports.verdicts: ../../src/verdicts/verdicts.ts
  ail.imports.select: ../../src/realization/select.ts
  ail.imports.check: ../../src/verdicts/check.ts
  ail.imports.realization-check: ../../src/realization/check.ts
  ail.imports.changes: ../../src/sdd/changes.ts
  ail.imports.repair: ../../src/spec/repair.ts
  ail.imports.conservative: ../../src/spec/conservative.ts
  ail.imports.deprecate: ../../src/spec/deprecate.ts
  ail.imports.deprecate-reference: ../../skills/implement-workflow/references/deprecate.md
  ail.imports.compare: ../../src/verdicts/compare.ts
  ail.imports.delete: ../../skills/implement-workflow/references/delete.md
  ail.imports.leftovers: ../../src/delete/leftovers.ts
  ail.imports.revisions: ../../src/implement/revisions.ts
  ail.imports.gate: ../../skills/implement-workflow/references/gate.md
  ail.imports.code-controller: ../../skills/code-controller/SKILL.md
  ail.imports.implement-workflow: ../../skills/implement-workflow/SKILL.md
  ail.imports.sdd-architect-default: ../../skills/code-controller/references/cyber-sdd.architect.default.md
  ail.imports.sdd-oracle-default: ../../skills/implement-workflow/references/cyber-sdd.oracle.default.md
  ail.imports.judge: ../../skills/code-controller/references/judge.md
  ail.imports.spec-controller: ../../skills/spec-controller/SKILL.md
  ail.imports.spec-controller-spec: ../../skills/spec-controller/spec-controller.spec.md
  ail.imports.spec-judge: ../../skills/spec-controller/references/judge.md
  ail.imports.ready: ../../src/spec/ready.ts
  ail.imports.ready-spec: ../../src/spec/ready.spec.md
  ail.imports.record: ../../src/verdicts/record.ts
  ail.imports.verdict-record-spec: ../../src/verdicts/record.spec.md
  ail.imports.read: ../../src/verdicts/read.ts
  ail.imports.read-spec: ../../src/verdicts/read.spec.md
  ail.imports.package: ../../package.json
  ail.imports.trace: ../../src/realization/trace.ts
  ail.imports.code-controller-spec: ../../skills/code-controller/code-controller.spec.md
  ail.imports.spec-record: ../../src/spec/record.ts
  ail.imports.resolve: ../../src/spec/resolve.ts
  ail.imports.parse: ../../src/realization/parse.ts
  ail.imports.hash: ../../src/verdicts/hash.ts
  ail.imports.need-check: ../../skills/code-controller/references/need-check.md
  ail.imports.controller: ../../skills/spec-controller/references/controller.md
  ail.imports.criterion-coverage: ../../src/edges/criterion-coverage.ts
  ail.imports.rounds: ../../src/verdicts/rounds.ts
  ail.imports.statement-remove: ../../src/spec/statement-remove.ts
  ail.imports.spec-create: ../../src/spec/spec-create.ts
  ail.imports.statement-update: ../../src/spec/statement-update.ts
  ail.imports.held: ../../src/verdicts/held.spec.md
  ail.imports.build: ../../src/sdd/build.ts
---

# Realization: the plugin's use cases

The realization of the plugin's use cases, the criteria of the spec root, [SDD](README.md): for each project criterion,
a collaboration graph over the pieces that carry it out, after the use-case realization of the Rational Unified
Process (R190; [ADR-0040](https://github.com/cyberuni/cyber-sdd/blob/main/docs/adr/0040-sdd-v2-project-spec-rationale-moved-out.md) D1, which holds the retired R204). It differs from RUP's in grain (a project criterion, not a use case), in being partly checked by
script, and in being written by the implementation's Architect, and it shows how the parts carry a criterion out, not
that the criterion is met. `code-controller` holds it (R189, R193).

(assumed) These sections moved from [implement's realization](implement/realization.md) with the criteria they realize (the
Council 2026-12-09, Q226 O346). Each is keyed by the bare criterion ID, `## R<n>`, naming a criterion of the spec root,
the project spec this file's front matter declares in `implements:` (Council 2026-12-20, cyber-sdd#289 Q413 O771,
Q402 O747). The criteria are realized by the composition of `sdd`, `spec-controller`, `implement-workflow`, and `code-controller`.
Each line is one edge, in the statement form of R199 and R285: the line holds an ID, a state, and the text, and the annotation sits under it; the text names the caller and
the called piece and cites the called piece's intent part with a link. The edges are derived, since the Architect
reads them off how the code is split (R209).
<!-- ail sdd.decided-by: Council 2026-12-09 {Q226, O346} -->

Not every criterion has a graph yet. `## Untraced`, the last section, lists each criterion that has none, one
`- R<n>` per line, as [R254](README.md) says; the form of this file and of the list is
[trace](../../src/realization/trace.spec.md)'s (E2, E3). Writing a criterion's graph removes its entry.

## R6

- **R6.1** (derived) Council -> sdd: [sdd UC1](../../skills/sdd/sdd.spec.md#uc1--create-a-feature-a1). Tests: sdd cases `create-new`, `create-placed-states`.
  <!-- ail sdd.from: R227, sdd -->
- **R6.2** (derived) sdd -> spec: [spec UC1](../../skills/spec-controller/spec-controller.spec.md#uc1--place-the-councils-words-a1). Tests: spec-controller cases `ask-place-words`, `write-place-words`.
  <!-- ail sdd.from: R227, sdd -->
- **R6.3** (derived) spec -> script `src/spec`: [folder-check UC1](../../src/spec/folder-check.spec.md#uc1--check-a-spec-folder-a1-a2). Tests: vitest tests `src/spec/folder-check.test.ts#E1`, `src/spec/folder-check.test.ts#E2`, `src/spec/folder-check.test.ts#E4`, `src/spec/folder-check.test.ts#E5`, `src/spec/folder-check.test.ts#E6`.
  <!-- ail sdd.from: folder-check -->
- **R6.4** (derived) spec -> script `src/spec`: [statement UC1](../../src/spec/statement.spec.md#uc1--read-one-statement-line-a1). Tests: vitest tests `src/spec/statement.test.ts#E1`, `src/spec/statement.test.ts#E2`, `src/spec/statement.test.ts#E6`, `src/spec/statement.test.ts#E8`.
  <!-- ail sdd.from: statement -->
- **R6.5** (derived) spec -> script `src/spec`: [statement UC2](../../src/spec/statement.spec.md#uc2--lint-a-spec-file-a1). Tests: vitest tests `src/spec/statement.test.ts#E9`, `src/spec/statement.test.ts#E10`.
  <!-- ail sdd.from: statement -->
- **R6.6** (derived) spec -> script `src/spec`: [ids UC1](../../src/spec/ids.spec.md#uc1--take-the-next-id-for-a-prefix-a1). Tests: vitest tests `src/spec/ids.test.ts#E1`, `src/spec/ids.test.ts#E3`.
  <!-- ail sdd.from: ids -->
- **R6.7** (derived) spec -> script `src/spec`: [facts UC1](../../src/spec/facts.spec.md#uc1--read-the-facts-of-a-spec-a1). Tests: vitest tests `src/spec/facts.test.ts#E1`, `src/spec/facts.test.ts#E2`, `src/spec/facts.test.ts#E3`, `src/spec/facts.test.ts#E6`.
  <!-- ail sdd.from: facts -->

## R7

- **R7.1** (derived) Council -> sdd: [sdd UC1](../../skills/sdd/sdd.spec.md#uc1--create-a-feature-a1). Tests: sdd cases `create-placed-states`.
  <!-- ail sdd.from: R227, sdd -->
- **R7.2** (derived) implement -> code: [code UC5](../../skills/code-controller/code-controller.spec.md#uc5--decide-the-criterias-verdicts-a1). Tests: code-controller cases `gate-holds`, `gate-unevaluated`, `gate-own-failure`, `gate-known-failing`, `gate-declined`.
  <!-- ail sdd.from: R7 -->
- **R7.3** (derived) code -> script `src/verdicts`: [verdicts UC2](../../src/verdicts/verdicts.spec.md#uc2--decide-whether-a-set-of-verdicts-passes-the-gate-a1-a2). Tests: vitest tests `src/verdicts/verdicts.test.ts#E5`, `src/verdicts/verdicts.test.ts#E6`.
  <!-- ail sdd.from: verdicts -->
- **R7.4** (derived) code -> script `src/realization`: [select UC1](../../src/realization/select.spec.md#uc1--select-the-tests-a-project-criterion-involves-a1-a2). Tests: vitest tests `src/realization/select.test.ts#E1`, `src/realization/select.test.ts#E2`, `src/realization/select.test.ts#E3`, `src/realization/select.test.ts#E4`, `src/realization/select.test.ts#E5`, `src/realization/select.test.ts#E6`, `src/skill-scripts/code/select.test.ts#E1`.
  <!-- ail sdd.from: select -->
- **R7.5** (derived) code -> script `src/verdicts`: [check UC1](../../src/verdicts/check.spec.md#uc1--decide-a-criterions-verdict-from-its-checks-results-a1). Tests: vitest tests `src/verdicts/check.test.ts#E1`, `src/verdicts/check.test.ts#E2`, `src/verdicts/check.test.ts#E3`, `src/verdicts/check.test.ts#E4`, `src/verdicts/check.test.ts#E5`, `src/verdicts/check.test.ts#E6`, `src/verdicts/check.test.ts#E7`, `src/verdicts/check.test.ts#E8`, `src/verdicts/check.test.ts#E9`, `src/verdicts/check.test.ts#E10`.
  <!-- ail sdd.from: check -->
- **R7.6** (derived) code -> script `src/verdicts`: [verdicts UC6](../../src/verdicts/verdicts.spec.md#uc6--decide-a-whole-gate-in-one-call-a1). Tests: vitest tests `src/verdicts/verdicts.test.ts#E18`, `src/verdicts/verdicts.test.ts#E19`, `src/verdicts/verdicts.test.ts#E20`.
  <!-- ail sdd.from: verdicts -->
- **R7.7** (derived) code -> script `src/realization`: [check UC1](../../src/realization/check.spec.md#uc1--check-a-realization-after-it-was-written-a1-a2). Tests: vitest tests `src/realization/check.test.ts#E1`, `src/realization/check.test.ts#E2`, `src/realization/check.test.ts#E3`, `src/realization/check.test.ts#E4`, `src/realization/check.test.ts#E5`, `src/realization/check.test.ts#E6`, `src/realization/check.test.ts#E7`, `src/realization/check.test.ts#E8`, `src/realization/check.test.ts#E9`.
  <!-- ail sdd.from: realization-check -->
- **R7.8** (derived) sdd -> implement: [implement UC10](../../skills/implement-workflow/implement-workflow.spec.md#uc10--carry-a-change-of-the-spec-down-to-the-code-a2). Tests: implement-workflow cases `carry-verdicts`.
  <!-- ail sdd.from: R227, sdd -->

## R8

- **R8.1** (derived) Council -> sdd: [sdd UC1](../../skills/sdd/sdd.spec.md#uc1--create-a-feature-a1). Tests: sdd cases `overlap`, `create-overlap`.
  <!-- ail sdd.from: R227, sdd -->
- **R8.2** (derived) sdd -> spec: [spec UC2](../../skills/spec-controller/spec-controller.spec.md#uc2--read-a-new-features-intent-against-the-spec-set-a1). Tests: spec-controller cases `ask-new-intent`, `ask-new-intent-single`.
  <!-- ail sdd.from: R227, sdd -->

## R9

- **R9.1** (derived) Council -> sdd: [sdd UC1](../../skills/sdd/sdd.spec.md#uc1--create-a-feature-a1). Tests: sdd cases `create-conflict`.
  <!-- ail sdd.from: R227, sdd -->

## R10

- **R10.1** (derived) Council -> sdd: [sdd UC1](../../skills/sdd/sdd.spec.md#uc1--create-a-feature-a1). Tests: sdd cases `create-vague`.
  <!-- ail sdd.from: R227, sdd -->
- **R10.2** (derived) sdd -> spec: [spec UC2](../../skills/spec-controller/spec-controller.spec.md#uc2--read-a-new-features-intent-against-the-spec-set-a1). Tests: spec-controller cases `ask-new-intent`, `ask-new-intent-single`.
  <!-- ail sdd.from: R227, sdd -->

## R11

- **R11.1** (derived) Council -> sdd: [sdd UC1](../../skills/sdd/sdd.spec.md#uc1--create-a-feature-a1). Tests: sdd cases `create-miss-need-failing`.
  <!-- ail sdd.from: R227, sdd -->
- **R11.2** (derived) sdd -> spec: [spec UC1](../../skills/spec-controller/spec-controller.spec.md#uc1--place-the-councils-words-a1). Tests: spec-controller cases `ask-place-words`, `write-place-words`.
  <!-- ail sdd.from: R227, sdd -->

## R12

- **R12.1** (derived) Council -> sdd: [sdd UC1](../../skills/sdd/sdd.spec.md#uc1--create-a-feature-a1). Tests: sdd cases `create-miss-need`, `create-repair-spec`, `create-miss-need-intent`.
  <!-- ail sdd.from: R227, sdd -->
- **R12.2** (derived) sdd -> spec: [spec UC5](../../skills/spec-controller/spec-controller.spec.md#uc5--revise-the-spec-after-a-missed-need-a1). Tests: spec-controller cases `write-missed-need`, `write-missed-need-settled`.
  <!-- ail sdd.from: R227, sdd -->

## R14

- **R14.1** (derived) Council -> sdd: [sdd UC2](../../skills/sdd/sdd.spec.md#uc2--update-a-feature-a1). Tests: sdd cases `update-edit-report`.
  <!-- ail sdd.from: R227, sdd -->
- **R14.2** (derived) sdd -> script `src/sdd`: [changes UC1](../../src/sdd/changes.spec.md#uc1--list-what-changed-in-a-feature-a1). Tests: vitest tests `src/sdd/changes.test.ts#E1`, `src/sdd/changes.test.ts#E2`, `src/sdd/changes.test.ts#E3`, `src/sdd/changes.test.ts#E4`, `src/sdd/changes.test.ts#E5`, `src/sdd/changes.test.ts#E6`.
  <!-- ail sdd.from: changes -->

## R15

- **R15.1** (derived) Council -> sdd: [sdd UC2](../../skills/sdd/sdd.spec.md#uc2--update-a-feature-a1). Tests: sdd cases `update-edit-report`.
  <!-- ail sdd.from: R227, sdd -->
- **R15.2** (derived) implement -> spec: [spec UC9](../../skills/spec-controller/spec-controller.spec.md#uc9--reconcile-a-change-in-the-spec-set-a1). Tests: spec-controller cases `reconcile-down`.
  <!-- ail sdd.from: R15 -->
- **R15.3** (derived) sdd -> implement: [implement UC10](../../skills/implement-workflow/implement-workflow.spec.md#uc10--carry-a-change-of-the-spec-down-to-the-code-a2). Tests: implement-workflow cases `update-mapped-design`.
  <!-- ail sdd.from: R227, sdd -->

## R16

- **R16.1** (derived) Council -> sdd: [sdd UC2](../../skills/sdd/sdd.spec.md#uc2--update-a-feature-a1). Tests: sdd cases `update-edit-report`.
  <!-- ail sdd.from: R227, sdd -->

## R17

- **R17.1** (derived) Council -> sdd: [sdd UC2](../../skills/sdd/sdd.spec.md#uc2--update-a-feature-a1). Tests: sdd cases `update-same-feature-conflict`.
  <!-- ail sdd.from: R227, sdd -->

## R18

- **R18.1** (derived) Council -> sdd: [sdd UC2](../../skills/sdd/sdd.spec.md#uc2--update-a-feature-a1). Tests: sdd cases `update-cross-conflict`.
  <!-- ail sdd.from: R227, sdd -->

## R19

- **R19.1** (derived) Council -> sdd: [sdd UC2](../../skills/sdd/sdd.spec.md#uc2--update-a-feature-a1). Tests: sdd cases `update-edit-report`.
  <!-- ail sdd.from: R227, sdd -->
- **R19.2** (derived) implement -> spec: [spec UC9](../../skills/spec-controller/spec-controller.spec.md#uc9--reconcile-a-change-in-the-spec-set-a1). Tests: spec-controller cases `reconcile-down`, `reconcile-inner`, `reconcile-tentative`.
  <!-- ail sdd.from: R19 -->
- **R19.3** (derived) spec -> script `src/spec`: [repair UC1](../../src/spec/repair.spec.md#uc1--decide-which-statement-of-a-conflict-changes-a1). Tests: vitest tests `src/spec/repair.test.ts#E1`, `src/spec/repair.test.ts#E2`, `src/spec/repair.test.ts#E3`, `src/spec/repair.test.ts#E4`, `src/spec/repair.test.ts#E5`, `src/spec/repair.test.ts#E6`, `src/spec/repair.test.ts#E7`.
  <!-- ail sdd.from: repair -->
- **R19.4** (derived) sdd -> implement: [implement UC10](../../skills/implement-workflow/implement-workflow.spec.md#uc10--carry-a-change-of-the-spec-down-to-the-code-a2). Tests: implement-workflow cases `update-reword`.
  <!-- ail sdd.from: R227, sdd -->

## R20

- **R20.1** (derived) sdd -> implement: [implement UC10](../../skills/implement-workflow/implement-workflow.spec.md#uc10--carry-a-change-of-the-spec-down-to-the-code-a2). Tests: implement-workflow cases `update-reword`.
  <!-- ail sdd.from: R227, sdd -->
- **R20.2** (derived) implement -> spec: [spec UC9](../../skills/spec-controller/spec-controller.spec.md#uc9--reconcile-a-change-in-the-spec-set-a1). Tests: spec-controller cases `reconcile-conservative`, `reconcile-unsure`.
  <!-- ail sdd.from: R20 -->
- **R20.3** (derived) spec -> script `src/spec`: [conservative UC1](../../src/spec/conservative.spec.md#uc1--decide-whether-a-spec-change-is-conservative-a1). Tests: vitest tests `src/spec/conservative.test.ts#E1`, `src/spec/conservative.test.ts#E2`, `src/spec/conservative.test.ts#E3`, `src/spec/conservative.test.ts#E4`, `src/spec/conservative.test.ts#E5`, `src/spec/conservative.test.ts#E6`, `src/spec/conservative.test.ts#E7`, `src/spec/conservative.test.ts#E8`.
  <!-- ail sdd.from: conservative -->

## R21

- **R21.1** (derived) Council -> sdd: [sdd UC2](../../skills/sdd/sdd.spec.md#uc2--update-a-feature-a1). Tests: sdd cases `update-purpose-shift`.
  <!-- ail sdd.from: R227, sdd -->
- **R21.2** (derived) sdd -> spec: [spec UC3](../../skills/spec-controller/spec-controller.spec.md#uc3--check-an-edit-against-the-feature-it-names-a1). Tests: spec-controller cases `ask-edit-new-purpose`.
  <!-- ail sdd.from: R227, sdd -->

## R22

- **R22.1** (derived) sdd -> implement: [implement UC11](../../skills/implement-workflow/implement-workflow.spec.md#uc11--carry-a-change-of-the-code-up-to-the-spec-a2). Tests: implement-workflow cases `impl-new-behavior`, `impl-conflict-ask`.
  <!-- ail sdd.from: R227, sdd -->
- **R22.2** (derived) implement -> code: [code UC4](../../skills/code-controller/code-controller.spec.md#uc4--reconcile-changed-code-into-statements-a1). Tests: code-controller cases `reconcile-from-code`.
  <!-- ail sdd.from: R22 -->
- **R22.3** (derived) sdd -> script `src/sdd`: [changes UC1](../../src/sdd/changes.spec.md#uc1--list-what-changed-in-a-feature-a1). Tests: vitest tests `src/sdd/changes.test.ts#E1`, `src/sdd/changes.test.ts#E2`, `src/sdd/changes.test.ts#E3`, `src/sdd/changes.test.ts#E4`, `src/sdd/changes.test.ts#E5`, `src/sdd/changes.test.ts#E6`.
  <!-- ail sdd.from: changes -->

## R23

- **R23.1** (derived) sdd -> implement: [implement UC11](../../skills/implement-workflow/implement-workflow.spec.md#uc11--carry-a-change-of-the-code-up-to-the-spec-a2). Tests: implement-workflow cases `impl-new-behavior`.
  <!-- ail sdd.from: R227, sdd -->
- **R23.2** (derived) implement -> code: [code UC4](../../skills/code-controller/code-controller.spec.md#uc4--reconcile-changed-code-into-statements-a1). Tests: code-controller cases `reconcile-from-code`.
  <!-- ail sdd.from: R23 -->

## R24

- **R24.1** (derived) sdd -> implement: [implement UC11](../../skills/implement-workflow/implement-workflow.spec.md#uc11--carry-a-change-of-the-code-up-to-the-spec-a2). Tests: implement-workflow cases `impl-conflict-ask`.
  <!-- ail sdd.from: R227, sdd -->

## R25

- **R25.1** (derived) Council -> sdd: [sdd UC2](../../skills/sdd/sdd.spec.md#uc2--update-a-feature-a1). Tests: sdd cases `update-no-spec`, `start-from-code-asks-first`.
  <!-- ail sdd.from: R227, sdd -->
- **R25.2** (derived) implement -> code: [code UC4](../../skills/code-controller/code-controller.spec.md#uc4--reconcile-changed-code-into-statements-a1). Tests: code-controller cases `reconcile-from-code`.
  <!-- ail sdd.from: R25 -->

## R26

- **R26.1** (derived) sdd -> implement: [implement UC11](../../skills/implement-workflow/implement-workflow.spec.md#uc11--carry-a-change-of-the-code-up-to-the-spec-a2). Tests: implement-workflow cases `refactor`.
  <!-- ail sdd.from: R227, sdd -->
- **R26.2** (derived) implement -> code: [code UC4](../../skills/code-controller/code-controller.spec.md#uc4--reconcile-changed-code-into-statements-a1). Tests: code-controller cases `reconcile-conservative`, `reconcile-conflict`.
  <!-- ail sdd.from: R26 -->

## R27

- **R27.1** (derived) sdd -> implement: [implement UC11](../../skills/implement-workflow/implement-workflow.spec.md#uc11--carry-a-change-of-the-code-up-to-the-spec-a2). Tests: implement-workflow cases `export-oldest`.
  <!-- ail sdd.from: R227, sdd -->
- **R27.2** (derived) implement -> spec: [spec UC9](../../skills/spec-controller/spec-controller.spec.md#uc9--reconcile-a-change-in-the-spec-set-a1). Tests: spec-controller cases `reconcile-code`.
  <!-- ail sdd.from: R27 -->

## R28

- **R28.1** (derived) Council -> sdd: [sdd UC2](../../skills/sdd/sdd.spec.md#uc2--update-a-feature-a1). Tests: sdd cases `update-both-ends`.
  <!-- ail sdd.from: R227, sdd -->
- **R28.2** (derived) sdd -> script `src/sdd`: [changes UC1](../../src/sdd/changes.spec.md#uc1--list-what-changed-in-a-feature-a1). Tests: vitest tests `src/sdd/changes.test.ts#E1`, `src/sdd/changes.test.ts#E2`, `src/sdd/changes.test.ts#E3`, `src/sdd/changes.test.ts#E4`, `src/sdd/changes.test.ts#E5`, `src/sdd/changes.test.ts#E6`.
  <!-- ail sdd.from: changes -->

## R29

- **R29.1** (derived) Council -> sdd: [sdd UC3](../../skills/sdd/sdd.spec.md#uc3--deprecate-a-feature-a1). Tests: sdd cases `deprecate-basic`, `deprecate-with-dependents`.
  <!-- ail sdd.from: R227, sdd -->
- **R29.2** (derived) sdd -> spec: [spec UC7](../../skills/spec-controller/spec-controller.spec.md#uc7--mark-a-feature-deprecated-a1). Tests: spec-controller cases `write-deprecate-change`, `write-deprecate-same`.
  <!-- ail sdd.from: R227, sdd -->
- **R29.3** (derived) spec -> script `src/spec`: [deprecate UC1](../../src/spec/deprecate.spec.md#uc1--mark-a-features-spec-deprecated-a1). Tests: vitest tests `src/spec/deprecate.test.ts#E1`, `src/spec/deprecate.test.ts#E2`, `src/spec/deprecate.test.ts#E3`, `src/spec/deprecate.test.ts#E4`.
  <!-- ail sdd.from: deprecate -->

## R30

- **R30.1** (derived) Council -> sdd: [sdd UC3](../../skills/sdd/sdd.spec.md#uc3--deprecate-a-feature-a1). Tests: sdd cases `deprecate-basic`.
  <!-- ail sdd.from: R227, sdd -->
- **R30.3** (derived) sdd -> implement: [implement UC12](../../skills/implement-workflow/implement-workflow.spec.md#uc12--keep-a-deprecated-features-verdicts-a2). Tests: implement-workflow cases `deprecate-verdict-changed`.
  <!-- ail sdd.from: R227, sdd, deprecate-reference -->
- **R30.2** (derived) implement -> script `src/verdicts`: [compare UC1](../../src/verdicts/compare.spec.md#uc1--compare-a-record-with-the-record-before-a1). Tests: vitest tests `src/verdicts/compare.test.ts#E1`, `src/verdicts/compare.test.ts#E2`, `src/verdicts/compare.test.ts#E3`, `src/verdicts/compare.test.ts#E4`, `src/verdicts/compare.test.ts#E5`, `src/verdicts/compare.test.ts#E6`.
  <!-- ail sdd.from: compare -->

## R31

- **R31.1** (derived) Council -> sdd: [sdd UC3](../../skills/sdd/sdd.spec.md#uc3--deprecate-a-feature-a1). Tests: sdd cases `deprecate-basic`.
  <!-- ail sdd.from: R227, sdd -->
- **R31.2** (derived) sdd -> spec: [spec UC7](../../skills/spec-controller/spec-controller.spec.md#uc7--mark-a-feature-deprecated-a1). Tests: spec-controller cases `write-deprecate-replaced`, `write-deprecate-bare`.
  <!-- ail sdd.from: R227, sdd -->

## R32

- **R32.1** (derived) Council -> sdd: [sdd UC3](../../skills/sdd/sdd.spec.md#uc3--deprecate-a-feature-a1). Tests: sdd cases `deprecate-no-replacement`.
  <!-- ail sdd.from: R227, sdd -->
- **R32.2** (derived) sdd -> spec: [spec UC4](../../skills/spec-controller/spec-controller.spec.md#uc4--report-what-deprecating-or-deleting-a-feature-would-reach-a1). Tests: spec-controller cases `ask-deprecate`, `ask-deprecate-missing`.
  <!-- ail sdd.from: R227, sdd -->

## R33

- **R33.1** (derived) Council -> sdd: [sdd UC3](../../skills/sdd/sdd.spec.md#uc3--deprecate-a-feature-a1). Tests: sdd cases `deprecate-with-dependents`.
  <!-- ail sdd.from: R227, sdd -->
- **R33.2** (derived) sdd -> spec: [spec UC4](../../skills/spec-controller/spec-controller.spec.md#uc4--report-what-deprecating-or-deleting-a-feature-would-reach-a1). Tests: spec-controller cases `ask-deprecate`.
  <!-- ail sdd.from: R227, sdd -->

## R34

- **R34.1** (derived) Council -> sdd: [sdd UC3](../../skills/sdd/sdd.spec.md#uc3--deprecate-a-feature-a1). Tests: sdd cases `deprecate-already`, `deprecate-change-replacement`.
  <!-- ail sdd.from: R227, sdd -->
- **R34.2** (derived) sdd -> spec: [spec UC4](../../skills/spec-controller/spec-controller.spec.md#uc4--report-what-deprecating-or-deleting-a-feature-would-reach-a1). Tests: spec-controller cases `ask-delete-deprecated`.
  <!-- ail sdd.from: R227, sdd -->
- **R34.3** (derived) sdd -> spec: [spec UC7](../../skills/spec-controller/spec-controller.spec.md#uc7--mark-a-feature-deprecated-a1). Tests: spec-controller cases `write-deprecate-change`.
  <!-- ail sdd.from: R227, sdd -->

## R35

- **R35.1** (derived) Council -> sdd: [sdd UC4](../../skills/sdd/sdd.spec.md#uc4--delete-a-feature-a1). Tests: sdd cases `delete-basic`, `delete-remove-alias`.
  <!-- ail sdd.from: R227, sdd -->
- **R35.2** (derived) sdd -> spec: [spec UC8](../../skills/spec-controller/spec-controller.spec.md#uc8--remove-a-deleted-features-spec-a1). Tests: spec-controller cases `write-delete`.
  <!-- ail sdd.from: R227, sdd -->
- **R35.3** (derived) implement -> code: [code UC3](../../skills/code-controller/code-controller.spec.md#uc3--delete-a-features-implementation-a1). Tests: code-controller cases `delete-write`.
  <!-- ail sdd.from: R35 -->
- **R35.4** (derived) sdd -> implement: [implement UC13](../../skills/implement-workflow/implement-workflow.spec.md#uc13--remove-a-deleted-features-implementation-a2). Tests: implement-workflow cases `delete-shared-code`.
  <!-- ail sdd.from: R227, sdd -->

## R36

- **R36.1** (derived) Council -> sdd: [sdd UC4](../../skills/sdd/sdd.spec.md#uc4--delete-a-feature-a1). Tests: sdd cases `delete-basic`.
  <!-- ail sdd.from: R227, sdd -->
- **R36.7** (derived) sdd -> implement: [implement UC13](../../skills/implement-workflow/implement-workflow.spec.md#uc13--remove-a-deleted-features-implementation-a2). Tests: implement-workflow cases `delete-leftover-reference`.
  <!-- ail sdd.from: R227, sdd, delete -->
- **R36.2** (derived) sdd -> spec: [spec UC8](../../skills/spec-controller/spec-controller.spec.md#uc8--remove-a-deleted-features-spec-a1). Tests: spec-controller cases `write-delete`.
  <!-- ail sdd.from: R227, sdd -->
- **R36.3** (derived) sdd -> code: [code UC1](../../skills/code-controller/code-controller.spec.md#uc1--report-what-deleting-a-feature-would-reach-a1). Tests: code-controller cases `delete-ask`.
  <!-- ail sdd.from: R227, sdd -->
- **R36.4** (derived) implement -> code: [code UC3](../../skills/code-controller/code-controller.spec.md#uc3--delete-a-features-implementation-a1). Tests: code-controller cases `delete-write`.
  <!-- ail sdd.from: R36 -->
- **R36.5** (derived) implement -> script `src/delete`: [leftovers UC1](../../src/delete/leftovers.spec.md#uc1--list-what-still-refers-to-a-deleted-feature-a1-a2). Tests: vitest tests `src/delete/leftovers.test.ts#E1`, `src/delete/leftovers.test.ts#E2`, `src/delete/leftovers.test.ts#E3`, `src/delete/leftovers.test.ts#E4`, `src/delete/leftovers.test.ts#E5`, `src/delete/leftovers.test.ts#E6`, `src/delete/leftovers.test.ts#E7`, `src/delete/leftovers.test.ts#E8`.
  <!-- ail sdd.from: leftovers -->
- **R36.6** (derived) code -> script `src/delete`: [leftovers UC1](../../src/delete/leftovers.spec.md#uc1--list-what-still-refers-to-a-deleted-feature-a1-a2). Tests: vitest tests `src/delete/leftovers.test.ts#E1`, `src/delete/leftovers.test.ts#E2`, `src/delete/leftovers.test.ts#E3`, `src/delete/leftovers.test.ts#E4`, `src/delete/leftovers.test.ts#E5`, `src/delete/leftovers.test.ts#E6`, `src/delete/leftovers.test.ts#E7`, `src/delete/leftovers.test.ts#E8`.
  <!-- ail sdd.from: leftovers -->

## R37

- **R37.1** (derived) Council -> sdd: [sdd UC4](../../skills/sdd/sdd.spec.md#uc4--delete-a-feature-a1). Tests: sdd cases `delete-settled-dependent`.
  <!-- ail sdd.from: R227, sdd -->
- **R37.2** (derived) sdd -> spec: [spec UC4](../../skills/spec-controller/spec-controller.spec.md#uc4--report-what-deprecating-or-deleting-a-feature-would-reach-a1). Tests: spec-controller cases `ask-deprecate`.
  <!-- ail sdd.from: R227, sdd -->
- **R37.3** (derived) sdd -> spec: [spec UC8](../../skills/spec-controller/spec-controller.spec.md#uc8--remove-a-deleted-features-spec-a1). Tests: spec-controller cases `write-delete`.
  <!-- ail sdd.from: R227, sdd -->

## R38

- **R38.1** (derived) sdd -> implement: [implement UC13](../../skills/implement-workflow/implement-workflow.spec.md#uc13--remove-a-deleted-features-implementation-a2). Tests: implement-workflow cases `delete-unsettled-dependent`.
  <!-- ail sdd.from: R227, sdd -->
- **R38.2** (derived) implement -> spec: [spec UC9](../../skills/spec-controller/spec-controller.spec.md#uc9--reconcile-a-change-in-the-spec-set-a1). Tests: spec-controller cases `reconcile-down`.
  <!-- ail sdd.from: R38 -->
- **R38.3** (derived) sdd -> spec: [spec UC8](../../skills/spec-controller/spec-controller.spec.md#uc8--remove-a-deleted-features-spec-a1). Tests: spec-controller cases `write-delete`.
  <!-- ail sdd.from: R227, sdd -->
- **R38.4** (derived) implement -> code: [code UC4](../../skills/code-controller/code-controller.spec.md#uc4--reconcile-changed-code-into-statements-a1). Tests: code-controller cases `reconcile-from-code`.
  <!-- ail sdd.from: R38 -->
- **R38.5** (derived) implement -> code: [code UC3](../../skills/code-controller/code-controller.spec.md#uc3--delete-a-features-implementation-a1). Tests: code-controller cases `delete-write`.
  <!-- ail sdd.from: R38 -->

## R39

- **R39.1** (derived) Council -> sdd: [sdd UC4](../../skills/sdd/sdd.spec.md#uc4--delete-a-feature-a1). Tests: sdd cases `delete-basic`.
  <!-- ail sdd.from: R227, sdd -->

## R40

- **R40.1** (derived) sdd -> implement: [implement UC13](../../skills/implement-workflow/implement-workflow.spec.md#uc13--remove-a-deleted-features-implementation-a2). Tests: implement-workflow cases `delete-shared-code`.
  <!-- ail sdd.from: R227, sdd -->
- **R40.2** (derived) sdd -> code: [code UC1](../../skills/code-controller/code-controller.spec.md#uc1--report-what-deleting-a-feature-would-reach-a1). Tests: code-controller cases `delete-ask`.
  <!-- ail sdd.from: R227, sdd -->
- **R40.3** (derived) implement -> code: [code UC3](../../skills/code-controller/code-controller.spec.md#uc3--delete-a-features-implementation-a1). Tests: code-controller cases `delete-write`.
  <!-- ail sdd.from: R40 -->

## R54

- **R54.1** (derived) sdd -> implement: [implement UC10](../../skills/implement-workflow/implement-workflow.spec.md#uc10--carry-a-change-of-the-spec-down-to-the-code-a2). Tests: implement-workflow cases `create-gate-stuck`, `gate-unattainable`, `gate-wrong-statement`.
  <!-- ail sdd.from: R227, sdd -->
- **R54.2** (derived) implement -> spec: [spec UC6](../../skills/spec-controller/spec-controller.spec.md#uc6--revise-a-statement-after-a-failed-verdict-a1). Tests: spec-controller cases `write-failed-evidence`.
  <!-- ail sdd.from: R54 -->
- **R54.3** (derived) implement -> script `src/implement`: [revisions UC1](../../src/implement/revisions.spec.md#uc1--count-the-revisions-of-a-failure-a1). Tests: vitest tests `src/implement/revisions.test.ts#E1`, `src/implement/revisions.test.ts#E2`, `src/implement/revisions.test.ts#E3`, `src/implement/revisions.test.ts#E4`.
  <!-- ail sdd.from: revisions -->

## R59

- **R59.1** (derived) Council -> sdd: [sdd UC1](../../skills/sdd/sdd.spec.md#uc1--create-a-feature-a1). Tests: sdd cases `create-placed-states`.
  <!-- ail sdd.from: R227, sdd -->
- **R59.2** (derived) sdd -> spec: [spec UC1](../../skills/spec-controller/spec-controller.spec.md#uc1--place-the-councils-words-a1). Tests: spec-controller cases `ask-place-words`, `write-place-words`.
  <!-- ail sdd.from: R227, sdd -->

## R71

- **R71.1** (derived) Council -> sdd: [sdd UC2](../../skills/sdd/sdd.spec.md#uc2--update-a-feature-a1). Tests: sdd cases `update-missing`.
  <!-- ail sdd.from: R227, sdd -->
- **R71.2** (derived) sdd -> spec: [spec UC3](../../skills/spec-controller/spec-controller.spec.md#uc3--check-an-edit-against-the-feature-it-names-a1). Tests: spec-controller cases `ask-edit-missing`.
  <!-- ail sdd.from: R227, sdd -->

## R72

- **R72.1** (derived) Council -> sdd: [sdd UC3](../../skills/sdd/sdd.spec.md#uc3--deprecate-a-feature-a1). Tests: sdd cases `deprecate-missing`.
  <!-- ail sdd.from: R227, sdd -->
- **R72.2** (derived) sdd -> spec: [spec UC4](../../skills/spec-controller/spec-controller.spec.md#uc4--report-what-deprecating-or-deleting-a-feature-would-reach-a1). Tests: spec-controller cases `ask-deprecate-missing`.
  <!-- ail sdd.from: R227, sdd -->

## R73

- **R73.1** (derived) Council -> sdd: [sdd UC3](../../skills/sdd/sdd.spec.md#uc3--deprecate-a-feature-a1). Tests: sdd cases `deprecate-basic`.
  <!-- ail sdd.from: R227, sdd -->

## R74

- **R74.1** (derived) Council -> sdd: [sdd UC4](../../skills/sdd/sdd.spec.md#uc4--delete-a-feature-a1). Tests: sdd cases `delete-missing`.
  <!-- ail sdd.from: R227, sdd -->
- **R74.2** (derived) sdd -> spec: [spec UC4](../../skills/spec-controller/spec-controller.spec.md#uc4--report-what-deprecating-or-deleting-a-feature-would-reach-a1). Tests: spec-controller cases `ask-deprecate-missing`.
  <!-- ail sdd.from: R227, sdd -->

## R75

- **R75.1** (derived) Council -> sdd: [sdd UC2](../../skills/sdd/sdd.spec.md#uc2--update-a-feature-a1). Tests: sdd cases `update-missing-impl`.
  <!-- ail sdd.from: R227, sdd -->

## R76

- **R76.1** (derived) Council -> sdd: [sdd UC2](../../skills/sdd/sdd.spec.md#uc2--update-a-feature-a1). Tests: sdd cases `hand-edit-refactor`.
  <!-- ail sdd.from: R227, sdd -->

## R77

- **R77.1** (derived) Council -> sdd: [sdd UC2](../../skills/sdd/sdd.spec.md#uc2--update-a-feature-a1). Tests: sdd cases `update-no-spec`, `start-from-code-asks-first`.
  <!-- ail sdd.from: R227, sdd -->
- **R77.2** (derived) implement -> spec: [spec UC9](../../skills/spec-controller/spec-controller.spec.md#uc9--reconcile-a-change-in-the-spec-set-a1). Tests: spec-controller cases `reconcile-code`.
  <!-- ail sdd.from: R77 -->
- **R77.3** (derived) implement -> code: [code UC4](../../skills/code-controller/code-controller.spec.md#uc4--reconcile-changed-code-into-statements-a1). Tests: code-controller cases `reconcile-from-code`.
  <!-- ail sdd.from: R77 -->
- **R77.4** (derived) sdd -> implement: [implement UC9](../../skills/implement-workflow/implement-workflow.spec.md#uc9--implement-criteria-start-from-code-fix-a-failing-check-or-derive-tests-a2). Tests: implement-workflow cases `code-from-code`.
  <!-- ail sdd.from: R227, sdd -->

## R78

- **R78.1** (derived) sdd -> implement: [implement UC10](../../skills/implement-workflow/implement-workflow.spec.md#uc10--carry-a-change-of-the-spec-down-to-the-code-a2). Tests: implement-workflow cases `create-gate-stuck`, `gate-unattainable`.
  <!-- ail sdd.from: R227, sdd -->
- **R78.2** (derived) implement -> script `src/implement`: [revisions UC1](../../src/implement/revisions.spec.md#uc1--count-the-revisions-of-a-failure-a1). Tests: vitest tests `src/implement/revisions.test.ts#E1`, `src/implement/revisions.test.ts#E2`, `src/implement/revisions.test.ts#E3`, `src/implement/revisions.test.ts#E4`.
  <!-- ail sdd.from: revisions -->

## R258

- **R258.1** (derived) implement -> script `src/implement`: [revisions UC1](../../src/implement/revisions.spec.md#uc1--count-the-revisions-of-a-failure-a1). Tests: vitest tests `src/implement/revisions.test.ts#E5`.
  <!-- ail sdd.from: revisions; sdd.decided-by: Council 2026-12-13 {Q12, O25, J32} -->
- **R258.2** (derived) sdd -> implement: [implement UC10](../../skills/implement-workflow/implement-workflow.spec.md#uc10--carry-a-change-of-the-spec-down-to-the-code-a2). Tests: implement-workflow cases `create-gate-judge-stuck`.
  <!-- ail sdd.from: gate -->

## R65

- **R65.1** (derived) implement -> code: [code UC5](../../skills/code-controller/code-controller.spec.md#uc5--decide-the-criterias-verdicts-a1). Tests: code-controller cases `gate-holds`, `gate-judge-finding`.
  <!-- ail sdd.from: R246, R253, code-controller -->

## R112

- **R112.1** (derived) implement -> code: [code UC5](../../skills/code-controller/code-controller.spec.md#uc5--decide-the-criterias-verdicts-a1). Tests: code-controller cases `gate-judge-finding`, `gate-judge-accepted`.
  <!-- ail sdd.from: R246, R253, code-controller -->
- **R112.2** (derived) sdd -> implement: [implement UC10](../../skills/implement-workflow/implement-workflow.spec.md#uc10--carry-a-change-of-the-spec-down-to-the-code-a2). Tests: implement-workflow cases `create-gate-judge-stuck`.
  <!-- ail sdd.from: R246, implement-workflow -->

## R245

- **R245.1** (derived) implement -> code: [code UC2](../../skills/code-controller/code-controller.spec.md#uc2--write-the-code-that-meets-project-criteria-a1). Tests: code-controller cases `build-agent-skill-check-clean`, `skill-by-method`.
  <!-- ail sdd.from: sdd-architect-default -->
- **R245.2** (derived) sdd -> implement: [implement UC10](../../skills/implement-workflow/implement-workflow.spec.md#uc10--carry-a-change-of-the-spec-down-to-the-code-a2). Tests: implement-workflow cases `oracle-cold`.
  <!-- ail sdd.from: sdd-oracle-default -->

## R246

- **R246.1** (derived) implement -> code: [code UC5](../../skills/code-controller/code-controller.spec.md#uc5--decide-the-criterias-verdicts-a1). Tests: code-controller cases `gate-judge-finding`, `gate-judge-accepted`.
  <!-- ail sdd.from: code-controller, judge -->
- **R246.2** (derived) implement -> code: [code UC5](../../skills/code-controller/code-controller.spec.md#uc5--decide-the-criterias-verdicts-a1). Tests: code-controller cases `reconcile-judge-once`.
  <!-- ail sdd.from: code-controller -->

## R248

- **R248.1** (derived) sdd -> implement: [implement UC10](../../skills/implement-workflow/implement-workflow.spec.md#uc10--carry-a-change-of-the-spec-down-to-the-code-a2). Tests: implement-workflow cases `oracle-cold`.
  <!-- ail sdd.from: implement-workflow -->

## R249

- **R249.1** (derived) implement -> code: [code UC5](../../skills/code-controller/code-controller.spec.md#uc5--decide-the-criterias-verdicts-a1). Tests: code-controller cases `gate-judge-finding`.
  <!-- ail sdd.from: judge; sdd.decided-by: Council 2026-12-09 Q215 -->

## R250

- **R250.1** (derived) implement -> code: [code UC5](../../skills/code-controller/code-controller.spec.md#uc5--decide-the-criterias-verdicts-a1). Tests: code-controller cases `gate-judge-accepted`.
  <!-- ail sdd.from: judge -->

## R251

- **R251.1** (derived) implement -> code: [code UC5](../../skills/code-controller/code-controller.spec.md#uc5--decide-the-criterias-verdicts-a1). Tests: code-controller cases `judge-remediate`.
  <!-- ail sdd.from: judge -->
- **R251.2** (derived) sdd -> implement: [implement UC10](../../skills/implement-workflow/implement-workflow.spec.md#uc10--carry-a-change-of-the-spec-down-to-the-code-a2). Tests: implement-workflow cases `create-gate-judge-stuck`.
  <!-- ail sdd.from: R258, gate -->
- **R251.3** (derived) implement -> script `src/implement`: [revisions UC1](../../src/implement/revisions.spec.md#uc1--count-the-revisions-of-a-failure-a1). Tests: vitest tests `src/implement/revisions.test.ts#E5`.
  <!-- ail sdd.from: revisions -->

## R247

- **R247.1** (derived) sdd -> spec: [spec UC13](../../skills/spec-controller/spec-controller.spec.md#uc13--check-and-record-a-specs-readiness-a1-a3). Tests: spec-controller cases `write-cold-judge`, `ready-judge-findings-only`, `ready-no-subagent`.
  <!-- ail sdd.from: spec-controller, spec-controller-spec#{E139..E143}, spec-judge -->
- **R247.2** (derived) spec -> script `src/spec`: [ready UC1](../../src/spec/ready.spec.md#uc1--check-whether-a-spec-is-ready-a1-a2). Tests: vitest tests `src/spec/ready.test.ts#E9`.
  <!-- ail sdd.from: ready, ready-spec#E9 -->
- **R247.3** (derived) spec -> script `src/verdicts`: [record UC4](../../src/verdicts/record.spec.md#uc4--record-a-passing-readiness-check-a2). Tests: vitest tests `src/verdicts/record.test.ts#E26`, `src/verdicts/record.test.ts#E30`.
  <!-- ail sdd.from: record, verdict-record-spec#{E26, E30} -->

## R238

- **R238.1** (derived) sdd -> spec: [spec UC13](../../skills/spec-controller/spec-controller.spec.md#uc13--check-and-record-a-specs-readiness-a1-a3). Tests: spec-controller cases `ready-waits-on-judge`, `write-cold-judge`.
  <!-- ail sdd.from: spec-controller, spec-controller-spec#E141 -->
- **R238.2** (derived) spec -> script `src/verdicts`: [record UC4](../../src/verdicts/record.spec.md#uc4--record-a-passing-readiness-check-a2). Tests: vitest tests `src/verdicts/record.test.ts#E26`, `src/verdicts/record.test.ts#E29`.
  <!-- ail sdd.from: record, verdict-record-spec#{E26, E29} -->
- **R238.3** (derived) spec -> script `src/verdicts`: [read UC3](../../src/verdicts/read.spec.md#uc3--decide-whether-a-specs-readiness-record-still-stands-a3). Tests: vitest tests `src/verdicts/read.test.ts#E16`, `src/verdicts/read.test.ts#E17`.
  <!-- ail sdd.from: read, read-spec#{E16, E17} -->

## R254

- **R254.1** (derived) verify -> script `src/realization`: [trace UC1](../../src/realization/trace.spec.md#uc1--check-that-each-criterion-in-force-is-graphed-or-listed-untraced-a1-a2-a3). Tests: vitest tests `src/realization/trace.test.ts#E1`, `src/realization/trace.test.ts#E2`, `src/realization/trace.test.ts#E3`, `src/realization/trace.test.ts#E4`, `src/realization/trace.test.ts#E5`, `src/realization/trace.test.ts#E6`, `src/realization/trace.test.ts#E7`, `src/realization/trace.test.ts#E8`, `src/realization/trace.test.ts#E9`, `src/realization/trace.test.ts#E10`, `src/realization/trace.test.ts#E11`.
  <!-- ail sdd.from: package, trace -->
- **R254.2** (derived) implement -> code: [code UC2](../../skills/code-controller/code-controller.spec.md#uc2--write-the-code-that-meets-project-criteria-a1). Tests: code-controller cases `write-trace-lists-unlisted`.
  <!-- ail sdd.from: code-controller -->

## R278

- **R278.1** (derived) sdd -> spec: [spec UC13](../../skills/spec-controller/spec-controller.spec.md#uc13--check-and-record-a-specs-readiness-a1-a3). Tests: spec-controller cases `ready-no-subagent`, `reconcile-no-subagent`.
  <!-- ail sdd.from: spec-judge, spec-controller-spec#E145 -->
- **R278.2** (derived) implement -> code: [code UC5](../../skills/code-controller/code-controller.spec.md#uc5--decide-the-criterias-verdicts-a1). Tests: code-controller cases `gate-judge-no-subagent`, `reconcile-judge-no-subagent`.
  <!-- ail sdd.from: judge, code-controller-spec#E134 -->

## R292

- **R292.1** (derived) spec -> script `src/spec`: [record UC1](../../src/spec/record.spec.md#uc1--find-the-record-file-of-a-spec-file-a1). Tests: vitest tests `src/spec/record.test.ts#E1`.
  <!-- ail sdd.from: spec-record -->
- **R292.2** (derived) spec -> script `src/spec`: [record UC2](../../src/spec/record.spec.md#uc2--read-what-an-entry-heading-names-a1). Tests: vitest tests `src/spec/record.test.ts#E2`.
  <!-- ail sdd.from: spec-record -->
- **R292.3** (derived) spec -> script `src/spec`: [folder-check UC1](../../src/spec/folder-check.spec.md#uc1--check-a-spec-folder-a1-a2). Tests: vitest tests `src/spec/folder-check.test.ts#E32`.
  <!-- ail sdd.from: folder-check -->

## R295

- **R295.1** (derived) spec -> script `src/spec`: [folder-check UC1](../../src/spec/folder-check.spec.md#uc1--check-a-spec-folder-a1-a2). Tests: vitest tests `src/spec/folder-check.test.ts#E33`.
  <!-- ail sdd.from: resolve -->
- **R295.2** (derived) spec -> script `src/spec`: [resolve UC1](../../src/spec/resolve.spec.md#uc1--decide-whether-an-item-resolves-a1). Tests: vitest tests `src/spec/resolve.test.ts#E1`, `src/spec/resolve.test.ts#E2`, `src/spec/resolve.test.ts#E4`, `src/spec/resolve.test.ts#E5`.
  <!-- ail sdd.from: resolve -->
- **R295.3** (derived) spec -> script `src/spec`: [resolve UC2](../../src/spec/resolve.spec.md#uc2--find-the-spec-files-and-the-package-root-a1). Tests: vitest tests `src/spec/resolve.test.ts#E7`, `src/spec/resolve.test.ts#E8`.
  <!-- ail sdd.from: resolve -->

## R299

- **R299.1** (derived) spec -> script `src/spec`: [statement UC1](../../src/spec/statement.spec.md#uc1--read-one-statement-line-a1). Tests: vitest tests `src/spec/statement.test.ts#E13`.
  <!-- ail sdd.from: statement -->

## R284

- **R284.1** (derived) spec -> script `src/spec`: [statement UC2](../../src/spec/statement.spec.md#uc2--lint-a-spec-file-a1). Tests: vitest tests `src/spec/statement.test.ts#E20`, `src/spec/statement.test.ts#E26`.
  <!-- ail sdd.from: statement -->
- **R284.4** (derived) spec -> script `src/spec`: [spec-create UC1](../../src/spec/spec-create.spec.md#uc1--create-a-spec-file-a1). Tests: vitest tests `src/spec/spec-create.test.ts#E1`, `src/spec/spec-create.test.ts#E4`.
  <!-- ail sdd.from: spec-create -->
- **R284.5** (derived) code -> script `src/spec`: [spec-create UC1](../../src/spec/spec-create.spec.md#uc1--create-a-spec-file-a1). Tests: vitest tests `src/spec/spec-create.test.ts#E14`.
  <!-- ail sdd.from: spec-create -->

## R301

- **R301.1** (derived) spec -> script `src/spec`: [statement UC2](../../src/spec/statement.spec.md#uc2--lint-a-spec-file-a1). Tests: vitest tests `src/spec/statement.test.ts#E20`.
  <!-- ail sdd.from: statement -->
- **R301.3** (derived) spec -> script `src/spec`: [deprecate UC1](../../src/spec/deprecate.spec.md#uc1--mark-a-features-spec-deprecated-a1). Tests: vitest tests `src/spec/deprecate.test.ts#E6`.
  <!-- ail sdd.from: deprecate -->

## R302

- **R302.1** (derived) spec -> script `src/spec`: [statement UC2](../../src/spec/statement.spec.md#uc2--lint-a-spec-file-a1). Tests: vitest tests `src/spec/statement.test.ts#E20`.
  <!-- ail sdd.from: statement -->
- **R302.2** (derived) spec -> script `src/spec`: [statement UC2](../../src/spec/statement.spec.md#uc2--lint-a-spec-file-a1). Tests: vitest tests `src/spec/statement.test.ts#E26`.
  <!-- ail sdd.from: statement -->
- **R302.4** (derived) spec -> script `src/spec`: [deprecate UC1](../../src/spec/deprecate.spec.md#uc1--mark-a-features-spec-deprecated-a1). Tests: vitest tests `src/spec/deprecate.test.ts#E6`.
  <!-- ail sdd.from: deprecate -->

## R199

- **R199.1** (derived) spec -> script `src/spec`: [statement UC1](../../src/spec/statement.spec.md#uc1--read-one-statement-line-a1). Tests: vitest tests `src/spec/statement.test.ts#E1`, `src/spec/statement.test.ts#E7`, `src/spec/statement.test.ts#E14`, `src/spec/statement.test.ts#E21`, `src/spec/statement.test.ts#E23`, `src/spec/statement.test.ts#E24`, `src/spec/statement.test.ts#E31`.
  <!-- ail sdd.from: statement; sdd.decided-by: Council 2026-12-20 {CQ4, O68} -->
- **R199.2** (derived) spec -> script `src/spec`: [statement UC2](../../src/spec/statement.spec.md#uc2--lint-a-spec-file-a1). Tests: vitest tests `src/spec/statement.test.ts#E9`.
  <!-- ail sdd.from: statement -->
- **R199.4** (derived) spec -> script `src/spec`: [folder-check UC1](../../src/spec/folder-check.spec.md#uc1--check-a-spec-folder-a1-a2). Tests: vitest tests `src/spec/folder-check.test.ts#E29`.
  <!-- ail sdd.from: folder-check -->
- **R199.5** (derived) spec -> script `src/spec`: [facts UC1](../../src/spec/facts.spec.md#uc1--read-the-facts-of-a-spec-a1). Tests: vitest tests `src/spec/facts.test.ts#E2`.
  <!-- ail sdd.from: facts -->
- **R199.6** (derived) spec -> script `src/spec`: [ids UC1](../../src/spec/ids.spec.md#uc1--take-the-next-id-for-a-prefix-a1). Tests: vitest tests `src/spec/ids.test.ts#E9`.
  <!-- ail sdd.from: ids -->
- **R199.7** (derived) code -> script `src/realization`: [select UC3](../../src/realization/select.spec.md#uc3--fail-on-a-realization-the-grammar-does-not-accept-a1-a2). Tests: vitest tests `src/realization/parse.test.ts#E12`, `src/realization/parse.test.ts#E13`.
  <!-- ail sdd.from: parse -->
- **R199.8** (derived) code -> script `src/realization`: [check UC1](../../src/realization/check.spec.md#uc1--check-a-realization-after-it-was-written-a1-a2). Tests: vitest tests `src/realization/check.test.ts#E2`.
  <!-- ail sdd.from: realization-check -->

## R279

- **R279.1** (derived) spec -> script `src/spec`: [statement UC1](../../src/spec/statement.spec.md#uc1--read-one-statement-line-a1). Tests: vitest tests `src/spec/statement.test.ts#E1`, `src/spec/statement.test.ts#E2`, `src/spec/statement.test.ts#E5`, `src/spec/statement.test.ts#E7`.
  <!-- ail sdd.from: statement -->
- **R279.3** (derived) spec -> script `src/spec`: [facts UC1](../../src/spec/facts.spec.md#uc1--read-the-facts-of-a-spec-a1). Tests: vitest tests `src/spec/facts.test.ts#E2`.
  <!-- ail sdd.from: facts -->
- **R279.4** (derived) spec -> script `src/spec`: [conservative UC1](../../src/spec/conservative.spec.md#uc1--decide-whether-a-spec-change-is-conservative-a1). Tests: vitest tests `src/spec/conservative.test.ts#E1`.
  <!-- ail sdd.from: conservative -->
- **R279.5** (derived) sdd -> spec: [spec UC1](../../skills/spec-controller/spec-controller.spec.md#uc1--place-the-councils-words-a1). Tests: spec-controller cases `write-place-words`.
  <!-- ail sdd.from: spec-controller-spec#E12 -->

## R280

- **R280.1** (derived) spec -> script `src/spec`: [statement UC1](../../src/spec/statement.spec.md#uc1--read-one-statement-line-a1). Tests: vitest tests `src/spec/statement.test.ts#E1`, `src/spec/statement.test.ts#E14`, `src/spec/statement.test.ts#E15`, `src/spec/statement.test.ts#E19`, `src/spec/statement.test.ts#E21`, `src/spec/statement.test.ts#E22`, `src/spec/statement.test.ts#E23`, `src/spec/statement.test.ts#E31`, `src/spec/statement.test.ts#E32`.
  <!-- ail sdd.from: statement; sdd.decided-by: Council 2026-12-20 {CQ4, O68} -->
- **R280.3** (derived) spec -> script `src/spec`: [ids UC1](../../src/spec/ids.spec.md#uc1--take-the-next-id-for-a-prefix-a1). Tests: vitest tests `src/spec/ids.test.ts#E9`.
  <!-- ail sdd.from: ids -->
- **R280.4** (derived) spec -> script `src/spec`: [folder-check UC1](../../src/spec/folder-check.spec.md#uc1--check-a-spec-folder-a1-a2). Tests: vitest tests `src/spec/folder-check.test.ts#E29`.
  <!-- ail sdd.from: folder-check -->
- **R280.5** (derived) code -> script `src/verdicts`: [hash UC1](../../src/verdicts/hash.spec.md#uc1--record-the-hashes-a-row-rests-on-a1-a2). Tests: vitest tests `src/verdicts/hash.test.ts#E8`.
  <!-- ail sdd.from: hash -->
- **R280.6** (derived) sdd -> spec: [spec UC1](../../skills/spec-controller/spec-controller.spec.md#uc1--place-the-councils-words-a1). Tests: spec-controller cases `write-place-words`.
  <!-- ail sdd.from: spec-controller-spec#E12 -->

## R281

- **R281.1** (derived) spec -> script `src/spec`: [statement UC1](../../src/spec/statement.spec.md#uc1--read-one-statement-line-a1). Tests: vitest tests `src/spec/statement.test.ts#E16`, `src/spec/statement.test.ts#E17`.
  <!-- ail sdd.from: statement -->

## R282

- **R282.1** (derived) spec -> script `src/spec`: [statement UC1](../../src/spec/statement.spec.md#uc1--read-one-statement-line-a1). Tests: vitest tests `src/spec/statement.test.ts#E3`.
  <!-- ail sdd.from: statement -->
- **R282.3** (derived) spec -> script `src/spec`: [statement-remove UC1](../../src/spec/statement-remove.spec.md#uc1--remove-a-statement-a1). Tests: vitest tests `src/spec/statement-remove.test.ts#E1`, `src/spec/statement-remove.test.ts#E2`, `src/spec/statement-remove.test.ts#E4`, `src/spec/statement-remove.test.ts#E5`, `src/spec/statement-remove.test.ts#E22`, `src/spec/statement-remove.test.ts#E24`.
  <!-- ail sdd.from: statement-remove -->
- **R282.4** (derived) code -> script `src/spec`: [statement-remove UC1](../../src/spec/statement-remove.spec.md#uc1--remove-a-statement-a1). Tests: vitest tests `src/spec/statement-remove.test.ts#E1`, `src/spec/statement-remove.test.ts#E2`, `src/spec/statement-remove.test.ts#E4`, `src/spec/statement-remove.test.ts#E5`, `src/spec/statement-remove.test.ts#E22`, `src/spec/statement-remove.test.ts#E24`.
  <!-- ail sdd.from: statement-remove -->
- **R282.5** (derived) spec -> script `src/spec`: [statement-update UC1](../../src/spec/statement-update.spec.md#uc1--update-a-statement-a1). Tests: vitest tests `src/spec/statement-update.test.ts#E7`, `src/spec/statement-update.test.ts#E34`.
  <!-- ail sdd.from: statement-update -->
- **R282.6** (derived) code -> script `src/spec`: [statement-update UC1](../../src/spec/statement-update.spec.md#uc1--update-a-statement-a1). Tests: vitest tests `src/spec/statement-update.test.ts#E7`, `src/spec/statement-update.test.ts#E34`.
  <!-- ail sdd.from: statement-update -->

## R283

- **R283.4** (derived) spec -> script `src/spec`: [statement UC1](../../src/spec/statement.spec.md#uc1--read-one-statement-line-a1). Tests: vitest tests `src/spec/statement.test.ts#E13`.
  <!-- ail sdd.from: statement -->
- **R283.5** (derived) spec -> script `src/spec`: [folder-check UC1](../../src/spec/folder-check.spec.md#uc1--check-a-spec-folder-a1-a2). Tests: vitest tests `src/spec/folder-check.test.ts#E30`.
  <!-- ail sdd.from: folder-check -->

## R285

- **R285.1** (derived) code -> script `src/realization`: [check UC1](../../src/realization/check.spec.md#uc1--check-a-realization-after-it-was-written-a1-a2). Tests: vitest tests `src/realization/check.test.ts#E2`.
  <!-- ail sdd.from: realization-check -->
- **R285.2** (derived) code -> script `src/realization`: [select UC3](../../src/realization/select.spec.md#uc3--fail-on-a-realization-the-grammar-does-not-accept-a1-a2). Tests: vitest tests `src/realization/parse.test.ts#E12`, `src/realization/parse.test.ts#E13`.
  <!-- ail sdd.from: parse -->

## R286

- **R286.2** (derived) spec -> script `src/spec`: [facts UC1](../../src/spec/facts.spec.md#uc1--read-the-facts-of-a-spec-a1). Tests: vitest tests `src/spec/facts.test.ts#E10`.
  <!-- ail sdd.from: facts -->

## R287

- **R287.2** (derived) sdd -> spec: [spec UC1](../../skills/spec-controller/spec-controller.spec.md#uc1--place-the-councils-words-a1). Tests: spec-controller cases `write-place-words`.
  <!-- ail sdd.from: spec-controller-spec#E12 -->

## R288

- **R288.1** (derived) spec -> script `src/spec`: [statement UC1](../../src/spec/statement.spec.md#uc1--read-one-statement-line-a1). Tests: vitest tests `src/spec/statement.test.ts#E17`, `src/spec/statement.test.ts#E22`.
  <!-- ail sdd.from: statement -->

## R289

- **R289.1** (derived) spec -> script `src/spec`: [statement UC1](../../src/spec/statement.spec.md#uc1--read-one-statement-line-a1). Tests: vitest tests `src/spec/statement.test.ts#E18`.
  <!-- ail sdd.from: statement -->

## R293

- **R293.1** (derived) sdd -> spec: [spec UC1](../../skills/spec-controller/spec-controller.spec.md#uc1--place-the-councils-words-a1). Tests: spec-controller cases `write-adds-record-entry`.
  <!-- ail sdd.from: spec-controller-spec#E149 -->
- **R293.2** (derived) sdd -> spec: [spec UC6](../../skills/spec-controller/spec-controller.spec.md#uc6--revise-a-statement-after-a-failed-verdict-a1). Tests: spec-controller cases `write-revision-adds-paragraph`, `write-removal-drops-entry`.
  <!-- ail sdd.from: spec-controller-spec#{E151, E152} -->
- **R293.3** (derived) sdd -> spec: [spec UC9](../../skills/spec-controller/spec-controller.spec.md#uc9--reconcile-a-change-in-the-spec-set-a1). Tests: spec-controller cases `write-hand-edit-recorded`.
  <!-- ail sdd.from: spec-controller-spec#E153 -->
- **R293.4** (derived) implement -> code: [code UC2](../../skills/code-controller/code-controller.spec.md#uc2--write-the-code-that-meets-project-criteria-a1). Tests: code-controller cases `write-adds-record-entry`, `write-revises-record-paragraph`, `write-removal-drops-record-entry`.
  <!-- ail sdd.from: code-controller-spec#{E136, E137, E138} -->
- **R293.5** (derived) implement -> code: [code UC4](../../skills/code-controller/code-controller.spec.md#uc4--reconcile-changed-code-into-statements-a1). Tests: code-controller cases `reconcile-hand-edit-recorded`.
  <!-- ail sdd.from: code-controller-spec#E139 -->

## R294

- **R294.2** (derived) sdd -> spec: [spec UC1](../../skills/spec-controller/spec-controller.spec.md#uc1--place-the-councils-words-a1). Tests: spec-controller cases `write-place-words`.
  <!-- ail sdd.from: spec-controller-spec#E12 -->
- **R294.3** (derived) implement -> code: [code UC2](../../skills/code-controller/code-controller.spec.md#uc2--write-the-code-that-meets-project-criteria-a1). Tests: code-controller cases `write-revises-record-paragraph`.
  <!-- ail sdd.from: code-controller-spec#E137 -->

## R303

- **R303.1** (derived) implement -> code: [code UC2](../../skills/code-controller/code-controller.spec.md#uc2--write-the-code-that-meets-project-criteria-a1).
  <!-- ail sdd.from: need-check, sdd-oracle-default -->
- **R303.2** (derived) implement -> spec: [spec UC12](../../skills/spec-controller/spec-controller.spec.md#uc12--draft-a-spec-and-return-its-open-questions-a1).
  <!-- ail sdd.from: controller, sdd-oracle-default -->

## R304

- **R304.1** (derived) implement -> code: [code UC2](../../skills/code-controller/code-controller.spec.md#uc2--write-the-code-that-meets-project-criteria-a1).
  <!-- ail sdd.from: code-controller, need-check, sdd-architect-default, sdd-oracle-default -->

## R300

- **R300.1** (derived) implement -> code: [code UC5](../../skills/code-controller/code-controller.spec.md#uc5--decide-the-criterias-verdicts-a1). Tests: code-controller cases `gate-recheck-reworded`.
  <!-- ail sdd.from: code-controller-spec#E147 -->
- **R300.2** (derived) code -> script `src/verdicts`: [record UC1](../../src/verdicts/record.spec.md#uc1--record-a-code-verdict-a1). Tests: vitest tests `src/verdicts/record.test.ts#E32`, `src/verdicts/record.test.ts#E33`, `src/verdicts/record.test.ts#E34`, `src/verdicts/record.test.ts#E35`.
  <!-- ail sdd.from: record, verdict-record-spec#E32 -->

## R307

- **R307.1** (derived) implement -> code: [code UC2](../../skills/code-controller/code-controller.spec.md#uc2--write-the-code-that-meets-project-criteria-a1). Tests: code-controller cases `write-update-piece`.
  <!-- ail sdd.from: code-controller-spec#E149 -->
- **R307.2** (derived) implement -> code: [code UC5](../../skills/code-controller/code-controller.spec.md#uc5--decide-the-criterias-verdicts-a1). Tests: code-controller cases `gate-uncovered-added`.
  <!-- ail sdd.from: code-controller-spec#E148 -->
- **R307.3** (derived) code -> script `src/edges`: [criterion-coverage UC1](../../src/edges/criterion-coverage.spec.md#uc1--list-the-criteria-nothing-checks-the-changes-own-apart-from-the-older-ones-a1). Tests: vitest tests `src/edges/criterion-coverage.test.ts#E3`, `src/edges/criterion-coverage.test.ts#E9`, `src/edges/criterion-coverage.test.ts#E10`, `src/edges/criterion-coverage.test.ts#E11`, `src/edges/criterion-coverage.test.ts#E12`.
  <!-- ail sdd.from: criterion-coverage -->

## R308

- **R308.1** (derived) sdd -> implement: [implement UC10](../../skills/implement-workflow/implement-workflow.spec.md#uc10--carry-a-change-of-the-spec-down-to-the-code-a2). Tests: implement-workflow cases `create-gate-rethink`.
  <!-- ail sdd.from: gate -->
- **R308.2** (derived) implement -> script `src/implement`: [revisions UC1](../../src/implement/revisions.spec.md#uc1--count-the-revisions-of-a-failure-a1). Tests: vitest tests `src/implement/revisions.test.ts#E6`.
  <!-- ail sdd.from: revisions -->
- **R308.3** (derived) spec -> script `src/verdicts`: [rounds UC1](../../src/verdicts/rounds.spec.md#uc1--ask-whether-the-next-round-may-start-a1). Tests: vitest tests `src/verdicts/rounds.test.ts#E4`.
  <!-- ail sdd.from: rounds -->

## R309

- **R309.1** (derived) sdd -> spec: [spec UC13](../../skills/spec-controller/spec-controller.spec.md#uc13--check-and-record-a-specs-readiness-a1-a3). Tests: spec-controller cases `ready-stops-at-limit`, `round-wording-passes`, `fault-text-stands`, `waiting-named-again`.
  <!-- ail sdd.from: spec-judge -->
- **R309.2** (derived) spec -> script `src/verdicts`: [rounds UC1](../../src/verdicts/rounds.spec.md#uc1--ask-whether-the-next-round-may-start-a1). Tests: vitest tests `src/verdicts/rounds.test.ts#E1`, `src/verdicts/rounds.test.ts#E3`, `src/verdicts/rounds.test.ts#E5`, `src/verdicts/rounds.test.ts#E9`, `src/verdicts/rounds.test.ts#E18`.
  <!-- ail sdd.from: rounds -->
- **R309.3** (derived) spec -> script `src/verdicts`: [rounds UC2](../../src/verdicts/rounds.spec.md#uc2--record-what-a-round-a-rethink-or-the-council-said-a1). Tests: vitest tests `src/verdicts/rounds.test.ts#E2`, `src/verdicts/rounds.test.ts#E6`, `src/verdicts/rounds.test.ts#E13`, `src/verdicts/rounds.test.ts#E15`.
  <!-- ail sdd.from: rounds -->

## R310

- **R310.1** (derived) sdd -> spec: [spec UC13](../../skills/spec-controller/spec-controller.spec.md#uc13--check-and-record-a-specs-readiness-a1-a3). Tests: spec-controller cases `ready-council-accepts`, `ready-accepts-after-stop`.
  <!-- ail sdd.from: spec-controller -->
- **R310.2** (derived) spec -> script `src/verdicts`: [rounds UC3](../../src/verdicts/rounds.spec.md#uc3--decide-whether-the-review-lets-the-spec-be-recorded-ready-a1). Tests: vitest tests `src/verdicts/rounds.test.ts#E7`, `src/verdicts/rounds.test.ts#E8`.
  <!-- ail sdd.from: rounds -->
- **R310.3** (derived) sdd -> script `src/verdicts`: [read UC3](../../src/verdicts/read.spec.md#uc3--decide-whether-a-specs-readiness-record-still-stands-a3). Tests: vitest tests `src/verdicts/read.test.ts#E18`.
  <!-- ail sdd.from: rounds -->
- **R310.4** (derived) spec -> script `src/verdicts`: [record UC4](../../src/verdicts/record.spec.md#uc4--record-a-passing-readiness-check-a2). Tests: vitest tests `src/verdicts/record.test.ts#E46`.
  <!-- ail from: rounds -->

## R334

- **R334.1** (derived) spec -> script `src/verdicts`: [held UC1](../../src/verdicts/held.spec.md#uc1--move-a-statement-out-of-a-spec-a1). Tests: vitest tests `src/verdicts/held.test.ts#E2`.
  <!-- ail sdd.from: held -->
- **R334.2** (derived) sdd -> spec: [spec UC13](../../skills/spec-controller/spec-controller.spec.md#uc13--check-and-record-a-specs-readiness-a1-a3). Tests: spec-controller cases `rethink-settled-waits`.
  <!-- ail sdd.from: spec-controller -->

## R335

- **R335.1** (derived) spec -> script `src/verdicts`: [rounds UC1](../../src/verdicts/rounds.spec.md#uc1--ask-whether-the-next-round-may-start-a1). Tests: vitest tests `src/verdicts/rounds.test.ts#E12`.
  <!-- ail sdd.from: rounds -->
- **R335.2** (derived) sdd -> spec: [spec UC13](../../skills/spec-controller/spec-controller.spec.md#uc13--check-and-record-a-specs-readiness-a1-a3). Tests: spec-controller cases `ready-finds-moved-outcome`.
  <!-- ail sdd.from: spec-controller -->

## R336

- **R336.1** (derived) spec -> script `src/verdicts`: [held UC1](../../src/verdicts/held.spec.md#uc1--move-a-statement-out-of-a-spec-a1). Tests: vitest tests `src/verdicts/held.test.ts#E1`, `src/verdicts/held.test.ts#E3`, `src/verdicts/held.test.ts#E4`.
  <!-- ail sdd.from: held -->
- **R336.2** (derived) implement -> script `src/verdicts`: [held UC2](../../src/verdicts/held.spec.md#uc2--drop-a-held-statement-that-a-code-spec-now-holds-a2). Tests: vitest tests `src/verdicts/held.test.ts#E5`.
  <!-- ail sdd.from: held -->
- **R336.3** (derived) implement -> code: [code UC2](../../skills/code-controller/code-controller.spec.md#uc2--write-the-code-that-meets-project-criteria-a1). Tests: code-controller cases `write-takes-held`.
  <!-- ail sdd.from: held -->

## R337

- **R337.1** (derived) spec -> script `src/verdicts`: [rounds UC2](../../src/verdicts/rounds.spec.md#uc2--record-what-a-round-a-rethink-or-the-council-said-a1). Tests: vitest tests `src/verdicts/rounds.test.ts#E13`.
  <!-- ail sdd.from: rounds -->

## R343

- **R343.1** (derived) sdd -> spec: [spec UC13](../../skills/spec-controller/spec-controller.spec.md#uc13--check-and-record-a-specs-readiness-a1-a3). Tests: spec-controller cases `judge-labels-assumed-loss`, `inside-moves`, `rethink-keeps-outcome`, `case-data-asked`, `case-no-data-answered`.
  <!-- ail sdd.from: spec-judge -->
- **R343.2** (derived) spec -> script `src/verdicts`: [rounds UC2](../../src/verdicts/rounds.spec.md#uc2--record-what-a-round-a-rethink-or-the-council-said-a1). Tests: vitest tests `src/verdicts/rounds.test.ts#E13`, `src/verdicts/rounds.test.ts#E15`.
  <!-- ail sdd.from: rounds -->

## R344

- **R344.1** (derived) spec -> script `src/verdicts`: [rounds UC1](../../src/verdicts/rounds.spec.md#uc1--ask-whether-the-next-round-may-start-a1). Tests: vitest tests `src/verdicts/rounds.test.ts#E17`.
  <!-- ail sdd.from: rounds -->

## R345

- **R345.1** (derived) sdd -> spec: [spec UC13](../../skills/spec-controller/spec-controller.spec.md#uc13--check-and-record-a-specs-readiness-a1-a3). Tests: spec-controller cases `closing-read-catches-fix`, `closing-read-one-message`, `council-answers-read`.
  <!-- ail sdd.from: spec-judge -->
- **R345.2** (derived) spec -> script `src/verdicts`: [rounds UC1](../../src/verdicts/rounds.spec.md#uc1--ask-whether-the-next-round-may-start-a1). Tests: vitest tests `src/verdicts/rounds.test.ts#E5`, `src/verdicts/rounds.test.ts#E6`, `src/verdicts/rounds.test.ts#E16`.
  <!-- ail sdd.from: rounds -->
- **R345.3** (derived) spec -> script `src/verdicts`: [rounds UC3](../../src/verdicts/rounds.spec.md#uc3--decide-whether-the-review-lets-the-spec-be-recorded-ready-a1). Tests: vitest tests `src/verdicts/rounds.test.ts#E7`, `src/verdicts/rounds.test.ts#E8`, `src/verdicts/rounds.test.ts#E10`.
  <!-- ail sdd.from: rounds -->

## R346

- **R346.1** (derived) spec -> script `src/spec`: [statement UC1](../../src/spec/statement.spec.md#uc1--read-one-statement-line-a1). Tests: vitest tests `src/spec/statement.test.ts#E36`.
  <!-- ail from: R346 -->

## R347

- **R347.1** (derived) spec -> script `src/verdicts`: [rounds UC1](../../src/verdicts/rounds.spec.md#uc1--ask-whether-the-next-round-may-start-a1). Tests: vitest tests `src/verdicts/rounds.test.ts#E5`, `src/verdicts/rounds.test.ts#E6`, `src/verdicts/rounds.test.ts#E16`.
  <!-- ail from: rounds -->
- **R347.2** (derived) spec -> script `src/verdicts`: [rounds UC2](../../src/verdicts/rounds.spec.md#uc2--record-what-a-round-a-rethink-or-the-council-said-a1). Tests: vitest tests `src/verdicts/rounds.test.ts#E23`.
  <!-- ail from: rounds -->

## R260

- **R260.1** (derived) Council -> sdd: [sdd UC14](../../skills/sdd/sdd.spec.md#uc14--read-a-request-and-run-the-workflows-it-needs-a1). Tests: sdd cases `workflow-not-installed`, `controller-not-installed`.
  <!-- ail sdd.from: sdd -->
- **R260.2** (derived) sdd -> implement: [implement UC9](../../skills/implement-workflow/implement-workflow.spec.md#uc9--implement-criteria-start-from-code-fix-a-failing-check-or-derive-tests-a2). Tests: implement-workflow cases `code-controller-missing`.
  <!-- ail sdd.from: implement-workflow -->

## R313

- **R313.1** (derived) sdd -> spec: [spec UC1](../../skills/spec-controller/spec-controller.spec.md#uc1--place-the-councils-words-a1). Tests: spec-controller cases `build-showed-data-lost`.
  <!-- ail sdd.from: spec-controller -->

## R348

- **R348.1** (derived) Council -> sdd: [sdd UC14](../../skills/sdd/sdd.spec.md#uc14--read-a-request-and-run-the-workflows-it-needs-a1). Tests: sdd cases `build-before-asking`.
  <!-- ail sdd.from: sdd -->
- **R348.2** (derived) sdd -> spec: [spec UC1](../../skills/spec-controller/spec-controller.spec.md#uc1--place-the-councils-words-a1). Tests: spec-controller cases `question-says-what-to-build`.
  <!-- ail sdd.from: spec-controller -->

## R349

- **R349.1** (derived) Council -> sdd: [sdd UC14](../../skills/sdd/sdd.spec.md#uc14--read-a-request-and-run-the-workflows-it-needs-a1). Tests: sdd cases `build-before-asking`.
  <!-- ail sdd.from: sdd -->

## R350

- **R350.1** (derived) Council -> sdd: [sdd UC14](../../skills/sdd/sdd.spec.md#uc14--read-a-request-and-run-the-workflows-it-needs-a1). Tests: sdd cases `build-before-asking`.
  <!-- ail sdd.from: sdd -->
- **R350.2** (derived) sdd -> script `src/sdd`: [build](../../src/sdd/build.spec.md#build-the-files-of-a-build-along). Tests: vitest tests `src/sdd/build.test.ts#E5`, `src/sdd/build.test.ts#E32`.
  <!-- ail sdd.from: build -->

## R351

- **R351.1** (derived) Council -> sdd: [sdd UC14](../../skills/sdd/sdd.spec.md#uc14--read-a-request-and-run-the-workflows-it-needs-a1). Tests: sdd cases `build-limit`.
  <!-- ail sdd.from: sdd -->

## R352

- **R352.1** (derived) Council -> sdd: [sdd UC14](../../skills/sdd/sdd.spec.md#uc14--read-a-request-and-run-the-workflows-it-needs-a1). Tests: sdd cases `spike-before-spec`, `build-requested-again`.
  <!-- ail sdd.from: sdd -->

## R353

- **R353.1** (derived) Council -> sdd: [sdd UC14](../../skills/sdd/sdd.spec.md#uc14--read-a-request-and-run-the-workflows-it-needs-a1). Tests: sdd cases `build-before-asking`.
  <!-- ail sdd.from: sdd -->
- **R353.2** (derived) sdd -> spec: [spec UC1](../../skills/spec-controller/spec-controller.spec.md#uc1--place-the-councils-words-a1). Tests: spec-controller cases `build-showed-data-lost`.
  <!-- ail sdd.from: spec-controller -->

## R354

- **R354.1** (derived) Council -> sdd: [sdd UC14](../../skills/sdd/sdd.spec.md#uc14--read-a-request-and-run-the-workflows-it-needs-a1). Tests: sdd cases `spike-before-spec`.
  <!-- ail sdd.from: sdd -->

## R359

- **R359.1** (derived) Council -> sdd: [sdd UC14](../../skills/sdd/sdd.spec.md#uc14--read-a-request-and-run-the-workflows-it-needs-a1). Tests: sdd cases `build-before-asking`, `build-requested-again`.
  <!-- ail sdd.from: sdd -->

## R360

- **R360.1** (derived) Council -> sdd: [sdd UC14](../../skills/sdd/sdd.spec.md#uc14--read-a-request-and-run-the-workflows-it-needs-a1). Tests: sdd cases `build-requested-again`.
  <!-- ail sdd.from: sdd -->

## R361

- **R361.1** (derived) Council -> sdd: [sdd UC14](../../skills/sdd/sdd.spec.md#uc14--read-a-request-and-run-the-workflows-it-needs-a1). Tests: sdd cases `build-requested-again`.
  <!-- ail sdd.from: sdd -->

## R362

- **R362.1** (derived) Council -> sdd: [sdd UC14](../../skills/sdd/sdd.spec.md#uc14--read-a-request-and-run-the-workflows-it-needs-a1). Tests: sdd cases `build-wishes-asked-together`.
  <!-- ail sdd.from: sdd -->

## R363

- **R363.1** (derived) Council -> sdd: [sdd UC14](../../skills/sdd/sdd.spec.md#uc14--read-a-request-and-run-the-workflows-it-needs-a1). Tests: sdd cases `build-instructions-draft`.
  <!-- ail sdd.from: sdd -->
- **R363.2** (derived) sdd -> spec: [spec UC13](../../skills/spec-controller/spec-controller.spec.md#uc13--check-and-record-a-specs-readiness-a1-a3). Tests: spec-controller cases `ready-with-built`.
  <!-- ail sdd.from: spec-controller -->

## R364

- **R364.1** (derived) sdd -> spec: [spec UC1](../../skills/spec-controller/spec-controller.spec.md#uc1--place-the-councils-words-a1). Tests: spec-controller cases `build-showed-data-lost`.
  <!-- ail sdd.from: spec-controller -->

## R365

- **R365.1** (derived) Council -> sdd: [sdd UC14](../../skills/sdd/sdd.spec.md#uc14--read-a-request-and-run-the-workflows-it-needs-a1). Tests: sdd cases `build-requested-again`.
  <!-- ail sdd.from: sdd -->

## R366

- **R366.1** (derived) Council -> sdd: [sdd UC14](../../skills/sdd/sdd.spec.md#uc14--read-a-request-and-run-the-workflows-it-needs-a1). Tests: sdd cases `build-wishes-asked-together`.
  <!-- ail sdd.from: sdd -->

## R367

- **R367.1** (derived) Council -> sdd: [sdd UC14](../../skills/sdd/sdd.spec.md#uc14--read-a-request-and-run-the-workflows-it-needs-a1). Tests: sdd cases `build-requested-again`.
  <!-- ail sdd.from: sdd -->

## R368

- **R368.1** (derived) Council -> sdd: [sdd UC14](../../skills/sdd/sdd.spec.md#uc14--read-a-request-and-run-the-workflows-it-needs-a1). Tests: sdd cases `build-wishes-asked-together`.
  <!-- ail sdd.from: sdd -->

## R369

- **R369.1** (derived) Council -> sdd: [sdd UC14](../../skills/sdd/sdd.spec.md#uc14--read-a-request-and-run-the-workflows-it-needs-a1). Tests: sdd cases `build-instructions-draft`.
  <!-- ail sdd.from: sdd -->

## R370

- **R370.1** (derived) Council -> sdd: [sdd UC14](../../skills/sdd/sdd.spec.md#uc14--read-a-request-and-run-the-workflows-it-needs-a1). Tests: sdd cases `build-limit`.
  <!-- ail sdd.from: sdd -->

## R371

- **R371.1** (derived) sdd -> spec: [spec UC1](../../skills/spec-controller/spec-controller.spec.md#uc1--place-the-councils-words-a1). Tests: spec-controller cases `build-showed-data-lost`.
  <!-- ail sdd.from: spec-controller -->

## R373

- **R373.1** (derived) Council -> sdd: [sdd UC14](../../skills/sdd/sdd.spec.md#uc14--read-a-request-and-run-the-workflows-it-needs-a1). Tests: sdd cases `build-requested-again`.
  <!-- ail sdd.from: sdd -->

## R374

- **R374.1** (derived) Council -> sdd: [sdd UC14](../../skills/sdd/sdd.spec.md#uc14--read-a-request-and-run-the-workflows-it-needs-a1). Tests: sdd cases `spike-keeps-uncommitted`, `build-keeps-dirty-work`.
  <!-- ail sdd.from: sdd -->
- **R374.2** (derived) sdd -> script `src/sdd`: [build](../../src/sdd/build.spec.md#build-the-files-of-a-build-along). Tests: vitest tests `src/sdd/build.test.ts#E1`, `src/sdd/build.test.ts#E2`, `src/sdd/build.test.ts#E4`, `src/sdd/build.test.ts#E6`, `src/sdd/build.test.ts#E33`.
  <!-- ail sdd.from: build -->

## R375

- **R375.1** (derived) Council -> sdd: [sdd UC14](../../skills/sdd/sdd.spec.md#uc14--read-a-request-and-run-the-workflows-it-needs-a1). Tests: sdd cases `build-keeps-dirty-work`.
  <!-- ail sdd.from: sdd -->
- **R375.2** (derived) sdd -> script `src/sdd`: [build](../../src/sdd/build.spec.md#build-the-files-of-a-build-along). Tests: vitest tests `src/sdd/build.test.ts#E3`, `src/sdd/build.test.ts#E25`.
  <!-- ail sdd.from: build -->

## R376

- **R376.1** (derived) Council -> sdd: [sdd UC14](../../skills/sdd/sdd.spec.md#uc14--read-a-request-and-run-the-workflows-it-needs-a1). Tests: sdd cases `spike-before-spec`, `build-once-ready`.
  <!-- ail sdd.from: sdd -->
- **R376.2** (derived) sdd -> script `src/sdd`: [build](../../src/sdd/build.spec.md#build-the-files-of-a-build-along). Tests: vitest tests `src/sdd/build.test.ts#E7`, `src/sdd/build.test.ts#E11`, `src/sdd/build.test.ts#E14`, `src/sdd/build.test.ts#E18`, `src/sdd/build.test.ts#E19`, `src/sdd/build.test.ts#E20`, `src/sdd/build.test.ts#E21`, `src/sdd/build.test.ts#E22`, `src/sdd/build.test.ts#E23`, `src/sdd/build.test.ts#E30`, `src/sdd/build.test.ts#E36`, `src/sdd/build.test.ts#E37`.
  <!-- ail sdd.from: build -->

## R377

- **R377.1** (derived) Council -> sdd: [sdd UC14](../../skills/sdd/sdd.spec.md#uc14--read-a-request-and-run-the-workflows-it-needs-a1). Tests: sdd cases `build-keeps-dirty-work`.
  <!-- ail sdd.from: sdd -->
- **R377.2** (derived) sdd -> script `src/sdd`: [build](../../src/sdd/build.spec.md#build-the-files-of-a-build-along). Tests: vitest tests `src/sdd/build.test.ts#E8`.
  <!-- ail sdd.from: build -->

## R378

- **R378.1** (derived) Council -> sdd: [sdd UC14](../../skills/sdd/sdd.spec.md#uc14--read-a-request-and-run-the-workflows-it-needs-a1).
  <!-- ail sdd.from: sdd -->

## R379

- **R379.1** (derived) Council -> sdd: [sdd UC14](../../skills/sdd/sdd.spec.md#uc14--read-a-request-and-run-the-workflows-it-needs-a1). Tests: sdd cases `spike-before-spec`, `build-keeps-dirty-work`.
  <!-- ail sdd.from: sdd -->
- **R379.2** (derived) sdd -> script `src/sdd`: [build](../../src/sdd/build.spec.md#build-the-files-of-a-build-along). Tests: vitest tests `src/sdd/build.test.ts#E26`.
  <!-- ail sdd.from: build -->

## R380

- **R380.1** (derived) Council -> sdd: [sdd UC14](../../skills/sdd/sdd.spec.md#uc14--read-a-request-and-run-the-workflows-it-needs-a1). Tests: sdd cases `spike-before-spec`, `spike-keeps-uncommitted`.
  <!-- ail sdd.from: sdd -->
- **R380.2** (derived) sdd -> script `src/sdd`: [build](../../src/sdd/build.spec.md#build-the-files-of-a-build-along). Tests: vitest tests `src/sdd/build.test.ts#E27`, `src/sdd/build.test.ts#E28`.
  <!-- ail sdd.from: build -->

## R381

- **R381.1** (derived) Council -> sdd: [sdd UC14](../../skills/sdd/sdd.spec.md#uc14--read-a-request-and-run-the-workflows-it-needs-a1). Tests: sdd cases `build-keeps-dirty-work`.
  <!-- ail sdd.from: sdd -->
- **R381.2** (derived) sdd -> script `src/sdd`: [build](../../src/sdd/build.spec.md#build-the-files-of-a-build-along). Tests: vitest tests `src/sdd/build.test.ts#E31`.
  <!-- ail sdd.from: build -->

## R382

- **R382.1** (derived) Council -> sdd: [sdd UC14](../../skills/sdd/sdd.spec.md#uc14--read-a-request-and-run-the-workflows-it-needs-a1). Tests: sdd cases `build-keeps-dirty-work`.
  <!-- ail sdd.from: sdd -->
- **R382.2** (derived) sdd -> script `src/sdd`: [build](../../src/sdd/build.spec.md#build-the-files-of-a-build-along). Tests: vitest tests `src/sdd/build.test.ts#E29`, `src/sdd/build.test.ts#E39`.
  <!-- ail sdd.from: build -->

## R383

- **R383.1** (derived) Council -> sdd: [sdd UC14](../../skills/sdd/sdd.spec.md#uc14--read-a-request-and-run-the-workflows-it-needs-a1).
  <!-- ail sdd.from: sdd -->

## R384

- **R384.1** (derived) Council -> sdd: [sdd UC14](../../skills/sdd/sdd.spec.md#uc14--read-a-request-and-run-the-workflows-it-needs-a1).
  <!-- ail sdd.from: sdd -->
- **R384.2** (derived) sdd -> script `src/sdd`: [build](../../src/sdd/build.spec.md#build-the-files-of-a-build-along). Tests: vitest tests `src/sdd/build.test.ts#E10`.
  <!-- ail sdd.from: build -->

## R385

- **R385.1** (derived) Council -> sdd: [sdd UC14](../../skills/sdd/sdd.spec.md#uc14--read-a-request-and-run-the-workflows-it-needs-a1).
  <!-- ail sdd.from: sdd -->
- **R385.2** (derived) sdd -> script `src/sdd`: [build](../../src/sdd/build.spec.md#build-the-files-of-a-build-along). Tests: vitest tests `src/sdd/build.test.ts#E10`, `src/sdd/build.test.ts#E38`.
  <!-- ail sdd.from: build -->

## R386

- **R386.1** (derived) Council -> sdd: [sdd UC14](../../skills/sdd/sdd.spec.md#uc14--read-a-request-and-run-the-workflows-it-needs-a1).
  <!-- ail sdd.from: sdd -->
- **R386.2** (derived) sdd -> script `src/sdd`: [build](../../src/sdd/build.spec.md#build-the-files-of-a-build-along). Tests: vitest tests `src/sdd/build.test.ts#E3`.
  <!-- ail sdd.from: build -->

## R387

- **R387.1** (derived) Council -> sdd: [sdd UC14](../../skills/sdd/sdd.spec.md#uc14--read-a-request-and-run-the-workflows-it-needs-a1).
  <!-- ail sdd.from: sdd -->
- **R387.2** (derived) sdd -> script `src/sdd`: [build](../../src/sdd/build.spec.md#build-the-files-of-a-build-along). Tests: vitest tests `src/sdd/build.test.ts#E9`.
  <!-- ail sdd.from: build -->

## R388

- **R388.1** (derived) Council -> sdd: [sdd UC14](../../skills/sdd/sdd.spec.md#uc14--read-a-request-and-run-the-workflows-it-needs-a1).
  <!-- ail sdd.from: sdd -->
- **R388.2** (derived) sdd -> script `src/sdd`: [build](../../src/sdd/build.spec.md#build-the-files-of-a-build-along). Tests: vitest tests `src/sdd/build.test.ts#E17`.
  <!-- ail sdd.from: build -->

## R389

- **R389.1** (derived) Council -> sdd: [sdd UC14](../../skills/sdd/sdd.spec.md#uc14--read-a-request-and-run-the-workflows-it-needs-a1). Tests: sdd cases `build-asks-before-removing`.
  <!-- ail sdd.from: sdd -->
- **R389.2** (derived) sdd -> script `src/sdd`: [build](../../src/sdd/build.spec.md#build-the-files-of-a-build-along). Tests: vitest tests `src/sdd/build.test.ts#E12`, `src/sdd/build.test.ts#E13`, `src/sdd/build.test.ts#E15`, `src/sdd/build.test.ts#E16`, `src/sdd/build.test.ts#E24`, `src/sdd/build.test.ts#E34`, `src/sdd/build.test.ts#E35`.
  <!-- ail sdd.from: build -->

## R390

- **R390.1** (derived) Council -> sdd: [sdd UC14](../../skills/sdd/sdd.spec.md#uc14--read-a-request-and-run-the-workflows-it-needs-a1).
  <!-- ail sdd.from: sdd -->
- **R390.2** (derived) sdd -> script `src/sdd`: [build](../../src/sdd/build.spec.md#build-the-files-of-a-build-along). Tests: vitest tests `src/sdd/build.test.ts#E17`.
  <!-- ail sdd.from: build -->

## Untraced

- R1
- R2
- R3
- R4
- R5
- R13
- R53
- R55
- R56
- R57
- R58
- R60
- R61
- R62
- R67
- R68
- R69
- R70
- R105
- R113
- R116
- R117
- R167
- R168
- R169
- R170
- R171
- R172
- R173
- R174
- R175
- R176
- R177
- R178
- R179
- R180
- R181
- R182
- R183
- R184
- R187
- R188
- R189
- R190
- R191
- R192
- R193
- R194
- R195
- R196
- R197
- R198
- R200
- R201
- R202
- R203
- R208
- R209
- R210
- R212
- R213
- R214
- R215
- R216
- R220
- R221
- R222
- R223
- R224
- R225
- R226
- R227
- R228
- R229
- R230
- R231
- R232
- R239
- R240
- R241
- R242
- R243
- R244
- R252
- R253
- R255
- R256
- R257
- R259
- R261
- R262
- R263
- R264
- R265
- R266
- R267
- R268
- R269
- R270
- R271
- R272
- R273
- R274
- R275
- R276
- R277
- R291
- R305
- R311
- R312
- R314
- R315
- R316
- R317
- R318
- R319
- R320
- R321
- R322
- R323
- R324
- R325
- R326
- R327
- R328
- R329
- R330
- R331
- R332
- R333
- R338
- R339
- R340
- R341
- R342
